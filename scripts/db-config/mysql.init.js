import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

export function mysqlConnect() {

    return new Promise((resolve, reject) => {

        const connection = mysql.createConnection({
            host: process.env.MYSQL_HOST,
            user: process.env.MYSQL_USER,
            password: process.env.MYSQL_PASSWORD,
            port: process.env.MYSQL_PORT
        });

        connection.connect((err) => {
            if (err) {
                console.error("MySQL connection error", err);
                return reject(err);
            }

            console.log("Connected to MySQL server");

            const databaseName = process.env.DATABASE_NAME;

            connection.query(
                `CREATE DATABASE IF NOT EXISTS \`${databaseName}\``,
                (err) => {

                    if (err) {
                        console.error("Database initialization error", err);
                        return reject(err);
                    }

                    console.log("Database verified/created");

                    connection.end();

                    resolve();
                }
            );
        });
    });
}