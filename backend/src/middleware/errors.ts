import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof Error && error.name === "ValidationError") {
    res.status(400).json({ success: false, message: error.message });
    return;
  }
  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ success: false, message: error.message });
    return;
  }
  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({ success: false, message: "Invalid resource identifier" });
    return;
  }
  if (error && typeof error === "object" && "code" in error && error.code === 11000) {
    res.status(409).json({ success: false, message: "An account with that email already exists" });
    return;
  }
  console.error(error);
  res.status(500).json({ success: false, message: "An unexpected server error occurred" });
};
