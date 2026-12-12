import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";

const folder = path.resolve("private-uploads/college-ids");

fs.mkdirSync(folder, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, folder),

  filename: (req, file, cb) => {
    const extensions = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "application/pdf": ".pdf"
    };

    cb(null, crypto.randomUUID() + extensions[file.mimetype]);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "application/pdf"
    ];

    if (!allowed.includes(file.mimetype))
      return cb(new Error("Only JPG, PNG and PDF allowed"));

    cb(null, true);
  }
});

export default upload;