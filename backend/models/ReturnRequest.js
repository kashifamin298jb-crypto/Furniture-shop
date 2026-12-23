const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  item: { type: String, required: true, maxlength: 120 },
  issue: { type: String, required: true, maxlength: 1000 },
  photos: { type: [Buffer], select: false },
  photoCount: Number,
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  response: { type: String, maxlength: 600 },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  reviewedAt: Date,
  submittedMail: { admin: Boolean, customer: Boolean },
  decisionMail: { admin: Boolean, customer: Boolean },
}, { timestamps: true });

schema.index({ order: 1 }, { unique: true, partialFilterExpression: { status: "Pending" } });
schema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model("ReturnRequest", schema);
