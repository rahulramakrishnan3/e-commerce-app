const mongoose = require("mongoose");

const measurementsSchema = new mongoose.Schema(
  {
    height: { type: String, trim: true, maxlength: 40 },
    bust: { type: String, trim: true, maxlength: 40 },
    waist: { type: String, trim: true, maxlength: 40 },
    hip: { type: String, trim: true, maxlength: 40 },
    shoulder: { type: String, trim: true, maxlength: 40 },
    sleeve: { type: String, trim: true, maxlength: 40 },
  },
  { _id: false },
);

const conciergeRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    preferredColor: { type: String, trim: true, maxlength: 80 },
    measurements: { type: measurementsSchema, default: () => ({}) },
    fitDetails: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["new", "contacted", "completed", "closed"],
      default: "new",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ConciergeRequest", conciergeRequestSchema);
