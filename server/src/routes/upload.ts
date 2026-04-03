import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.js";
import { HttpError } from "../middleware/errorHandler.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
      "application/pdf",
      "text/plain",
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv|pdf)$/i)) {
      cb(null, true);
    } else {
      cb(new HttpError("Unsupported file type. Use Excel, CSV, or PDF.", 400));
    }
  },
});

const router = Router();

router.post("/upload/preview", authenticate, (req, res, next) => {
  upload.single("file")(req as any, res as any, (err?: unknown) => {
    if (err) {
      return next(err instanceof Error ? err : new HttpError(String(err), 400));
    }
    const file = (req as any).file;
    if (!file) {
      return next(new HttpError("No file uploaded", 400));
    }
    res.json({
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      message: "File received. Parsing logic to be implemented.",
    });
  });
});

export default router;
