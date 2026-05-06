import express from "express";
import {
  getAdminMe,
  loginAdmin,
  logoutAdmin,
  registerAdmin,
} from "../controllers/adminAuth.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.post("/logout", protectAdmin, logoutAdmin);
router.get("/me", protectAdmin, getAdminMe);

export default router;
