# MegaStore Data Management System

## Project Overview
This project modernizes MegaStore Global's legacy Excel-based inventory and sales system into a scalable backend with SQL and NoSQL databases, exposing a RESTful API.

The system handles:
- Customers, products, and suppliers (SQL)
- Orders (NoSQL)

---

## Main Objectives
- Analyze messy CSV/Excel data and design relational and NoSQL models.
- Normalize SQL tables up to 3NF.
- Design MongoDB collections optimized for orders or audit logs.
- Implement REST API with Node.js + Express.
- Enable CSV migration with idempotent logic to avoid duplicates.

---

## Features
- **SQL (MySQL)**:
  - Clients, Suppliers Products, Suppliers
  - Enforced PK/FK, UNIQUE, NOT NULL
  - Normalized to 3NF
- **NoSQL (MongoDB)**:
  - Orders
- **CSV Migration**:
  - Idempotent import script
  - Groups customers/orders/products to avoid duplicates
- **API Endpoints**:
  - SQL: GET /clients, GET /products, GET /suppliers, POST /products, PATCH /products, DELETE /products
  - NoSQL: GET /orders
  

---

## Tech Stack
- Node.js + Express.js
- MySQL (mysql2)
- MongoDB (mongodb)
- Vanilla JS + Fetch API for frontend
- CSV parsing: csvtojson


---

## Setup Instructions
1. Clone repository:
```bash
git clone <https://github.com/veromarti/M4-PD.git>
cd M4-PD
```

2. Install dependencies
   
```bash
npm install
```

Configure environment

Create .env with:

```
PORT=1115
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
DATABASE_NAME=megastoreDB
MONGO_URI=mongodb://user:password@host:port/dbname
CSV_PATH=./data/file.csv
```

3. Run migration script

```bash
node scripts/initDatabases.js
```

This will parse file.csv and insert data into MySQL and MongoDB.

Idempotent logic ensures clients/orders/products are not duplicated.

4. Start backend

```
npm run dev
```

5. Access frontend

Open public/index.html in browser

## Database Design Justification

SQL (MySQL):

Clients, Products, Suppliers, Orders, normalized to 3NF.

Foreign keys enforce relational integrity.

Example: Products table references Suppliers, ensuring no duplicates and consistency.

NoSQL (MongoDB):

Orders for a future implementation, to keep embedded items

This hybrid model balances read efficiency and normalized references.

## Diagrams
### SQL ERD (MySQL)

Clients
- id (PK)
- name
- email (UNIQUE)

Suppliers
- id (PK)
- name
- email (UNIQUE)

Orders
- id (PK)
- user_id (FK -> Users.id)
- transaction_date

Products
- id (PK)
- sku (UNIQUE)
- name
- price
- supplier_id (FK -> supplier.id)
- category (ENUM)

1NF: atomic fields

2NF: all non-key fields depend on primary key

3NF: no transitive dependencies (supplier contact not repeated in orders)

![ERD](/docs/der.png)

### NO-SQL


![ERD](/docs/collections.png)



