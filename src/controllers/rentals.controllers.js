import dayjs from "dayjs"
import { db } from "../database/database.connection.js"

const DATE_FORMAT = "YYYY-MM-DD"

export async function getRentals(req, res) {
    try {
        const result = await db.query(`
            SELECT rentals.*, customers.name AS "customerName", games.name AS "gameName"
            FROM rentals
            JOIN customers ON rentals."customerId" = customers.id
            JOIN games ON rentals."gameId" = games.id;
        `)

        const rentals = result.rows.map((rental) => {
            const { customerName, gameName, ...rest } = rental
            return {
                ...rest,
                rentDate: dayjs(rental.rentDate).format(DATE_FORMAT),
                returnDate: rental.returnDate ? dayjs(rental.returnDate).format(DATE_FORMAT) : null,
                customer: { id: rental.customerId, name: customerName },
                game: { id: rental.gameId, name: gameName }
            }
        })

        res.send(rentals)
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function createRental(req, res) {
    const { customerId, gameId, daysRented } = req.body

    try {
        const customer = await db.query(`SELECT id FROM customers WHERE id = $1;`, [customerId])
        if (customer.rowCount === 0) return res.status(400).send({ message: "Cliente não cadastrado" })

        const game = await db.query(`SELECT * FROM games WHERE id = $1;`, [gameId])
        if (game.rowCount === 0) return res.status(400).send({ message: "Jogo não cadastrado" })

        const open = await db.query(
            `SELECT id FROM rentals WHERE "gameId" = $1 AND "returnDate" IS NULL;`,
            [gameId]
        )
        if (game.rows[0].stockTotal - open.rowCount <= 0)
            return res.status(400).send({ message: "Jogo indisponível" })

        const originalPrice = daysRented * game.rows[0].pricePerDay

        await db.query(
            `INSERT INTO rentals ("customerId", "gameId", "daysRented", "rentDate", "originalPrice", "returnDate", "delayFee")
             VALUES ($1, $2, $3, $4, $5, NULL, NULL);`,
            [customerId, gameId, daysRented, dayjs().format(DATE_FORMAT), originalPrice]
        )
        res.sendStatus(201)
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function finishRental(req, res) {
    const { id } = req.params

    try {
        const result = await db.query(
            `SELECT rentals.*, games."pricePerDay"
             FROM rentals JOIN games ON rentals."gameId" = games.id
             WHERE rentals.id = $1;`,
            [id]
        )
        if (result.rowCount === 0) return res.status(404).send({ message: "Aluguel não encontrado" })

        const rental = result.rows[0]
        if (rental.returnDate !== null) return res.status(400).send({ message: "Jogo já foi devolvido" })

        const today = dayjs().startOf("day")
        const dueDate = dayjs(rental.rentDate).startOf("day").add(rental.daysRented, "day")
        const daysLate = Math.max(0, today.diff(dueDate, "day"))
        const delayFee = daysLate * rental.pricePerDay

        await db.query(
            `UPDATE rentals SET "returnDate" = $1, "delayFee" = $2 WHERE id = $3;`,
            [today.format(DATE_FORMAT), delayFee, id]
        )
        res.sendStatus(200)
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function deleteRental(req, res) {
    const { id } = req.params

    try {
        const result = await db.query(`SELECT "returnDate" FROM rentals WHERE id = $1;`, [id])
        if (result.rowCount === 0) return res.status(404).send({ message: "Aluguel não encontrado" })
        if (result.rows[0].returnDate === null)
            return res.status(400).send({ message: "Aluguel ainda não finalizado" })

        await db.query(`DELETE FROM rentals WHERE id = $1;`, [id])
        res.sendStatus(200)
    } catch (err) {
        res.status(500).send(err.message)
    }
}
