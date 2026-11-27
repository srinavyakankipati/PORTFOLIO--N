import { Router } from "express";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import Contract from "../models/Contract.js";
import { HttpError } from "../lib/HttpError.js";
import { authenticate } from "../middleware/authenticate.js";
import upload from "../middleware/upload.js";
import { analyzeContract } from "../services/clauseAnalyzer.js";
import { extractDocumentText } from "../services/documentText.js";

const router = Router();
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Upload limit reached. Try again later." },
});

function publicContract(contract, includeText = false) {
  const result = contract.toObject ? contract.toObject() : contract;
  delete result.owner;
  if (!includeText) {
    delete result.extractedText;
    result.clauses = result.clauses.map((clause) => {
      const summary = { ...clause };
      delete summary.excerpt;
      return summary;
    });
  }
  return result;
}

router.use(authenticate);

router.post("/", uploadLimiter, upload.single("file"), async (request, response) => {
  if (!request.file) {
    throw new HttpError(400, "Choose a PDF or DOCX contract to upload.");
  }

  const extractedText = await extractDocumentText(request.file);
  const analysis = analyzeContract(extractedText);
  const contract = await Contract.create({
    owner: request.user._id,
    originalName: request.file.originalname.slice(0, 255),
    fileType: request.file.originalname.toLowerCase().endsWith(".pdf") ? "pdf" : "docx",
    fileSize: request.file.size,
    extractedText,
    ...analysis,
  });

  response.status(201).json({ contract: publicContract(contract, true) });
});

router.get("/", async (request, response) => {
  const requestedPage = Number.parseInt(request.query.page, 10);
  const requestedLimit = Number.parseInt(request.query.limit, 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit =
    Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 50)
      : 10;

  const filter = { owner: request.user._id };
  const [contracts, total] = await Promise.all([
    Contract.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-extractedText -clauses.excerpt")
      .lean(),
    Contract.countDocuments(filter),
  ]);

  response.json({
    contracts: contracts.map((contract) => publicContract(contract)),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

router.get("/:id", async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new HttpError(404, "Contract not found.");
  }

  const contract = await Contract.findOne({
    _id: request.params.id,
    owner: request.user._id,
  });
  if (!contract) {
    throw new HttpError(404, "Contract not found.");
  }

  response.json({ contract: publicContract(contract, true) });
});

router.delete("/:id", async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new HttpError(404, "Contract not found.");
  }

  const contract = await Contract.findOneAndDelete({
    _id: request.params.id,
    owner: request.user._id,
  });
  if (!contract) {
    throw new HttpError(404, "Contract not found.");
  }

  response.status(204).end();
});

export default router;
