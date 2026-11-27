import dayjs from "dayjs"
import { db } from "../database/database.connection.js"

const formatCustomer = (c) => ({ ...c, birthday: dayjs(c.birthday).format("YYYY-MM-DD") })

export async function getCustomers(req, res) {
    try {
        const result = await db.query(`SELECT * FROM customers;`)
        res.send(result.rows.map(formatCustomer))
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function getCustomerById(req, res) {
    const { id } = req.params

    try {
        const result = await db.query(`SELECT * FROM customers WHERE id = $1;`, [id])
        if (result.rowCount === 0) return res.status(404).send({ message: "Cliente não encontrado" })

        res.send(formatCustomer(result.rows[0]))
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function createCustomer(req, res) {
    const { name, phone, cpf, birthday } = req.body

    try {
        const customer = await db.query(`SELECT cpf FROM customers WHERE cpf = $1;`, [cpf])
        if (customer.rowCount > 0) return res.status(409).send({ message: "CPF já cadastrado" })

        await db.query(
            `INSERT INTO customers (name, phone, cpf, birthday) VALUES ($1, $2, $3, $4);`,
            [name, phone, cpf, birthday]
        )
        res.sendStatus(201)
    } catch (err) {
        res.status(500).send(err.message)
    }
}

export async function updateCustomer(req, res) {
    const { id } = req.params
    const { name, phone, cpf, birthday } = req.body

    try {
        const exists = await db.query(`SELECT id FROM customers WHERE id = $1;`, [id])
        if (exists.rowCount === 0) return res.status(404).send({ message: "Cliente não encontrado" })

        const sameCpf = await db.query(`SELECT id FROM customers WHERE cpf = $1;`, [cpf])
        if (sameCpf.rowCount > 0 && sameCpf.rows[0].id !== Number(id))
            return res.status(409).send({ message: "CPF já cadastrado para outro cliente" })

        await db.query(
            `UPDATE customers SET name = $1, phone = $2, cpf = $3, birthday = $4 WHERE id = $5;`,
            [name, phone, cpf, birthday, id]
        )
        res.sendStatus(200)
    } catch (err) {
        res.status(500).send(err.message)
    }
}
