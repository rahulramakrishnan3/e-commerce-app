const User = require("../models/user");
const Product = require("../models/product");
const mongoose = require("mongoose");
const { publicUser } = require("./authentication");

const getCurrentProfile = (req, res) => {
  res.status(200).json({
    success: true,
    user: publicUser(req.user),
  });
};

const getCurrentCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("cart.product");
    const items = (user?.cart || [])
      .filter((item) => item.product)
      .map((item) => ({
        product: item.product,
        quantity: item.quantity,
        size: item.size || "",
        color: item.color || "",
      }));
    res.status(200).json({ success: true, items });
  } catch (error) {
    next(error);
  }
};

const updateCurrentCart = async (req, res, next) => {
  try {
    if (!Array.isArray(req.body.items)) {
      return res.status(400).json({ success: false, message: "Cart items must be an array" });
    }

    const requested = req.body.items;
    if (requested.some((item) =>
      !item || typeof item.productId !== "string" ||
      !mongoose.Types.ObjectId.isValid(item.productId) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 ||
      typeof item.size !== "string" || typeof item.color !== "string"
    )) {
      return res.status(400).json({ success: false, message: "Cart contains an invalid item" });
    }

    const ids = [...new Set(requested.map((item) => item.productId))];
    const products = await Product.find({ _id: { $in: ids } });
    const byId = new Map(products.map((product) => [String(product._id), product]));
    const totals = new Map();
    for (const item of requested) {
      if (!byId.has(item.productId)) {
        return res.status(400).json({ success: false, message: "A cart product no longer exists" });
      }
      totals.set(item.productId, (totals.get(item.productId) || 0) + item.quantity);
    }
    for (const [id, quantity] of totals) {
      if (quantity > byId.get(id).stock) {
        return res.status(400).json({ success: false, message: "Cart quantity exceeds available stock" });
      }
    }

    const cart = requested.map((item) => ({
      product: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));
    await User.findByIdAndUpdate(req.user._id, { $set: { cart } }, { runValidators: true });
    res.status(200).json({ success: true, message: "Cart saved" });
  } catch (error) {
    next(error);
  }
};

const updateCurrentProfile = async (req, res, next) => {
  try {
    const allowedFields = ["name"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No supported profile fields were provided",
      });
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const deleteCurrentProfile = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.user._id);

    res.status(200).json({
      success: true,
      message: "Profile deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllProfiles = async (_req, res, next) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(publicUser),
    });
  } catch (error) {
    next(error);
  }
};

const updateProfileById = async (req, res, next) => {
  try {
    const allowedFields = ["name", "role"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No supported profile fields were provided",
      });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const deleteProfileById = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCurrentProfile,
  getCurrentCart,
  updateCurrentCart,
  updateCurrentProfile,
  deleteCurrentProfile,
  getAllProfiles,
  updateProfileById,
  deleteProfileById,
};
