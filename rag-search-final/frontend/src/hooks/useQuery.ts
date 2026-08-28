import { useCallback, useEffect, useState } from "react";
import { fetchQueryHistory, postQuery } from "../lib/api";
import type { QueryHistoryRow, QueryResponse } from "../types";
export function useQuery() {
    const [asking, setAsking] = useState(false);
    const [result, setResult] = useState<QueryResponse | null>(null);
    const [lastQuestion, setLastQuestion] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<QueryHistoryRow[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const loadHistory = useCallback(async () => {
        try {
            const { history: rows } = await fetchQueryHistory();
            setHistory(rows);
        }
        catch {
        }
        finally {
            setHistoryLoading(false);
        }
    }, []);
    useEffect(() => {
        loadHistory();
    }, [loadHistory]);
    const ask = useCallback(async (question: string) => {
        const trimmed = question.trim();
        if (!trimmed)
            return;
        setAsking(true);
        setError(null);
        setLastQuestion(trimmed);
        try {
            const response = await postQuery(trimmed);
            setResult(response);
            loadHistory();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to get an answer");
            setResult(null);
        }
        finally {
            setAsking(false);
        }
    }, [loadHistory]);
    return { asking, result, lastQuestion, error, ask, history, historyLoading };
}
