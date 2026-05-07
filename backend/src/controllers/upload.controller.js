import { asyncHandler } from "../middleware/asyncHandler.js";
import { persistUploadedFile } from "../utils/uploadStorage.js";

export const uploadImage = asyncHandler(async (req, res) => {
  const uploadedFile = await persistUploadedFile(req, req.file, {
    folder: "/portfolio/misc",
  });

  if (!uploadedFile) {
    return res.status(400).json({ message: "File is required" });
  }

  res.status(201).json({
    message: "File uploaded successfully",
    file: {
      filename: uploadedFile.filename,
      mimetype: uploadedFile.mimetype,
      publicId: uploadedFile.publicId,
      size: uploadedFile.size,
      url: uploadedFile.url,
    },
  });
});
