import type { DocumentRow } from "./database";
export type { DocumentRow, QueryHistoryRow, DocumentStatus, SupportedFileType, } from "./database";
export interface QuerySource {
    chunkId: string;
    documentId: string;
    content: string;
    similarity: number;
}
export interface QueryResponse {
    answer: string;
    sources: QuerySource[];
}
export interface ListDocumentsResponse {
    documents: DocumentRow[];
}
export interface GetDocumentResponse {
    document: DocumentRow;
}
export interface UploadDocumentResponse {
    document: DocumentRow;
}
export interface QueryHistoryResponse {
    history: import("./database").QueryHistoryRow[];
}
export interface ApiErrorBody {
    error: string;
}
export interface AppUser {
    id: string;
    email: string | null;
}
export type ToastVariant = "success" | "error" | "info";
export interface ToastMessage {
    id: string;
    variant: ToastVariant;
    message: string;
}
