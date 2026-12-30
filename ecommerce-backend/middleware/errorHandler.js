const errorHandler = (error, _req, res, _next) => {
  if (error.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Each image must be 5 MB or smaller"
          : error.code === "LIMIT_FILE_COUNT"
            ? "Upload no more than 10 images"
            : error.message,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid value provided",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with the supplied unique value already exists",
    });
  }

  const statusCode = error.statusCode || error.status || 500;
  if (statusCode >= 500) {
    const message = String(error.message || "Internal server error")
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[redacted MongoDB URI]")
      .replace(/:\/\/[^/\s"'<>]+@/g, "://[redacted]@");
    console.error("API request failed:", {
      name: error.name || "Error",
      code: error.code,
      message,
    });
  }
  const message =
    process.env.NODE_ENV === "production" && statusCode === 500
      ? "Internal server error"
      : error.message || "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

const notFound = (req, res, _next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

module.exports = { errorHandler, notFound };
