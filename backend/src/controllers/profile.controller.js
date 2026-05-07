import Profile from "../model/Profile.model.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { parseMaybeJson } from "../utils/parseBody.js";
import { persistUploadedFile } from "../utils/uploadStorage.js";

export const getPublicProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ isActive: true }).sort({ updatedAt: -1 });
  res.status(200).json({ profile });
});

export const getAdminProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne().sort({ updatedAt: -1 });
  res.status(200).json({ profile });
});

export const upsertProfile = asyncHandler(async (req, res) => {
  let profile = await Profile.findOne().sort({ updatedAt: -1 });

  const uploadedFile = await persistUploadedFile(req, req.file, {
    folder: "/portfolio/profile",
  });
  const socialLinks = parseMaybeJson(req.body.socialLinks, undefined);
  const navLinks = parseMaybeJson(req.body.navLinks, undefined);
  const profileImages = parseMaybeJson(req.body.profileImages, undefined);

  if (!profile) {
    profile = new Profile({
      fullName: req.body.fullName,
      headline: req.body.headline,
      subheadline: req.body.subheadline || "",
      about: req.body.about || "",
      email: req.body.email,
      resumeUrl: req.body.resumeUrl || "",
      role: req.body.role || "Full Stack Developer",
      location: req.body.location || "",
      socialLinks: socialLinks || [],
      navLinks: navLinks || [],
      profileImages: profileImages || [],
      sourceCodeLink: req.body.sourceCodeLink || "",
      isActive: true,
    });
  } else {
    if (req.body.fullName !== undefined) profile.fullName = req.body.fullName;
    if (req.body.headline !== undefined) profile.headline = req.body.headline;
    if (req.body.subheadline !== undefined) {
      profile.subheadline = req.body.subheadline;
    }
    if (req.body.about !== undefined) profile.about = req.body.about;
    if (req.body.email !== undefined) profile.email = req.body.email;
    if (req.body.resumeUrl !== undefined) profile.resumeUrl = req.body.resumeUrl;
    if (req.body.role !== undefined) profile.role = req.body.role;
    if (req.body.location !== undefined) profile.location = req.body.location;
    if (req.body.sourceCodeLink !== undefined) {
      profile.sourceCodeLink = req.body.sourceCodeLink;
    }
    if (socialLinks !== undefined) profile.socialLinks = socialLinks;
    if (navLinks !== undefined) profile.navLinks = navLinks;
    if (profileImages !== undefined) profile.profileImages = profileImages;
  }

  if (uploadedFile) {
    const existingImages = Array.isArray(profile.profileImages)
      ? profile.profileImages
      : [];
    profile.profileImages = [
      ...existingImages,
      {
        url: uploadedFile.url,
        publicId: uploadedFile.publicId,
        alt: req.body.imageAlt || profile.fullName || "Profile image",
      },
    ];
  }

  await profile.save();

  res.status(200).json({
    message: "Profile saved successfully",
    profile,
  });
});
