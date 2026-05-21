import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[\w.-]+@sanpablo\.sti\.edu\.ph$/,
        "Must be a @sanpablo.sti.edu.ph email (no + aliases)",
      ],
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    middleInitial: { type: String, trim: true, maxlength: 1 },
    suffix: { type: String, trim: true },
    password: { type: String, required: true, minlength: 8 },
    accountType: {
      type: String,
      enum: ["regular", "admin"],
      default: "regular",
    },
    department: { type: String, enum: ["IT", "General"], default: "General" },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
