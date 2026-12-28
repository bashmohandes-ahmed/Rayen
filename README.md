# Rayen — E-Commerce Platform (prototype)

An Arabic-first e-commerce prototype for Egyptian and Arabic markets.
What is implemented today is the account layer: customers and sellers can
register and log in, with passwords stored as salted scrypt hashes. The
product, order and payment flows described in earlier drafts are **not**
implemented yet — the Mongoose schemas for products and orders exist in
`project/server.js` as the starting point for that work.

## Implemented

- **Registration & login** — `POST /api/signup` and `POST /api/login` with
  input validation (email shape, password ≥ 8 characters, role whitelist),
  duplicate-email detection, and no password material in API responses.
  Legacy plaintext password records are upgraded to hashes on next login.
- **Health check** — `GET /api/health` reports API and database status.
- **Arabic RTL interface** — `public/index.html`, served by the API server,
  with labelled forms and inline success/error messages.

## Planned (not built yet)

- Product listings with images/video and admin approval
- Purchasing (Visa / cash on delivery), ratings and comments
- Order tracking and admin email notifications

## Tech

- Node.js 18+ with Express and Mongoose (`project/server.js`)
- MongoDB for data
- Plain HTML/CSS/JavaScript front end (`public/index.html`)

## Quick start

```bash
cd project
npm install
cp .env.example .env   # then set PORT / MONGODB_URI if the defaults don't fit
npm start
# open http://localhost:5000
```

Configuration is read from environment variables (`PORT`, `MONGODB_URI`);
see `project/.env.example`. Never commit a filled-in `.env` file or any
real credential.

## Tests

```bash
cd project && npm test   # password hashing + signup validation
```

## Author

Ahmed Farag — https://bashmohandes-ahmedgithubio.vercel.app

## License

MIT — see [LICENSE](LICENSE).
