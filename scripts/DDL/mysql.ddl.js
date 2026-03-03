import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

export function migrateMySQL() {
  return new Promise((resolve, reject) => {
    const connection = mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.DATABASE_NAME,
    });

    connection.connect();

    const queries = [
    `
        CREATE TABLE IF NOT EXISTS clients(
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `,    
    `
        CREATE TABLE IF NOT EXISTS suppliers(
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `,    
    `
        CREATE TABLE IF NOT EXISTS products(
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            category ENUM ('Accesories', 'Electronics', 'Home', 'Kitchen', 'Stationery') NOT NULL,
            unit_price DECIMAL NOT NULL,
            product_sku VARCHAR(20) UNIQUE NOT NULL,
            supplier_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            stock INT DEFAULT 100 NOT NULL,

            CONSTRAINT
                FOREIGN KEY (supplier_id)
	            REFERENCES suppliers(id) ON UPDATE CASCADE
        );
    `,    
    `
        CREATE TABLE IF NOT EXISTS orders(
            id INT AUTO_INCREMENT PRIMARY KEY,
            transaction_id VARCHAR(100) UNIQUE NOT NULL,
            client_id INT NOT NULL,
            total_amount DECIMAL DEFAULT 0,
            phone VARCHAR(15) NOT NULL,
            address VARCHAR(100) NOT NULL,
            created_at TIMESTAMP,

            CONSTRAINT
              FOREIGN KEY (client_id)
	            REFERENCES clients(id) ON UPDATE CASCADE
        );
    `
    ];

    let index = 0;

    function runNext() {
      if (index >= queries.length) {
        connection.end();
        return resolve();
      }

      connection.query(queries[index], (err) => {
        if (err) return reject(err);

        index++;
        runNext();
      });
    }

    runNext();
  });
}
