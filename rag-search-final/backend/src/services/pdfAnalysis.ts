import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
export interface PdfStructure {
    pageCount: number;
    pagesWithImages: number[];
}
export async function analyzePdfStructure(buffer: Buffer): Promise<PdfStructure> {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
    const pdf = await loadingTask.promise;
    const pageCount = pdf.numPages;
    const pagesWithImages: number[] = [];
    try {
        for (let i = 1; i <= pageCount; i++) {
            const page = await pdf.getPage(i);
            const opList = await page.getOperatorList();
            const hasImage = opList.fnArray.some((op) => op === pdfjsLib.OPS.paintImageXObject ||
                op === pdfjsLib.OPS.paintInlineImageXObject);
            if (hasImage)
                pagesWithImages.push(i);
            page.cleanup();
        }
    }
    finally {
        await pdf.destroy();
    }
    return { pageCount, pagesWithImages };
}
