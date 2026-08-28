import { supabase } from "./supabaseClient";
import type { ApiErrorBody, GetDocumentResponse, ListDocumentsResponse, QueryHistoryResponse, QueryResponse, UploadDocumentResponse, } from "../types";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";
export class ApiRequestError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiRequestError";
        this.status = status;
    }
}
async function authHeaders(): Promise<Record<string, string>> {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
}
async function handleResponse<T>(res: Response): Promise<T> {
    if (res.status === 204)
        return undefined as T;
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        const message = (body as ApiErrorBody).error ?? `Request failed with status ${res.status}`;
        throw new ApiRequestError(message, res.status);
    }
    return body as T;
}
export async function fetchMe(): Promise<{
    userId: string;
    email: string | null;
}> {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: await authHeaders() });
    return handleResponse(res);
}
export async function listDocuments(): Promise<ListDocumentsResponse> {
    const res = await fetch(`${API_BASE_URL}/documents`, { headers: await authHeaders() });
    return handleResponse(res);
}
export async function getDocument(id: string): Promise<GetDocumentResponse> {
    const res = await fetch(`${API_BASE_URL}/documents/${id}`, { headers: await authHeaders() });
    return handleResponse(res);
}
export async function uploadDocument(file: File): Promise<UploadDocumentResponse> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/documents`, {
        method: "POST",
        headers: await authHeaders(),
        body: formData,
    });
    return handleResponse(res);
}
export async function deleteDocument(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/documents/${id}`, {
        method: "DELETE",
        headers: await authHeaders(),
    });
    return handleResponse(res);
}
export async function postQuery(question: string, matchCount?: number): Promise<QueryResponse> {
    const res = await fetch(`${API_BASE_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ question, matchCount }),
    });
    return handleResponse(res);
}
export async function fetchQueryHistory(): Promise<QueryHistoryResponse> {
    const res = await fetch(`${API_BASE_URL}/query/history`, { headers: await authHeaders() });
    return handleResponse(res);
}
