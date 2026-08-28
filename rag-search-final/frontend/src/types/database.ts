export type DocumentStatus = "uploaded" | "parsing" | "chunking" | "embedding" | "ready" | "failed";
export type SupportedFileType = "pdf" | "docx" | "txt" | "md";
export interface DocumentRow {
    id: string;
    user_id: string;
    file_name: string;
    file_type: SupportedFileType | string;
    file_size: number;
    storage_path: string;
    status: DocumentStatus;
    error_message: string | null;
    chunk_count: number;
    created_at: string;
    updated_at: string;
    has_images: boolean;
    ocr_used: boolean;
    extraction_warning: string | null;
}
export interface QueryHistoryRow {
    id: string;
    user_id: string;
    question: string;
    answer: string;
    source_chunk_ids: string[];
    created_at: string;
}
