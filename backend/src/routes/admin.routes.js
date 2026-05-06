import express from "express";
import {
  deleteMessage,
  getAdminMessages,
  updateMessageStatus,
} from "../controllers/contact.controller.js";
import {
  getAdminProfile,
  upsertProfile,
} from "../controllers/profile.controller.js";
import {
  createProject,
  deleteProject,
  getAdminProjects,
  updateProject,
} from "../controllers/project.controller.js";
import {
  createSkill,
  deleteSkill,
  getSkills,
  updateSkill,
} from "../controllers/skill.controller.js";
import { uploadImage } from "../controllers/upload.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

router.use(protectAdmin);

router.get("/projects", getAdminProjects);
router.post("/projects", upload.single("image"), createProject);
router.put("/projects/:id", upload.single("image"), updateProject);
router.delete("/projects/:id", deleteProject);

router.get("/skills", getSkills);
router.post("/skills", upload.single("icon"), createSkill);
router.put("/skills/:id", upload.single("icon"), updateSkill);
router.delete("/skills/:id", deleteSkill);

router.get("/profile", getAdminProfile);
router.put("/profile", upload.single("image"), upsertProfile);

router.get("/messages", getAdminMessages);
router.patch("/messages/:id/status", updateMessageStatus);
router.delete("/messages/:id", deleteMessage);

router.post("/uploads", upload.single("file"), uploadImage);

export default router;
