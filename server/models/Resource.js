import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  fileName: {
    type: String,
    required: true,
    trim: true,
  },
  fileData: {
    type: String, // base64 encoded file data
    required: true,
  },
  fileSize: {
    type: Number, // size in bytes
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ["document", "presentation", "spreadsheet", "image", "other"],
    default: "document",
  },
  visibility: {
    type: String,
    enum: ["member", "department"],
    default: "member",
  },
  department: {
    type: String,
    trim: true,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

export default mongoose.model("Resource", resourceSchema);
