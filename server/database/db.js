import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

// Read MONGO_URL from .env file
const MONGO_URI = process.env.MONGO_URL;

const mongooseOptions = {
  useUnifiedTopology: true,
  useNewUrlParser: true,
  retryWrites: true,
  w: "majority",
};

const Connection = async () => {
  try {
    if (!MONGO_URI) {
      throw new Error("MongoDB URI not provided in environment variables");
    }

    await mongoose.connect(MONGO_URI, mongooseOptions);

    mongoose.connection.on("connected", () => {
      console.log("✅ MongoDB connection established successfully");
    });

    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MongoDB connection disconnected");
    });

    // Gracefully close on Ctrl+C
    process.on("SIGINT", async () => {
      try {
        await mongoose.connection.close();
        console.log("🔌 MongoDB connection closed through app termination");
        process.exit(0);
      } catch (err) {
        console.error("Error closing MongoDB connection:", err);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error("❌ Error while connecting to database:", error.message);
    process.exit(1);
  }
};

export default Connection;
