import { createWorker } from "tesseract.js";
import { renderPdfPageToPng } from "./pdfRender.js";
export async function ocrPdfPages(buffer: Buffer, pageCount: number): Promise<string> {
    const worker = await createWorker("eng");
    const pageTexts: string[] = [];
    try {
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
            const png = await renderPdfPageToPng(buffer, pageNumber, 2);
            const { data: { text }, } = await worker.recognize(png);
            const trimmed = text.trim();
            if (trimmed)
                pageTexts.push(trimmed);
        }
    }
    finally {
        await worker.terminate();
    }
    return pageTexts.join("\n\n");
}
