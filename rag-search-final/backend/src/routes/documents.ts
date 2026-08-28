import { Router } from "express";
import multer from "multer";
import { authMiddleware, supabaseAdmin, type AuthedRequest } from "../middleware/authMiddleware.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { detectFileType, parseFileToText } from "../services/fileParser.js";
import { chunkText } from "../services/chunker.js";
import { embedMany } from "../services/embeddings.js";
import { analyzePdfStructure } from "../services/pdfAnalysis.js";
import { ocrPdfPages } from "../services/ocr.js";
import { captionPdfPages } from "../services/imageCaptioning.js";
import { config } from "../config.js";
export const documentsRouter = Router();
documentsRouter.use(authMiddleware);
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
});
const STORAGE_BUCKET = "documents";
documentsRouter.get("/", asyncHandler(async (req: AuthedRequest, res) => {
    const { data, error } = await supabaseAdmin
        .from("documents")
        .select("*")
        .eq("user_id", req.userId)
        .order("created_at", { ascending: false });
    if (error)
        throw new AppError(error.message, 500);
    res.json({ documents: data });
}));
documentsRouter.get("/:id", asyncHandler(async (req: AuthedRequest, res) => {
    const { data, error } = await supabaseAdmin
        .from("documents")
        .select("*")
        .eq("id", req.params.id)
        .eq("user_id", req.userId)
        .single();
    if (error)
        throw new AppError("Document not found", 404);
    res.json({ document: data });
}));
documentsRouter.post("/", upload.single("file"), asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.userId!;
    const file = req.file;
    if (!file)
        throw new AppError("No file uploaded (expected form field 'file')", 400);
    const fileType = detectFileType(file.originalname);
    const storagePath = `${userId}/${crypto.randomUUID()}-${file.originalname}`;
    const { error: storageError } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, file.buffer, { contentType: file.mimetype });
    if (storageError)
        throw new AppError(`Storage upload failed: ${storageError.message}`, 500);
    const { data: doc, error: insertError } = await supabaseAdmin
        .from("documents")
        .insert({
        user_id: userId,
        file_name: file.originalname,
        file_type: fileType,
        file_size: file.size,
        storage_path: storagePath,
        status: "uploaded",
    })
        .select()
        .single();
    if (insertError)
        throw new AppError(insertError.message, 500);
    res.status(201).json({ document: doc });
    processDocument(doc.id, userId, file.buffer, fileType).catch((err) => {
        console.error(`[documents] processing failed for ${doc.id}:`, err);
    });
}));
documentsRouter.delete("/:id", asyncHandler(async (req: AuthedRequest, res) => {
    const { data: doc, error: fetchError } = await supabaseAdmin
        .from("documents")
        .select("storage_path")
        .eq("id", req.params.id)
        .eq("user_id", req.userId)
        .single();
    if (fetchError)
        throw new AppError("Document not found", 404);
    await supabaseAdmin.storage.from(STORAGE_BUCKET).remove([doc.storage_path]);
    const { error: deleteError } = await supabaseAdmin
        .from("documents")
        .delete()
        .eq("id", req.params.id)
        .eq("user_id", req.userId);
    if (deleteError)
        throw new AppError(deleteError.message, 500);
    res.status(204).send();
}));
async function processDocument(documentId: string, userId: string, buffer: Buffer, fileType: ReturnType<typeof detectFileType>) {
    const setStatus = (status: string, extra: Record<string, unknown> = {}) => supabaseAdmin.from("documents").update({ status, updated_at: new Date().toISOString(), ...extra }).eq("id", documentId);
    try {
        await setStatus("parsing");
        let text = await parseFileToText(buffer, fileType);
        let hasImages = false;
        let ocrUsed = false;
        let extractionWarning: string | null = null;
        let captions: {
            page: number;
            caption: string;
        }[] = [];
        if (fileType === "pdf") {
            const structure = await analyzePdfStructure(buffer);
            hasImages = structure.pagesWithImages.length > 0;
            const charsPerPage = structure.pageCount > 0 ? text.length / structure.pageCount : text.length;
            if (config.ocr.enabled && charsPerPage < config.ocr.minCharsPerPage) {
                try {
                    const ocrText = await ocrPdfPages(buffer, structure.pageCount);
                    if (ocrText.trim().length > text.trim().length) {
                        text = ocrText;
                        ocrUsed = true;
                    }
                }
                catch (ocrErr) {
                    console.error(`[documents] OCR fallback failed for ${documentId}:`, ocrErr);
                    extractionWarning = "Text layer looked sparse and OCR fallback failed; using whatever text was found.";
                }
            }
            if (hasImages) {
                try {
                    captions = await captionPdfPages(buffer, structure.pagesWithImages);
                }
                catch (captionErr) {
                    console.error(`[documents] image captioning failed for ${documentId}:`, captionErr);
                    extractionWarning = extractionWarning
                        ? `${extractionWarning} Image captioning also failed — is the vision model pulled?`
                        : "Image captioning failed — is the vision model pulled? (ollama pull llava)";
                }
            }
            if (!text.trim() && captions.length === 0) {
                extractionWarning =
                    extractionWarning ?? "No extractable text or describable images found — this PDF may be a low-quality scan.";
            }
        }
        await setStatus("chunking", {
            has_images: hasImages,
            ocr_used: ocrUsed,
            extraction_warning: extractionWarning,
        });
        const textChunks = chunkText(text).map((c) => ({ ...c, type: "text" as const }));
        const captionChunks = captions.map((c, i) => ({
            index: textChunks.length + i,
            content: `[Image on page ${c.page}]: ${c.caption}`,
            type: "image_caption" as const,
        }));
        const chunks = [...textChunks, ...captionChunks];
        if (chunks.length === 0) {
            await setStatus("failed", {
                error_message: extractionWarning ?? "No extractable text found in document",
            });
            return;
        }
        await setStatus("embedding");
        const embeddings = await embedMany(chunks.map((c) => c.content));
        const rows = chunks.map((chunk, i) => ({
            document_id: documentId,
            user_id: userId,
            chunk_index: chunk.index,
            content: chunk.content,
            chunk_type: chunk.type,
            embedding: embeddings[i],
        }));
        const { error: chunkInsertError } = await supabaseAdmin.from("document_chunks").insert(rows);
        if (chunkInsertError)
            throw new Error(chunkInsertError.message);
        await setStatus("ready", { chunk_count: chunks.length });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : "Unknown processing error";
        await setStatus("failed", { error_message: message });
    }
}
