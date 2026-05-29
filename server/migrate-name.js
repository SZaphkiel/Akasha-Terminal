import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";

dns.setServers(["1.1.1.1", "1.0.0.1"]);

async function migrate() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is not set. Add it to server/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, family: 4 });
    console.log("Connected to MongoDB.");

    const collection = mongoose.connection.collection("users");

    // Find users missing firstName or lastName
    const users = await collection.find({
      $or: [
        { firstName: { $exists: false } },
        { lastName: { $exists: false } },
        { firstName: null },
        { lastName: null },
        { firstName: "" },
        { lastName: "" },
      ],
    }).toArray();

    console.log(`Found ${users.length} user(s) to migrate.`);

    if (users.length === 0) {
      console.log("Nothing to migrate. All users already have firstName and lastName.");
      await mongoose.disconnect();
      process.exit(0);
    }

    let updated = 0;
    for (const user of users) {
      const fullName = (user.fullName || "").trim();
      if (!fullName) {
        console.log(`  Skipping user ${user.email} — fullName is empty.`);
        continue;
      }

      const parts = fullName.split(/\s+/);
      const firstName = parts[0] || "";
      const lastName = parts.slice(1).join(" ") || "";

      await collection.updateOne(
        { _id: user._id },
        { $set: { firstName, lastName } }
      );

      console.log(`  Updated: ${user.email} → firstName="${firstName}", lastName="${lastName}"`);
      updated++;
    }

    console.log(`\nMigration complete. ${updated}/${users.length} user(s) updated.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err.message);
    process.exit(1);
  }
}

migrate();
