import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "../../uploads");

const sanitizeFilename = (filename = "file") =>
  filename.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "").toLowerCase();

const buildLocalFileUrl = (req, filename) =>
  `${req.protocol}://${req.get("host")}/uploads/${filename}`;

const isImageKitConfigured = () =>
  Boolean(process.env.IMAGEKIT_PRIVATE_KEY);

const uploadToImageKit = async (file, folder = "/portfolio/uploads") => {
  const formData = new FormData();
  const safeName = `${Date.now()}-${sanitizeFilename(file.originalname)}`;

  formData.append(
    "file",
    new Blob([file.buffer], { type: file.mimetype }),
    safeName
  );
  formData.append("fileName", safeName);
  formData.append("folder", folder);
  formData.append("useUniqueFileName", "true");

  const auth = Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString(
    "base64"
  );

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "ImageKit upload failed");
  }

  return {
    filename: data.name,
    mimetype: file.mimetype,
    publicId: data.fileId || null,
    size: file.size,
    storage: "imagekit",
    url: data.url,
  };
};

const saveToLocalUploads = async (req, file) => {
  const safeName = `${Date.now()}-${sanitizeFilename(file.originalname)}`;

  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, safeName), file.buffer);

  return {
    filename: safeName,
    mimetype: file.mimetype,
    publicId: null,
    size: file.size,
    storage: "local",
    url: buildLocalFileUrl(req, safeName),
  };
};

export const persistUploadedFile = async (req, file, options = {}) => {
  if (!file) {
    return null;
  }

  const folder = options.folder || "/portfolio/uploads";

  if (isImageKitConfigured()) {
    return uploadToImageKit(file, folder);
  }

  return saveToLocalUploads(req, file);
};
