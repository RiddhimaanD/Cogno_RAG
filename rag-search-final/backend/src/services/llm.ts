import { config } from "../config.js";
import { AppError } from "../middleware/errorHandler.js";
import type { MatchedChunk } from "./vectorSearch.js";
interface OllamaGenerateResponse {
    response: string;
}
const SYSTEM_INSTRUCTIONS = `You are Cogno, a precise assistant that answers questions using ONLY the
provided context excerpts from the user's own documents. Rules:
- If the answer isn't in the context, say you don't have enough information — never guess.
- Be concise and direct.
- When you use a fact from a specific excerpt, reference it by its [n] marker.`;
function buildPrompt(question: string, chunks: MatchedChunk[]): string {
    const context = chunks
        .map((c, i) => `[${i + 1}] (source: ${c.documentId})\n${c.content}`)
        .join("\n\n---\n\n");
    return `${SYSTEM_INSTRUCTIONS}

Context excerpts:
${context || "(no relevant excerpts found)"}

Question: ${question}

Answer:`;
}
export async function generateAnswer(question: string, chunks: MatchedChunk[]): Promise<string> {
    const res = await fetch(`${config.ollama.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: config.ollama.llmModel,
            prompt: buildPrompt(question, chunks),
            stream: false,
        }),
    });
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new AppError(`Ollama generate request failed (${res.status}): ${body}. Is 'ollama serve' running?`, 502);
    }
    const data = (await res.json()) as OllamaGenerateResponse;
    return data.response.trim();
}
