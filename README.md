# ERP-CAFE - Cafe Management System

A full-stack cafe management system that replaces paper orders and spreadsheets. Staff log in, take orders by table, track inventory, and see daily sales on a live dashboard.

Built with React, Node.js/Express, and MongoDB, with JWT authentication and role-based access (admin, manager, cashier).

## Features

- **Authentication & roles** - JWT login with bcrypt-hashed passwords and three roles: admin, manager, cashier
- **Orders by table** - create and manage orders tied to cafe tables, from placement to payment
- **Menu management** - menu items with categories, prices, and image uploads (multer)
- **Inventory tracking** - stock levels for ingredients and supplies
- **Employees** - staff records and management
- **Sales dashboard** - daily sales and revenue charts (Chart.js)
- **REST API** - Express backend with express-validator input validation and centralized error handling

## Tech Stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend | React 19, Vite, React Router, Chart.js, React Icons |
| Backend  | Node.js, Express 4 |
| Database | MongoDB with Mongoose |
| Auth     | JSON Web Tokens, bcryptjs |
| Uploads  | Multer |
| Deploy   | Render (render.yaml blueprint included) |

## Project Structure

```
ERP-CAFE/
├── client/            # React + Vite frontend
│   └── src/
│       ├── components/  # Layout, DataTable, Modal, ProtectedRoute, ...
│       ├── context/     # AuthContext
│       ├── pages/       # Dashboard, Menu, Orders, Tables, Inventory, Employees, Sales, Login
│       └── utils/       # API client, helpers
├── server/            # Express API
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Route logic
│   ├── middleware/      # JWT auth, error handler, file upload
│   ├── models/          # User, MenuItem, Order, Table, Inventory, Sale, Employee
│   ├── routes/          # /api/auth, /api/menu, /api/orders, /api/tables, /api/inventory, /api/sales, /api/employees
│   └── seed.js          # Demo data seeder
└── render.yaml        # One-click Render deployment config
```

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB connection string (local MongoDB or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
PORT=5000
```

### 3. Seed demo data (optional)

```bash
npm run seed
```

This creates demo users, menu items, tables, inventory, and sample orders. Demo logins:

| Role    | Email             | Password   |
| ------- | ----------------- | ---------- |
| Admin   | admin@cafe.com    | admin123   |
| Manager | manager@cafe.com  | manager123 |
| Cashier | cashier@cafe.com  | cashier123 |

### 4. Run in development

```bash
npm run dev
```

- API runs on http://localhost:5000
- React client runs on http://localhost:5173 (Vite proxies `/api` and `/uploads` to the API)

## API Overview

| Endpoint          | Description                        |
| ----------------- | ---------------------------------- |
| `/api/auth`       | Login, current user                |
| `/api/menu`       | Menu items CRUD + image upload     |
| `/api/orders`     | Order lifecycle by table           |
| `/api/tables`     | Table management                   |
| `/api/inventory`  | Stock tracking                     |
| `/api/sales`      | Sales records and dashboard stats  |
| `/api/employees`  | Employee management                |
| `/api/health`     | Health check                       |

All endpoints except login and health require a Bearer token.

## Deployment

The repo includes a `render.yaml` blueprint for [Render](https://render.com):

1. Push this repo to GitHub
2. In Render, create a new **Blueprint** and point it at this repo
3. Render reads `render.yaml` and sets up a free Node web service (build: `npm run render-build`, start: `npm run render-start`)
4. Set `MONGODB_URI` in the Render dashboard (from your MongoDB Atlas cluster); `JWT_SECRET` is generated automatically

In production the Express server serves the built React client from `client/dist`, so the whole app runs as one service.

## License

MIT
