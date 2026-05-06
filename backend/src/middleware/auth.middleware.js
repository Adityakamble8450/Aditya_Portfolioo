import jwt from "jsonwebtoken";
import { Admin } from "../model/admin.model.js";
import { asyncHandler } from "./asyncHandler.js";

export const protectAdmin = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;
  const token = req.cookies?.adminToken || bearerToken;

  if (!token) {
    return res.status(401).json({ message: "Admin authentication required" });
  }

  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || "portfolio-admin-secret"
  );

  if (
    decoded.type === "env-admin" &&
    process.env.ADMIN_EMAIL &&
    decoded.email === process.env.ADMIN_EMAIL.toLowerCase().trim()
  ) {
    req.admin = {
      id: "env-admin",
      username: decoded.username || process.env.ADMIN_USERNAME || "Admin",
      email: decoded.email,
      authType: "env-admin",
    };
    next();
    return;
  }

  const admin = await Admin.findById(decoded.id).select("-password");

  if (!admin) {
    return res.status(401).json({ message: "Invalid admin session" });
  }

  req.admin = admin;
  next();
});
