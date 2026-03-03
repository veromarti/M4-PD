import {MongoClient} from "mongodb";

import dotenv from "dotenv";

dotenv.config();

const mongodbClient = new MongoClient(process.env.MONGO_URI)

mongodbClient.connect()
    .then(() => {console.log("Connected successfully to MongoDB")})
    .catch((error) => {console.log(("Failed MongoDB"), error)});

const mongodbConnect = await mongodbClient.db(process.env.DATABASE_NAME);


export default mongodbConnect;