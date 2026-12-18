# Expense Splitter (MERN)

Shared-expense tracker for roommates and trips: create a group, log expenses, see who owes whom, and get the fewest payments needed to settle up.

## Run
Requires Node 18+ and MongoDB (local or Atlas).
```
cd server && cp .env.example .env && npm install && npm run dev   # API on :5000
cd client && npm install && npm run dev                            # UI on :5173 (proxies /api)
cd server && npm test                                              # unit + API tests (in-memory Mongo)

```
## Demo
![Demo](docs/demo.gif)

| Groups | Balances | Validation |
|---|---|---|
| ![](docs/screenshots/groups.png) | ![](docs/screenshots/balances.png) | ![](docs/screenshots/validation.png) |

## API
| Method | Path | Purpose |
|---|---|---|
| GET/POST | /api/groups | list / create group (`name`, `members[]`, min 2 unique) |
| GET/DELETE | /api/groups/:id | read / delete group and its expenses |
| GET/POST | /api/groups/:id/expenses | list / add (`description`, `amount`, `paidBy`, `participants[]`) |
| DELETE | /api/groups/:id/expenses/:expenseId | remove expense |
| GET | /api/groups/:id/balances | net balances + settlement transfers |

## Design notes
- Money is stored as integer cents; equal splits distribute leftover cents deterministically (no float drift).
- Layers: routes -> validators -> controllers -> services (pure settlement logic, unit-tested).
- Centralised error middleware returns `{ error, details? }` with proper status codes (400/404/500).
- Settlement is a greedy match of largest debtor to largest creditor (at most n-1 payments).

## AI tool usage
Built with Claude (Anthropic): architecture, scaffolding, tests and review.

## Known limitations
No authentication or per-user data; equal splits only; single currency; no pagination; no edit-expense endpoint (delete and re-add); greedy settlement is fewest-payments in practice but not proven minimal for all inputs; tests were written but should be run in your environment.
