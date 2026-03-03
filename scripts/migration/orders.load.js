import csv from "csvtojson";
import { MongoClient } from "mongodb";

// function calculateTotal(rows){
//   console.log(rows.unit_price)
// }

export async function loadOrders(filePath){
  try {
    const mongodbClient = new MongoClient(
      "mongodb://veromarti:p8zCyUtKKH3Hv6aU@ac-ajenmto-shard-00-00.kwxpmvj.mongodb.net:27017/pulse_core?tls=true&authSource=admin",
    );

    await mongodbClient.connect();
    console.log("Connected to MongoDB");
    const db = mongodbClient.db(process.env.DATABASE_NAME);

    const ordersCollection = db.collection("orders");

    const jsonArray = await csv({ delimiter: "," }).fromFile(filePath);

    const grouped = {};

    for (const row of jsonArray) {
      if (!grouped[row.transaction_id]) {
        grouped[row.transaction_id] = [];
      }
      grouped[row.transaction_id].push(row);
    }

    console.log(Object.keys(grouped).length, "unique orders");

    for (const transactionId in grouped) {
      const rows = grouped[transactionId];
      const firstRow = rows[0];

      const transactionData = {
        transaction_id: firstRow.transaction_id,
        at: firstRow.date,
        customer: {
          customer_email: firstRow.customer_email,
          customer_address: firstRow.customer_address,
          customer_phone: firstRow.customer_phone,
        },
        items: rows.map((row) => ({
          product_name: row.product_name,
          product_sku: row.product_sku,
          unit_price: row.unit_price,
          quantity: row.quantity,
          subtotal: row.total_line_value,
          total: row.quantity * row.unit_price
        })),
        //total_order : calculateTotal(rows) 
      };

      await ordersCollection.insertOne(transactionData);
    }

    console.log("Migration Completed");
    await mongodbClient.close();
  } catch (error) {
    console.error("Migration Failed:", error);
  }
};

//await loadCSV();
