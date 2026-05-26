import mongoose from "mongoose";

const connectDB = async (mongoUri) => {
  if (!mongoUri) {
    throw new Error("MONGO_URI is missing in the environment variables.");
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (error) {
    // Re-throw so index.js can catch it and exit cleanly
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
};

export default connectDB;
