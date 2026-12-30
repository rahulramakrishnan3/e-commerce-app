const multer = require("multer");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const parseProductImages = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
      callback(null, true);
      return;
    }

    const error = new Error("Only image files are allowed");
    error.statusCode = 400;
    callback(error);
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
}).array("images", 10);

const uploadToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "knit-and-thread/products",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }
          if (!result?.secure_url || !result.public_id) {
            reject(new Error("Cloudinary returned an invalid upload result"));
            return;
          }
          resolve({
            secureUrl: result.secure_url,
            publicId: result.public_id,
          });
        },
      )
      .end(file.buffer);
  });

const hasCloudinaryCredentials = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );

const uploadProductImages = (req, res, next) => {
  parseProductImages(req, res, async (parseError) => {
    if (parseError) {
      if (parseError instanceof multer.MulterError) {
        parseError.statusCode = 400;
      }
      next(parseError);
      return;
    }

    if (!req.files?.length) {
      next();
      return;
    }

    if (!hasCloudinaryCredentials()) {
      const error = new Error(
        "Image uploads are not configured. Set the Cloudinary environment variables.",
      );
      error.statusCode = 503;
      next(error);
      return;
    }

    const uploadedPublicIds = [];
    try {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file);
        file.path = result.secureUrl;
        file.filename = result.publicId;
        uploadedPublicIds.push(result.publicId);
      }
      next();
    } catch (error) {
      const cleanupResults = await Promise.allSettled(
        uploadedPublicIds.map((publicId) =>
          cloudinary.uploader.destroy(publicId, { resource_type: "image" }),
        ),
      );
      for (const result of cleanupResults) {
        if (result.status === "rejected") {
          console.error("Cloudinary cleanup failed:", result.reason);
        }
      }
      next(error);
    }
  });
};

module.exports = { uploadProductImages };
