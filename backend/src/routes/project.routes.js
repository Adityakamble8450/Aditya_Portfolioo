import express from "express";
import {
  getFeaturedProjects,
  getPublishedProjects,
} from "../controllers/project.controller.js";

const router = express.Router();

router.get("/", getPublishedProjects);
router.get("/featured", getFeaturedProjects);

export default router;
