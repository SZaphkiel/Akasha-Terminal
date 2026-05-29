import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  details: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: ["General", "School", "IT Exclusive"],
  },
  link: {
    type: String,
    trim: true,
  },
  visibility: {
    type: String,
    enum: ["public", "member", "department"],
    default: "public",
  },
  department: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, { timestamps: true });

export default mongoose.model("Announcement", announcementSchema);
