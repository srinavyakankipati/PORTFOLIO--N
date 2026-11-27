import multer from "multer";
import { HttpError } from "../lib/HttpError.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const acceptedFiles = new Map([
  [".pdf", new Set(["application/pdf", "application/octet-stream"])],
  [
    ".docx",
    new Set([
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/octet-stream",
    ]),
  ],
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter(request, file, callback) {
    const extension = file.originalname.slice(file.originalname.lastIndexOf(".")).toLowerCase();
    const acceptedMimes = acceptedFiles.get(extension);
    if (!acceptedMimes || !acceptedMimes.has(file.mimetype)) {
      return callback(new HttpError(400, "Upload a PDF or DOCX file."));
    }
    return callback(null, true);
  },
});

export default upload;
