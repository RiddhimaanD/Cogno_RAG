import { Router } from "express";
import { z } from "zod";
import { authMiddleware, supabaseAdmin, type AuthedRequest } from "../middleware/authMiddleware.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { embedText } from "../services/embeddings.js";
import { searchSimilarChunks } from "../services/vectorSearch.js";
import { generateAnswer } from "../services/llm.js";
export const queryRouter = Router();
queryRouter.use(authMiddleware);
const querySchema = z.object({
    question: z.string().min(1, "Question cannot be empty").max(2000),
    matchCount: z.number().int().min(1).max(20).optional(),
});
queryRouter.post("/", asyncHandler(async (req: AuthedRequest, res) => {
    const parsed = querySchema.safeParse(req.body);
    if (!parsed.success) {
        throw new AppError(parsed.error.errors[0]?.message ?? "Invalid request", 400);
    }
    const { question, matchCount = 6 } = parsed.data;
    const userId = req.userId!;
    const questionEmbedding = await embedText(question);
    const matches = await searchSimilarChunks(questionEmbedding, userId, matchCount);
    const answer = await generateAnswer(question, matches);
    await supabaseAdmin.from("query_history").insert({
        user_id: userId,
        question,
        answer,
        source_chunk_ids: matches.map((m) => m.id),
    });
    res.json({
        answer,
        sources: matches.map((m) => ({
            chunkId: m.id,
            documentId: m.documentId,
            content: m.content,
            similarity: m.similarity,
        })),
    });
}));
queryRouter.get("/history", asyncHandler(async (req: AuthedRequest, res) => {
    const { data, error } = await supabaseAdmin
        .from("query_history")
        .select("*")
        .eq("user_id", req.userId)
        .order("created_at", { ascending: false })
        .limit(50);
    if (error)
        throw new AppError(error.message, 500);
    res.json({ history: data });
}));
