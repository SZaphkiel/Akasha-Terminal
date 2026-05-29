import express from "express";
import { Resend } from "resend";
import Contact from "../models/Contact.js";

const router = express.Router();
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const NOTIFICATION_EMAIL = process.env.NOTIFICATION_EMAIL || "";

router.post("/", async (req, res) => {
  try {
    const { fullname, email, subject, message } = req.body;

    if (!fullname || fullname.trim().length < 2) {
      return res.status(400).json({ error: "Full name must be at least 2 characters." });
    }
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }
    if (!subject || !subject.trim()) {
      return res.status(400).json({ error: "Subject is required." });
    }
    if (!message || message.trim().length < 10) {
      return res.status(400).json({ error: "Message must be at least 10 characters." });
    }

    const contact = await Contact.create({ fullname, email, subject, message });

    // Send email notification via Resend if configured
    if (resend && NOTIFICATION_EMAIL) {
      try {
        await resend.emails.send({
          from: `NEXI Contact <onboarding@resend.dev>`,
          to: NOTIFICATION_EMAIL,
          replyTo: email,
          subject: `[NEXI Contact] ${subject}`,
          html: `
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${fullname}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p>${message}</p>
            <hr>
            <p><small>Sent via NEXI Network contact form</small></p>
          `,
        });
        console.log("Contact notification email sent.");
      } catch (emailErr) {
        // Log but don't fail the request if email fails
        console.error("Failed to send contact notification email:", emailErr);
      }
    }

    res.status(201).json({ message: "Thank you! Your message has been sent.", contactId: contact._id });
  } catch (err) {
    console.error("POST /contact error:", err);
    res.status(500).json({ error: "Failed to submit message." });
  }
});

export default router;
