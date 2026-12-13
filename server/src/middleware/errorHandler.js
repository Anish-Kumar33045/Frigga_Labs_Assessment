const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource ID" });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "Duplicate value" });
  }

  const statusCode = error.statusCode || 500;
  return res.status(statusCode).json({
    message: statusCode === 500 ? "Server error" : error.message,
  });
};

module.exports = errorHandler;
