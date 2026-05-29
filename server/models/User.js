import mongoose from "mongoose";

const DEPARTMENTS = [
  "None",
  "Innovations",
  "Communications",
  "Finance",
  "Administrative",
  "Marketing",
  "Human Resource",
  "Logistics",
];

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["member", "admin"],
      default: "member",
    },
    department: {
      type: String,
      enum: DEPARTMENTS,
      default: "None",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

// Virtual: fullName derived from firstName + lastName
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

export { DEPARTMENTS };
export default mongoose.model("User", userSchema);
