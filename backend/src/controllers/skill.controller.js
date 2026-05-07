import Skill from "../model/Skill.model.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { persistUploadedFile } from "../utils/uploadStorage.js";

export const getSkills = asyncHandler(async (_req, res) => {
  const skills = await Skill.find().sort({ featured: -1, sortOrder: 1, name: 1 });
  res.status(200).json({ skills });
});

export const createSkill = asyncHandler(async (req, res) => {
  const uploadedFile = await persistUploadedFile(req, req.file, {
    folder: "/portfolio/skills",
  });

  if (!req.body.name || !uploadedFile) {
    return res.status(400).json({ message: "name and icon are required" });
  }

  const skill = await Skill.create({
    name: req.body.name,
    icon: {
      url: uploadedFile.url,
      publicId: uploadedFile.publicId,
    },
    category: req.body.category || "general",
    level: Number(req.body.level || 70),
    featured: req.body.featured === "true" || req.body.featured === true,
    sortOrder: Number(req.body.sortOrder || 0),
  });

  res.status(201).json({ message: "Skill created successfully", skill });
});

export const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);

  if (!skill) {
    return res.status(404).json({ message: "Skill not found" });
  }

  const uploadedFile = await persistUploadedFile(req, req.file, {
    folder: "/portfolio/skills",
  });

  if (req.body.name !== undefined) skill.name = req.body.name;
  if (req.body.category !== undefined) skill.category = req.body.category;
  if (req.body.level !== undefined) skill.level = Number(req.body.level);
  if (req.body.featured !== undefined) {
    skill.featured = req.body.featured === "true" || req.body.featured === true;
  }
  if (req.body.sortOrder !== undefined) {
    skill.sortOrder = Number(req.body.sortOrder);
  }
  if (uploadedFile) {
    skill.icon = { url: uploadedFile.url, publicId: uploadedFile.publicId };
  } else if (req.body.iconUrl) {
    skill.icon = { url: req.body.iconUrl };
  }

  await skill.save();

  res.status(200).json({ message: "Skill updated successfully", skill });
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);

  if (!skill) {
    return res.status(404).json({ message: "Skill not found" });
  }

  res.status(200).json({ message: "Skill deleted successfully" });
});
