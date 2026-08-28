import { Router } from "express";
import { authMiddleware, type AuthedRequest } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/errorHandler.js";
export const authRouter = Router();
authRouter.get("/me", authMiddleware, asyncHandler(async (req: AuthedRequest, res) => {
    res.json({ userId: req.userId, email: req.userEmail });
}));
