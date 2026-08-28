import "dotenv/config";
function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}. Did you copy .env.example to .env?`);
    }
    return value;
}
export const config = {
    port: Number(process.env.PORT ?? 4000),
    frontendOrigin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
    supabase: {
        url: required("SUPABASE_URL"),
        anonKey: required("SUPABASE_ANON_KEY"),
        serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
    },
    ollama: {
        baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
        llmModel: process.env.OLLAMA_LLM_MODEL ?? "llama3.1",
        embeddingModel: process.env.OLLAMA_EMBEDDING_MODEL ?? "nomic-embed-text",
        embeddingDim: Number(process.env.OLLAMA_EMBEDDING_DIM ?? 768),
        visionModel: process.env.OLLAMA_VISION_MODEL ?? "llava",
    },
    chunking: {
        chunkSize: Number(process.env.CHUNK_SIZE ?? 1000),
        chunkOverlap: Number(process.env.CHUNK_OVERLAP ?? 150),
    },
    ocr: {
        enabled: (process.env.OCR_ENABLED ?? "true").toLowerCase() === "true",
        minCharsPerPage: Number(process.env.MIN_CHARS_PER_PAGE ?? 20),
    },
};
