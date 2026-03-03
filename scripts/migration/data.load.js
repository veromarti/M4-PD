import fs from "fs";
import csv from "csv-parser";
import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

function parseDate(dateString) {
  if (!dateString) return null;

  const [datePart, timePart] = dateString.split(" ");
  const [day, month, year] = datePart.split("/");

  return new Date(`${year}-${month}-${day}T${timePart}:00`);
}

export async function migrateData(filepath) {
  return new Promise((resolve, reject) => {
    const connection = mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.DATABASE_NAME,
    });

    connection.connect();

    function queryPromise(sql, params = []) {
      return new Promise((res, rej) => {
        connection.query(sql, params, (err, result) => {
          if (err) return rej(err);
          res(result);
        });
      });
    }

    async function findOrCreateClient(email, name) {
      if (!email) return null;

      const rows = await queryPromise(
        "SELECT id FROM clients WHERE email = ?",
        [email],
      );

      if (rows.length > 0) {
        return rows[0].id;
      }

      const insert = await queryPromise(
        "INSERT INTO clients(full_name,email) VALUES (?,?)",
        [name || "UNKNOWN", email],
      );

      return insert.insertId;
    }

    async function findOrCreateSupplier(email, name) {
      if (!email) return null;

      const rows = await queryPromise(
        "SELECT id FROM suppliers WHERE email = ?",
        [email],
      );

      if (rows.length > 0) {
        return rows[0].id;
      }

      const insert = await queryPromise(
        "INSERT INTO suppliers(name,email) VALUES (?,?)",
        [name || "UNKNOWN", email],
      );

      return insert.insertId;
    }

    async function findOrCreateProduct(sku, name, category, unit_price, supplierId) {
      if (!sku) return null;

      const rows = await queryPromise(
        "SELECT id FROM products WHERE product_sku = ?",
        [sku],
      );

      if (rows.length > 0) {
        return rows[0].id;
      }

      const insert = await queryPromise(
        "INSERT INTO products(name, category, unit_price, product_sku, supplier_id) VALUES (?,?,?,?,?)",
        [name || "UNKNOWN", category || "UNKNOWN", unit_price, sku, supplierId],
      );

      return insert.insertId;
    }

        async function findOrCreateOrder(transactionId, clientId, phone , address, createdAt) {
      if (!transactionId) return null;

      const rows = await queryPromise(
        "SELECT id FROM orders WHERE transaction_id = ?",
        [transactionId],
      );

      if (rows.length > 0) {
        return rows[0].id;
      }

      const insert = await queryPromise(
        "INSERT INTO orders(transaction_id, client_id, phone, address, created_at) VALUES (?,?,?,?,?)",
        [transactionId, clientId, phone, address || "UNKNOWN", createdAt],
      );

      return insert.insertId;
    }

    const promises = [];

    async function processRow(row) {
      try {
        console.log("DEBUG KEYS →", Object.keys(row));

        if (!row["customer_email"] || row["customer_email"].trim() === "")
          return;

        const customerEmail = row["customer_email"].trim();
        const customerName = row["customer_name"]? row["customer_name"].trim(): "UNKNOWN";

        const clientId = await findOrCreateClient(customerEmail, customerName);

        const supplierEmail = row["supplier_email"].trim();
        const supplierName = row["supplier_name"]? row["supplier_name"].trim(): "UNKNOWN";

        const supplierId = await findOrCreateSupplier(supplierEmail,supplierName);

        const productSku = row["product_sku"].trim();
        const productName = row["product_name"]? row["product_name"].trim(): "UNKNOWN";
        const category = row["product_category"]? row["product_category"].trim(): "UNKNOWN";
        const unitPrice = row["unit_price"];

        const productId = await findOrCreateProduct(productSku, productName, category, unitPrice, supplierId);

        //const amount = row["total_line_value"];

        //console.log("row")

        const transactionId = String(row.transaction_id || "").trim();

        //console.log(transactionId);

        if (!clientId) return;

        if (transactionId.length === 0) {
          //console.log("INVALID ROW → missing transaction_id", row);
          return;
        }

        const address = row["customer_address"]? row["customer_address"].trim(): "UNKNOWN";
        const phone = row["customer_phone"]? row["customer_phone"].trim(): "UNKNOWN";
        const createdAt = parseDate(row["date"]);

        const orderId = await findOrCreateOrder(transactionId, clientId, phone , address, createdAt);

      } catch (err) {
        console.error("Order migration error", err);
      }
    }

    fs.createReadStream(filepath)
      .pipe(csv({ separator: ",", mapHeaders: ({ header }) => header.trim() }))
      .on("data", (row) => {
        promises.push(processRow(row));
      })
      .on("end", async () => {
        try {
          await Promise.all(promises);
        } catch (err) {
          console.error(err);
        }

        connection.end();
        resolve();
      })
      .on("error", (err) => {
        connection.end();
        reject(err);
      });
  });
}
