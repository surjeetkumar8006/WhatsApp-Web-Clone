import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

// MongoDB URL (from your .env)
const MONGO_URI = process.env.MONGO_URL;

const messageSchema = new mongoose.Schema({
  wa_id: String,
  name: String,
  message_id: String,
  message: String,
  timestamp: Number,
  type: String,
  status: String,
  createdAt: Date
});
const Message = mongoose.model("processed_messages", messageSchema);


async function processPayload(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const entry = data.metaData.entry?.[0];
  const change = entry?.changes?.[0]?.value;

  if (!change) return;

  // If message type
  if (change.messages) {
    const wa_id = change.contacts?.[0]?.wa_id;
    const name = change.contacts?.[0]?.profile?.name;
    const messageObj = change.messages[0];

    const messageDoc = new Message({
      wa_id,
      name,
      message_id: messageObj.id,
      message: messageObj.text?.body || "",
      timestamp: parseInt(messageObj.timestamp),
      type: messageObj.type,
      status: "sent", // default
      createdAt: new Date(data.createdAt || Date.now())
    });

    await messageDoc.save();
    console.log("✅ Inserted message:", messageObj.id);
  }

  // If status type
  if (change.statuses) {
    const statusObj = change.statuses[0];
    const messageId = statusObj.meta_msg_id || statusObj.id;
    const newStatus = statusObj.status;

    const updated = await Message.findOneAndUpdate(
      { message_id: messageId },
      { $set: { status: newStatus } },
      { new: true }
    );

    if (updated) {
      console.log(`🟢 Updated status of ${messageId} to ${newStatus}`);
    } else {
      console.warn(`⚠️ Message not found for status update: ${messageId}`);
    }
  }
}

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log("✅ Connected to MongoDB");
const dirPath = path.resolve("Payload");

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    if (file.endsWith(".json")) {
      await processPayload(path.join(dirPath, file));
    }
  }

  mongoose.disconnect();
})
.catch(err => {
  console.error("❌ MongoDB connection error:", err);
});
