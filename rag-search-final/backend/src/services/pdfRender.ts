import { createRequire } from "node:module";
import path from "node:path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";
const require = createRequire(import.meta.url);
const pdfjsDistDir = path.dirname(require.resolve("pdfjs-dist/package.json"));
const standardFontDataUrl = `file://${path.join(pdfjsDistDir, "standard_fonts")}/`;
export async function renderPdfPageToPng(buffer: Buffer, pageNumber: number, scale = 2): Promise<Buffer> {
    const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl,
    });
    const pdf = await loadingTask.promise;
    try {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = createCanvas(viewport.width, viewport.height);
        const context = canvas.getContext("2d");
        await page.render({
            canvasContext: context as any,
            viewport,
        }).promise;
        page.cleanup();
        return canvas.toBuffer("image/png");
    }
    finally {
        await pdf.destroy();
    }
}
