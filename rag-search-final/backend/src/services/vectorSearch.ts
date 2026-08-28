import { supabaseAdmin } from "../middleware/authMiddleware.js";
import { AppError } from "../middleware/errorHandler.js";
export interface MatchedChunk {
    id: string;
    documentId: string;
    content: string;
    similarity: number;
}
export async function searchSimilarChunks(queryEmbedding: number[], userId: string, matchCount = 6): Promise<MatchedChunk[]> {
    const { data, error } = await supabaseAdmin.rpc("match_chunks", {
        query_embedding: queryEmbedding,
        match_user_id: userId,
        match_count: matchCount,
    });
    if (error) {
        throw new AppError(`Vector search failed: ${error.message}`, 500);
    }
    return (data ?? []).map((row: any) => ({
        id: row.id,
        documentId: row.document_id,
        content: row.content,
        similarity: row.similarity,
    }));
}
