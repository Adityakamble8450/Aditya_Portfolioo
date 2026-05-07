import Project from "../model/Project.model.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { normalizeStringArray } from "../utils/parseBody.js";
import { persistUploadedFile } from "../utils/uploadStorage.js";

const buildProjectPayload = async (req) => {
  const uploadedFile = await persistUploadedFile(req, req.file, {
    folder: "/portfolio/projects",
  });

  return {
    title: req.body.title,
    slug: req.body.slug,
    description: req.body.description,
    liveLink: req.body.liveLink || "",
    githubLink: req.body.githubLink || "",
    techStack: normalizeStringArray(req.body.techStack),
    featured: req.body.featured === "true" || req.body.featured === true,
    status: req.body.status || "published",
    sortOrder: Number(req.body.sortOrder || 0),
    ...(uploadedFile
      ? {
          image: {
            url: uploadedFile.url,
            publicId: uploadedFile.publicId,
            alt: req.body.imageAlt || req.body.title || "Project image",
          },
        }
      : {}),
  };
};

export const getPublishedProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find({ status: "published" }).sort({
    featured: -1,
    sortOrder: 1,
    createdAt: -1,
  });

  res.status(200).json({ projects });
});

export const getFeaturedProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find({
    status: "published",
    featured: true,
  }).sort({
    sortOrder: 1,
    createdAt: -1,
  });

  res.status(200).json({ projects });
});

export const getAdminProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find().sort({
    sortOrder: 1,
    createdAt: -1,
  });

  res.status(200).json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const payload = await buildProjectPayload(req);

  if (!payload.title || !payload.slug || !payload.description || !payload.image) {
    return res.status(400).json({
      message: "title, slug, description and image are required",
    });
  }

  const project = await Project.create(payload);
  res.status(201).json({ message: "Project created successfully", project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const payload = await buildProjectPayload(req);

  Object.assign(project, payload);

  if (!payload.image && req.body.imageUrl) {
    project.image = {
      url: req.body.imageUrl,
      alt: req.body.imageAlt || project.title || "Project image",
    };
  }

  await project.save();

  res.status(200).json({ message: "Project updated successfully", project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  res.status(200).json({ message: "Project deleted successfully" });
});
