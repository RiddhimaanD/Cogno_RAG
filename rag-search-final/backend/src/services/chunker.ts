import { config } from "../config.js";
export interface TextChunk {
    index: number;
    content: string;
}
export function chunkText(text: string, options?: {
    chunkSize?: number;
    chunkOverlap?: number;
}): TextChunk[] {
    const chunkSize = options?.chunkSize ?? config.chunking.chunkSize;
    const chunkOverlap = options?.chunkOverlap ?? config.chunking.chunkOverlap;
    const clean = text.trim();
    if (!clean)
        return [];
    const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const chunks: TextChunk[] = [];
    let current = "";
    const pushCurrent = () => {
        const trimmed = current.trim();
        if (trimmed)
            chunks.push({ index: chunks.length, content: trimmed });
        current = "";
    };
    for (const paragraph of paragraphs) {
        if (paragraph.length > chunkSize) {
            if (current)
                pushCurrent();
            for (const piece of hardSplit(paragraph, chunkSize, chunkOverlap)) {
                chunks.push({ index: chunks.length, content: piece });
            }
            continue;
        }
        const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
        if (candidate.length <= chunkSize) {
            current = candidate;
        }
        else {
            pushCurrent();
            const overlapText = tail(candidate, chunkOverlap);
            current = overlapText ? `${overlapText}\n\n${paragraph}` : paragraph;
        }
    }
    pushCurrent();
    return chunks;
}
function hardSplit(text: string, size: number, overlap: number): string[] {
    const pieces: string[] = [];
    let start = 0;
    while (start < text.length) {
        const end = Math.min(start + size, text.length);
        pieces.push(text.slice(start, end).trim());
        if (end === text.length)
            break;
        start = end - overlap;
    }
    return pieces.filter(Boolean);
}
function tail(text: string, length: number): string {
    return text.length <= length ? text : text.slice(text.length - length);
}
