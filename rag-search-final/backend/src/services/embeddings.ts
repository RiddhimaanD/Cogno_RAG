import { config } from "../config.js";
import { AppError } from "../middleware/errorHandler.js";
interface OllamaEmbeddingResponse {
    embedding: number[];
}
export async function embedText(text: string): Promise<number[]> {
    const res = await fetch(`${config.ollama.baseUrl}/api/embeddings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: config.ollama.embeddingModel,
            prompt: text,
        }),
    });
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new AppError(`Ollama embeddings request failed (${res.status}): ${body}. Is 'ollama serve' running?`, 502);
    }
    const data = (await res.json()) as OllamaEmbeddingResponse;
    if (!Array.isArray(data.embedding)) {
        throw new AppError("Ollama returned an unexpected embeddings payload", 502);
    }
    if (data.embedding.length !== config.ollama.embeddingDim) {
        console.warn(`[embeddings] expected dim ${config.ollama.embeddingDim}, got ${data.embedding.length}. ` +
            `Update OLLAMA_EMBEDDING_DIM and the vector(...) column size in 001_init.sql if this is intentional.`);
    }
    return data.embedding;
}
export async function embedMany(texts: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    for (const text of texts) {
        embeddings.push(await embedText(text));
    }
    return embeddings;
}
