import mongoose from "mongoose";

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    unique: true,  // prevent duplicate entries for the same long URL
    index: true,
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,  // prevent two records sharing the same short code
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Url", urlSchema);
