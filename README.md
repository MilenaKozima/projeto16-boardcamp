# Boardcamp

API REST para gerenciar uma locadora de jogos de tabuleiro: cadastro de jogos e clientes, aluguéis, devoluções e cálculo de multa por atraso.

## Tecnologias

- Node.js e Express
- PostgreSQL (biblioteca `pg`)
- Joi e @joi/date (validação dos dados)
- Day.js (datas)

## Funcionalidades

- Cadastrar e listar jogos, com controle de estoque
- Cadastrar, buscar e atualizar clientes (CPF único)
- Registrar aluguéis, validando cliente, jogo e disponibilidade em estoque
- Finalizar aluguel com cálculo automático da multa de atraso
- Listar aluguéis com os dados do cliente e do jogo (`JOIN`)
- Excluir aluguéis já finalizados

## Banco de dados

O script `database/schema.sql` cria as três tabelas: `games`, `customers` e `rentals` (com chaves estrangeiras para jogos e clientes).

## Como rodar

```bash
git clone https://github.com/MilenaKozima/projeto16-boardcamp.git
cd projeto16-boardcamp
npm install
```

1. Crie um banco PostgreSQL e execute o conteúdo de `database/schema.sql`.
2. Crie um arquivo `.env` na raiz:
   ```
   DATABASE_URL=postgres://usuario:senha@localhost:5432/boardcamp
   PORT=5000
   ```
3. Inicie o servidor:
   ```bash
   npm run dev
   ```

## Rotas

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/games` | Lista os jogos | 200 |
| POST | `/games` | Cadastra um jogo | 201, 400 (dados inválidos), 409 (nome já existe) |
| GET | `/customers` | Lista os clientes | 200 |
| GET | `/customers/:id` | Busca um cliente | 200, 404 |
| POST | `/customers` | Cadastra um cliente | 201, 400, 409 (CPF já cadastrado) |
| PUT | `/customers/:id` | Atualiza um cliente | 200, 400, 404, 409 |
| GET | `/rentals` | Lista os aluguéis | 200 |
| POST | `/rentals` | Cria um aluguel | 201, 400 (cliente/jogo inexistente ou sem estoque) |
| POST | `/rentals/:id/return` | Finaliza o aluguel e calcula a multa | 200, 400 (já devolvido), 404 |
| DELETE | `/rentals/:id` | Exclui um aluguel finalizado | 200, 400 (não finalizado), 404 |

### Exemplos de corpo

```json
// POST /games
{ "name": "Banco Imobiliário", "image": "https://exemplo.com/banco.jpg", "stockTotal": 3, "pricePerDay": 1500 }

// POST /customers
{ "name": "Maria Silva", "phone": "45999999999", "cpf": "12345678901", "birthday": "1995-04-20" }

// POST /rentals
{ "customerId": 1, "gameId": 1, "daysRented": 3 }
```

Os valores (`pricePerDay`, `originalPrice`, `delayFee`) são inteiros em centavos.

## Regra da multa

Ao devolver, a multa é `dias de atraso × valor da diária do jogo`. Sem atraso, a multa é zero.
