import { asyncHandler } from "../middleware/asyncHandler.js";
import { buildFileUrl } from "../utils/parseBody.js";

export const uploadImage = asyncHandler(async (req, res) => {
  const fileUrl = buildFileUrl(req, req.file);

  if (!fileUrl) {
    return res.status(400).json({ message: "File is required" });
  }

  res.status(201).json({
    message: "File uploaded successfully",
    file: {
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: fileUrl,
    },
  });
});
