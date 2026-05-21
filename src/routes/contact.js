import express from "express";
import { body, validationResult } from "express-validator";
//import sanitizeInput from "../middleware/validate.js";
import Contact from "../models/Contacts.js";

const router = express.Router();

router.post(
  "/contact",
  [
    // Validation chain array for middleware
    body("fullname").trim().notEmpty().isLength({ min: 2, max: 100 }).withMessage("Full name must be 2-100 characters"),

    body("email")
      .optional({ checkFalsy: true })
      .isEmail()
      .withMessage("Invalid email format"),

    body("subject").trim().notEmpty().isLength({ min: 3, max: 200 }).withMessage("Subject must be 3-200 characters"),

    body("message")
      .trim()
      .notEmpty()
      .isLength({ min: 10, max: 5000 })
      .withMessage("Message must be 10-5000 characters"),
  ],
  // Using async/await for handling promises
  async (request, response) => {
    const errors = validationResult(request);
    if (!errors.isEmpty()) {
      return response.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { fullname, email, subject, message } = request.body;

      const contact = new Contact({
        fullname: sanitizeInput(fullname),
        email: email ? sanitizeInput(email).toLowerCase() : "",
        subject: sanitizeInput(subject),
        message: sanitizeInput(message),
      });

      // Await the promise returned by Mongoose's save method
      await contact.save();

      response.status(201).json({
        success: true,
        message: "Message sent successfully",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      response.status(500).json({
        success: false,
        message: "Server error while sending message",
      });
    }
  }
);

export default router;
