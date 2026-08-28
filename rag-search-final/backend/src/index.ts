import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { authRouter } from "./routes/auth.js";
import { documentsRouter } from "./routes/documents.js";
import { queryRouter } from "./routes/query.js";
import { errorHandler } from "./middleware/errorHandler.js";
const app = express();
app.use(cors({ origin: config.frontendOrigin, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/auth", authRouter);
app.use("/documents", documentsRouter);
app.use("/query", queryRouter);
app.use(errorHandler);
app.listen(config.port, () => {
    console.log(`Cogno backend listening on http://localhost:${config.port}`);
});
