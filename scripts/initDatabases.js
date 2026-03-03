import { mysqlConnect } from "./db-config/mysql.init.js";
import { mongodbConnect } from "./db-config/mongodb.init.js";
import { migrateMySQL } from "./DDL/mysql.ddl.js";
import { migrateMongo } from "./DDL/mongo.js";
 import { loadOrders } from "./migration/orders.load.js";
import { migrateData } from "./migration/data.load.js";

async function init() {

    console.log("Database Initialization...");

    await mysqlConnect();
    await mongodbConnect();

    console.log("Running migrations...");

    await migrateMySQL();
    await migrateMongo();

    console.log("Migrating CSV data into MySQL DB...");

    await migrateData("./data/file.csv");
    await loadOrders("./data/file.csv");

    console.log("Database ready");
}

init();