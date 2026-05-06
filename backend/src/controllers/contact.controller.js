import ContactMessage from "../model/ContactMessage.model.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const createContactMessage = asyncHandler(async (req, res) => {
  const senderEmail = req.body.senderEmail || req.body.senderemail;
  const senderName = req.body.senderName || req.body.sendername || "";
  const subject = req.body.subject || "";
  const { message } = req.body;

  if (!senderEmail || !message) {
    return res
      .status(400)
      .json({ message: "senderEmail and message are required" });
  }

  const contactMessage = await ContactMessage.create({
    senderName: senderName || "",
    senderEmail,
    subject: subject || "",
    message,
  });

  res.status(201).json({
    message: "Message sent successfully",
    contactMessage,
  });
});

export const getAdminMessages = asyncHandler(async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.status(200).json({ messages });
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);

  if (!message) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (req.body.status) {
    message.status = req.body.status;
  }

  if (req.body.isRead !== undefined) {
    message.isRead = req.body.isRead === true || req.body.isRead === "true";
  }

  if (req.body.status === "replied") {
    message.repliedAt = new Date();
  }

  await message.save();

  res.status(200).json({
    message: "Message updated successfully",
    contactMessage: message,
  });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);

  if (!message) {
    return res.status(404).json({ message: "Message not found" });
  }

  res.status(200).json({ message: "Message deleted successfully" });
});
