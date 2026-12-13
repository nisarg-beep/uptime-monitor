const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  // Mongoose CastError (bad ObjectId) -> 400
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource id";
  }

  // Mongoose ValidationError -> 400
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  res.status(statusCode).json({ message });
};

export default errorHandler;