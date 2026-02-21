# Customer & Address Management

Full-stack web application for managing customers and their addresses.

## Tech Stack

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MySQL

## Prerequisites

- **Node.js** 18 or newer ([nodejs.org](https://nodejs.org))
- **MySQL** 8 or newer ([mysql.com](https://www.mysql.com/downloads/))
- **MySQL root password** (or credentials for a user that can create databases)

## Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd RootLogic Project
```

### 2. Create the database

Open MySQL (command line, MySQL Workbench, or another client) and run:

```bash
mysql -u root -p < database/schema.sql
```

Or run the contents of `database/schema.sql` manually in your MySQL client. This creates the `customer_address_db` database and the `customers` and `addresses` tables.

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set your MySQL password (and other values if needed):

```
DB_PASSWORD=your_mysql_password
```

If your MySQL user is not `root` or the database name differs, update `DB_USER` and `DB_NAME` accordingly.

### 4. Start the backend

```bash
npm install
npm run dev
```

The backend runs at **http://localhost:5001**.

### 5. Start the frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at **http://localhost:5173**. Open this URL in your browser.

### 6. Verify

1. Backend and frontend should both be running.
2. Visit http://localhost:5173 and use the Dashboard or Customers page.
3. Add a customer and an address to confirm the app is working.

## Project structure

```
RootLogic Project/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── config/    # Database config
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── validators/
│   │   └── index.js
│   └── .env           # Your config (create from .env.example)
├── frontend/          # React + Vite app
│   └── src/
├── database/
│   └── schema.sql     # MySQL schema
└── README.md
```

## Environment variables (backend)

| Variable     | Default             | Description                          |
|-------------|---------------------|--------------------------------------|
| DB_HOST     | localhost            | MySQL host                           |
| DB_USER     | root                 | MySQL user                           |
| DB_PASSWORD | (empty)              | MySQL password **required**          |
| DB_NAME     | customer_address_db  | Database name                        |
| PORT        | 5001                 | Backend server port                  |

## Features

- **Customer CRUD:** Create, read, update, delete customers
- **Address CRUD:** Add, edit, delete addresses for each customer
- **Search:** By name, email, or phone (real-time)
- **Filters:** By city, state, or pincode
- **Pagination & sorting:** On the customer list
- **Dashboard & statistics:** Overview and insights
- **"Only One Address" badge:** For customers with a single address

## Validation rules

- **Phone:** 7–15 digits; optional `+` at start
- **Names:** Letters, spaces, hyphens, apostrophes
- **Email:** Standard format (local@domain.tld)
- **Pincode:** 4–10 digits or US ZIP+4 (e.g. 12345-6789)
- **Address fields:** Street allows letters, numbers, `.,#-/`; city/state allow letters, spaces, hyphens, apostrophes

## Running tests

```bash
cd backend
npm test
```

## Troubleshooting

**"Unable to connect to server"**
- Ensure the backend is running on port 5001 (`npm run dev` in the `backend` folder).

**Database connection errors**
- Check `.env` has the correct `DB_PASSWORD`.
- Confirm MySQL is running and the database exists: `mysql -u root -p -e "USE customer_address_db;"`

**Port already in use**
- Change `PORT` in backend `.env` or stop the process using port 5001.
