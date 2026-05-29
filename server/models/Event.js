import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
  },
  details: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ["holiday", "meeting", "workshop", "social"],
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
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
  organizer: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
