import mongoose from "mongoose";

const flagSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, maxlength: 120 },
    severity: { type: String, enum: ["medium", "high"], required: true },
  },
  { _id: false },
);

const clauseSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["termination", "payment", "liability", "confidentiality"],
      required: true,
    },
    title: { type: String, required: true },
    present: { type: Boolean, required: true },
    excerpt: { type: String, maxlength: 12000, default: "" },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    flags: { type: [flagSchema], default: [] },
  },
  { _id: false },
);

const contractSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originalName: { type: String, required: true, maxlength: 255 },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    fileSize: { type: Number, min: 1, required: true },
    extractedText: { type: String, required: true, maxlength: 750000 },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    riskLevel: { type: String, enum: ["low", "moderate", "high"], required: true },
    clauses: { type: [clauseSchema], required: true },
    analyzer: { type: String, default: "local-rules-v1" },
  },
  { timestamps: true },
);

contractSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("Contract", contractSchema);
