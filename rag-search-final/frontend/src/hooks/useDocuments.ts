import { useCallback, useEffect, useRef, useState } from "react";
import { deleteDocument, listDocuments, uploadDocument } from "../lib/api";
import type { DocumentRow } from "../types";
const POLL_INTERVAL_MS = 2500;
const IN_FLIGHT_STATUSES = new Set(["uploaded", "parsing", "chunking", "embedding"]);
export function useDocuments() {
    const [documents, setDocuments] = useState<DocumentRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const refresh = useCallback(async () => {
        try {
            const { documents: docs } = await listDocuments();
            setDocuments(docs);
            setError(null);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load documents");
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        refresh();
    }, [refresh]);
    useEffect(() => {
        const hasInFlight = documents.some((d) => IN_FLIGHT_STATUSES.has(d.status));
        if (hasInFlight && !pollRef.current) {
            pollRef.current = setInterval(refresh, POLL_INTERVAL_MS);
        }
        if (!hasInFlight && pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
        }
    }, [documents, refresh]);
    useEffect(() => {
        return () => {
            if (pollRef.current)
                clearInterval(pollRef.current);
        };
    }, []);
    const upload = useCallback(async (file: File) => {
        setUploading(true);
        setError(null);
        try {
            const { document } = await uploadDocument(file);
            setDocuments((prev) => [document, ...prev]);
            return document;
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Upload failed";
            setError(message);
            throw err;
        }
        finally {
            setUploading(false);
        }
    }, []);
    const remove = useCallback(async (id: string) => {
        const previous = documents;
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        try {
            await deleteDocument(id);
        }
        catch (err) {
            setDocuments(previous);
            throw err;
        }
    }, [documents]);
    return { documents, loading, error, uploading, upload, remove, refresh };
}
