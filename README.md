# Rayen — Integrated E-Commerce Platform

An open-source e-commerce platform with an Arabic-first, responsive
interface, built for Egyptian and Arabic markets: customers and sellers
register, sellers list products (images + mandatory video) that stay
pending until an admin approves them, and buyers purchase with Visa or
cash on delivery.

## Features

- **Customer & seller registration** — sellers upload a national ID photo
  and a personal photo; the admin is notified by email for review
- **Product management** — multi-image + video listings, pending-review
  status until admin approval
- **Product pages** — gallery, video, average rating and comments;
  only buyers who purchased can rate and comment
- **Purchasing** — Visa or cash on delivery, with delivery address
- **Order tracking** — visible to the seller, the customer and the admin
- **Modern Arabic UI** — responsive, RTL-friendly

## Tech

- Node.js 18+ backend (`project/server.js` — API and business logic)
- MongoDB for data
- Plain HTML/CSS front end (`public/index.html`, `public/styles.css`)
- Gmail (App Password) for admin notifications

## Quick start

```bash
npm install
mkdir -p uploads/idcards uploads/profiles uploads/products/images uploads/products/videos
# set the admin email / Gmail App Password variables at the top of server.js
node server.js
# open http://localhost:5000
```

> Security note: keep the Gmail App Password out of version control —
> move it to an environment variable before deploying anywhere public.

## Author

Ahmed Farag — https://bashmohandes-ahmed.github.io/

## License

MIT — see [LICENSE](LICENSE).
