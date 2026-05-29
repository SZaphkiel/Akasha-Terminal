import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";

dns.setServers(["1.1.1.1", "1.0.0.1"]);

async function promote() {
  const uri = process.env.MONGO_URI;
  const email = process.argv[2];

  if (!uri) { console.error("MONGO_URI not set."); process.exit(1); }
  if (!email) { console.error("Usage: node promote-admin.js <email>"); process.exit(1); }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, family: 4 });
    console.log("Connected to MongoDB.");

    const result = await mongoose.connection.collection("users").updateOne(
      { email: email.toLowerCase() },
      { $set: { role: "admin" } }
    );

    if (result.matchedCount === 0) {
      console.error(`No user found with email: ${email}`);
    } else if (result.modifiedCount === 0) {
      console.log(`${email} is already an admin.`);
    } else {
      console.log(`${email} has been promoted to admin.`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

promote();
