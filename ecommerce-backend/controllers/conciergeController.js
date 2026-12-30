const mongoose = require("mongoose");
const ConciergeRequest = require("../models/conciergeRequest");
const Product = require("../models/product");

const measurementFields = ["height", "bust", "waist", "hip", "shoulder", "sleeve"];
const validStatuses = ["new", "contacted", "completed", "closed"];

const createConciergeRequest = async (req, res, next) => {
  try {
    const { productId, name, email, phone, preferredColor = "", measurements = {}, fitDetails = "" } = req.body;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "A valid product is required" });
    }
    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof phone !== "string" || !phone.trim() || phone.trim().length > 40 ||
      typeof preferredColor !== "string" || preferredColor.length > 80 ||
      typeof fitDetails !== "string" || fitDetails.length > 2000 ||
      !measurements || typeof measurements !== "object" || Array.isArray(measurements)
    ) {
      return res.status(400).json({ success: false, message: "Please provide valid contact and fit details" });
    }

    const normalizedMeasurements = {};
    for (const field of measurementFields) {
      const value = measurements[field] ?? "";
      if (typeof value !== "string" || value.length > 40) {
        return res.status(400).json({ success: false, message: `Invalid ${field} measurement` });
      }
      normalizedMeasurements[field] = value.trim();
    }
    if (!Object.values(normalizedMeasurements).some(Boolean) && !fitDetails.trim()) {
      return res.status(400).json({ success: false, message: "Add at least one measurement or fit note" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (preferredColor && product.colors.length && !product.colors.includes(preferredColor)) {
      return res.status(400).json({ success: false, message: "Choose an available product color" });
    }

    const request = await ConciergeRequest.create({
      user: req.user._id,
      product: product._id,
      productName: product.name,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredColor: preferredColor.trim(),
      measurements: normalizedMeasurements,
      fitDetails: fitDetails.trim(),
    });
    res.status(201).json({ success: true, message: "Your concierge request has been received", request });
  } catch (error) {
    next(error);
  }
};

const getMyConciergeRequests = async (req, res, next) => {
  try {
    const requests = await ConciergeRequest.find({ user: req.user._id })
      .populate("product", "name images")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

const getConciergeRequests = async (_req, res, next) => {
  try {
    const requests = await ConciergeRequest.find()
      .populate("product", "name images")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

const updateConciergeRequestStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid request ID" });
    }
    const { status } = req.body;
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid request status" });
    }
    const request = await ConciergeRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    ).populate("product", "name images");
    if (!request) {
      return res.status(404).json({ success: false, message: "Concierge request not found" });
    }
    res.status(200).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createConciergeRequest,
  getMyConciergeRequests,
  getConciergeRequests,
  updateConciergeRequestStatus,
};
