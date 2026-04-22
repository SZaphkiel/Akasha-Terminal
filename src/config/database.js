import mongoose from "mongoose";

const databaseConfig = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nexiDB";

await mongoose.connect(databaseConfig);
