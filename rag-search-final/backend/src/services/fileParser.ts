import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { AppError } from "../middleware/errorHandler.js";
export type SupportedFileType = "pdf" | "docx" | "txt" | "md";
const EXTENSION_MAP: Record<string, SupportedFileType> = {
    pdf: "pdf",
    docx: "docx",
    txt: "txt",
    md: "md",
    markdown: "md",
};
export function detectFileType(fileName: string): SupportedFileType {
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    const type = EXTENSION_MAP[ext];
    if (!type) {
        throw new AppError(`Unsupported file type ".${ext}". Supported: pdf, docx, txt, md`, 400);
    }
    return type;
}
export async function parseFileToText(buffer: Buffer, fileType: SupportedFileType): Promise<string> {
    switch (fileType) {
        case "pdf": {
            const result = await pdfParse(buffer);
            return normalize(result.text);
        }
        case "docx": {
            const result = await mammoth.extractRawText({ buffer });
            return normalize(result.value);
        }
        case "txt":
        case "md": {
            return normalize(buffer.toString("utf-8"));
        }
        default:
            throw new AppError(`No parser implemented for type: ${fileType}`, 500);
    }
}
function normalize(text: string): string {
    return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
