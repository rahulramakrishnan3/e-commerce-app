const mongoose = require("mongoose");
const Product = require("../models/product");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const productFields = [
  "name",
  "description",
  "category",
  "brand",
  "price",
  "stock",
  "sizes",
  "colors",
  "images",
  "isFeatured",
];
const MAX_BULK_PRODUCTS = 100;

const normalizeMultipartProductData = (body) => {
  if (!body || typeof body !== "object") {
    return body;
  }

  const normalized = { ...body };
  for (const field of ["sizes", "colors", "images"]) {
    if (typeof normalized[field] === "string") {
      normalized[field] = normalized[field]
        .split(/[,\n]/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  if (normalized.price !== undefined) {
    normalized.price = Number(normalized.price);
  }
  if (normalized.stock !== undefined) {
    normalized.stock = Number(normalized.stock);
  }
  if (normalized.isFeatured !== undefined) {
    normalized.isFeatured =
      normalized.isFeatured === true ||
      String(normalized.isFeatured).toLowerCase() === "true";
  }
  return normalized;
};

const getUploadedImageUrls = (req) =>
  (req.files || []).map((file) => {
    const host = req.get("host");
    const protocol = req.protocol;
    return `${protocol}://${host}/uploads/${file.filename}`;
  });

const pickProductFields = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !productFields.includes(field),
  );
  if (unknownFields.length > 0) {
    return null;
  }

  return body;
};

const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = "createdAt",
      order = "desc",
    } = req.query;

    if (search) {
      const expression = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { name: expression },
        { description: expression },
        { category: expression },
      ];
    }

    if (category) {
      filter.category = new RegExp(
        `^${escapeRegex(String(category).trim())}$`,
        "i",
      );
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter = {};
      if (minPrice !== undefined) {
        priceFilter.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined) {
        priceFilter.$lte = Number(maxPrice);
      }
      if (
        Object.values(priceFilter).some((value) => !Number.isFinite(value) || value < 0) ||
        (priceFilter.$gte !== undefined &&
          priceFilter.$lte !== undefined &&
          priceFilter.$gte > priceFilter.$lte)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range",
        });
      }
      filter.price = priceFilter;
    }

    const allowedSortFields = ["createdAt", "name", "price"];
    if (
      !allowedSortFields.includes(String(sort)) ||
      !["asc", "desc"].includes(String(order))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field or order",
      });
    }

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 12);
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100",
      });
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ [sort]: order === "asc" ? 1 : -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const productData = pickProductFields(
      normalizeMultipartProductData(req.body),
    );
    if (!productData || Object.keys(productData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid product fields",
      });
    }

    const uploadedImages = getUploadedImageUrls(req);
    if (uploadedImages.length > 0) {
      const existingImages = Array.isArray(productData.images)
        ? productData.images
        : [];
      productData.images = [...existingImages, ...uploadedImages];
    }

    const product = await Product.create(productData);
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProducts = async (req, res, next) => {
  try {
    if (
      !Array.isArray(req.body) ||
      req.body.length === 0 ||
      req.body.length > MAX_BULK_PRODUCTS
    ) {
      return res.status(400).json({
        success: false,
        message: `Provide an array containing between 1 and ${MAX_BULK_PRODUCTS} products`,
      });
    }

    const productsToCreate = [];
    const errors = [];

    for (const [index, productData] of req.body.entries()) {
      const cleanProduct = pickProductFields(productData);
      if (!cleanProduct || Object.keys(cleanProduct).length === 0) {
        errors.push({
          index,
          message: "Provide a product object with supported fields only",
        });
        continue;
      }

      const product = new Product(cleanProduct);
      try {
        await product.validate();
        productsToCreate.push(cleanProduct);
      } catch (error) {
        if (error.name !== "ValidationError") {
          throw error;
        }

        errors.push({
          index,
          message: "Product validation failed",
          fields: Object.fromEntries(
            Object.entries(error.errors).map(([field, fieldError]) => [
              field,
              fieldError.message,
            ]),
          ),
        });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "No products were created because the batch contains invalid products",
        errors,
      });
    }

    const products = await Product.insertMany(productsToCreate, {
      ordered: true,
    });

    res.status(201).json({
      success: true,
      message: "Products created successfully",
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const updates = pickProductFields(
      normalizeMultipartProductData(req.body),
    );
    if (!updates || Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid product fields",
      });
    }

    const uploadedImages = getUploadedImageUrls(req);
    if (uploadedImages.length > 0) {
      updates.images = uploadedImages;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
      strict: "throw",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  createProducts,
  updateProduct,
  deleteProduct,
};
