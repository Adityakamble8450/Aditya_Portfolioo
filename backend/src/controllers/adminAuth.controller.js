import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Admin } from "../model/admin.model.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const signToken = (payload) =>
  jwt.sign(
    payload,
    process.env.JWT_SECRET || "portfolio-admin-secret",
    { expiresIn: "7d" }
  );

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerAdmin = asyncHandler(async (req, res) => {
  const { username, email, password, setupSecret } = req.body;

  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Username, email and password are required" });
  }

  const existingAdminCount = await Admin.countDocuments();

  if (existingAdminCount > 0) {
    return res.status(403).json({
      message: "Admin is already registered. Please login instead.",
    });
  }

  if (!process.env.ADMIN_SETUP_SECRET) {
    return res.status(500).json({
      message: "ADMIN_SETUP_SECRET is missing in the server configuration",
    });
  }

  if (setupSecret !== process.env.ADMIN_SETUP_SECRET) {
    return res.status(403).json({
      message: "Invalid admin setup secret",
    });
  }

  const existingAdmin = await Admin.findOne({
    $or: [{ email: email.toLowerCase() }, { username }],
  });

  if (existingAdmin) {
    return res.status(409).json({ message: "Admin already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await Admin.create({
    username: username.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
  });

  const token = signToken({ id: admin._id, type: "db-admin" });
  res.cookie("adminToken", token, cookieOptions);

  res.status(201).json({
    message: "Admin account created successfully",
    token,
    admin: {
      id: admin._id,
      username: admin.username,
      email: admin.email,
    },
  });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required" });
  }

  const normalizedEmail = email.toLowerCase().trim();

  if (
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD &&
    normalizedEmail === process.env.ADMIN_EMAIL.toLowerCase().trim() &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = signToken({
      type: "env-admin",
      email: normalizedEmail,
      username: process.env.ADMIN_USERNAME || "Admin",
    });

    res.cookie("adminToken", token, cookieOptions);

    return res.status(200).json({
      message: "Admin login successful",
      token,
      admin: {
        id: "env-admin",
        username: process.env.ADMIN_USERNAME || "Admin",
        email: normalizedEmail,
      },
    });
  }

  const admin = await Admin.findOne({ email: normalizedEmail });

  if (!admin) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const passwordMatches = await bcrypt.compare(password, admin.password);

  if (!passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = signToken({ id: admin._id, type: "db-admin" });
  res.cookie("adminToken", token, cookieOptions);

  res.status(200).json({
    message: "Admin login successful",
    token,
    admin: {
      id: admin._id,
      username: admin.username,
      email: admin.email,
    },
  });
});

export const logoutAdmin = asyncHandler(async (_req, res) => {
  res.clearCookie("adminToken", cookieOptions);
  res.status(200).json({ message: "Logged out successfully" });
});

export const getAdminMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    admin: req.admin,
  });
});
