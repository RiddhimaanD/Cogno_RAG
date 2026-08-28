import { config } from "../config.js";
import { renderPdfPageToPng } from "./pdfRender.js";
export interface PageCaption {
    page: number;
    caption: string;
}
const CAPTION_PROMPT = "Describe any images, figures, charts, or diagrams visible on this page " +
    "in 2-3 sentences. Focus only on visual content, not the surrounding body " +
    "text. If there is nothing visually notable, reply exactly: " +
    "'No significant visual content.'";
interface OllamaGenerateResponse {
    response: string;
}
export async function captionPdfPages(buffer: Buffer, pageNumbers: number[]): Promise<PageCaption[]> {
    const results: PageCaption[] = [];
    for (const pageNumber of pageNumbers) {
        const png = await renderPdfPageToPng(buffer, pageNumber, 1.5);
        const base64 = png.toString("base64");
        const res = await fetch(`${config.ollama.baseUrl}/api/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: config.ollama.visionModel,
                prompt: CAPTION_PROMPT,
                images: [base64],
                stream: false,
            }),
        });
        if (!res.ok) {
            const body = await res.text().catch(() => "");
            throw new Error(`Ollama vision request failed (${res.status}): ${body}. ` +
                `Is '${config.ollama.visionModel}' pulled? (ollama pull ${config.ollama.visionModel})`);
        }
        const data = (await res.json()) as OllamaGenerateResponse;
        const caption = data.response.trim();
        if (caption && !/^no significant visual content\.?$/i.test(caption)) {
            results.push({ page: pageNumber, caption });
        }
    }
    return results;
}
