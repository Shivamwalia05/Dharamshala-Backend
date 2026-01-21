// config/mongo.js
import mongoose from "mongoose";

mongoose.set("strictQuery", true);

export const connectMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB database: DharamshalaData");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};
