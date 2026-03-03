import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const mysqlConnect = mysql.createConnection({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  port: process.env.MYSQL_PORT,
  database: process.env.DATABASE_NAME
});

mysqlConnect.connect((error) => {
  if (!error) {
    console.log("Connected successfully to MySQL");
  } else {
    console.log("Failed MySQL", error);
  }
});

// mysqlConnect.query('SELECT * FROM users;',(error,result) =>)

export default mysqlConnect;
