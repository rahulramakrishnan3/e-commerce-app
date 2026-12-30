const Order = require("../models/order");
const Product = require("../models/product");

const getRecommendations = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit || 8);
    if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
      return res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 20",
      });
    }

    const recentOrders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("items.product", "category");
    const categories = [
      ...new Set(
        recentOrders.flatMap((order) =>
          order.items
            .map((item) => item.product && item.product.category)
            .filter(Boolean),
        ),
      ),
    ];

    const filter = { stock: { $gt: 0 } };
    if (categories.length) filter.category = { $in: categories };
    else filter.isFeatured = true;

    let recommendations = await Product.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit);

    if (recommendations.length === 0 && categories.length === 0) {
      recommendations = await Product.find({ stock: { $gt: 0 } })
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(limit);
    }

    res.status(200).json({
      success: true,
      source: "catalog",
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecommendations };
