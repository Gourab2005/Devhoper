import multer from "multer";
import cloudinary from "../config/cloudinary.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Only allow image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadToCloudinary = async (fileBuffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "profiles",
          transformation: [
            { width: 500, height: 500, crop: "fill" },
            { quality: "auto", fetch_format: "auto" },
          ],
        },
        (err, result) => {
          if (err) return reject(err);
          resolve(result.secure_url); // optimized URL
        }
      )
      .end(fileBuffer);
  });
};