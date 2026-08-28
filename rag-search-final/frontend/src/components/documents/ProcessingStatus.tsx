import type { DocumentStatus } from "../../types";
const LABELS: Record<DocumentStatus, string> = {
    uploaded: "Queued",
    parsing: "Parsing",
    chunking: "Chunking",
    embedding: "Embedding",
    ready: "Ready",
    failed: "Failed",
};
const TONE: Record<DocumentStatus, "amber" | "green" | "red"> = {
    uploaded: "amber",
    parsing: "amber",
    chunking: "amber",
    embedding: "amber",
    ready: "green",
    failed: "red",
};
interface ProcessingStatusProps {
    status: DocumentStatus;
    errorMessage?: string | null;
}
export function ProcessingStatus({ status, errorMessage }: ProcessingStatusProps) {
    const tone = TONE[status];
    const isActive = tone === "amber";
    return (<span className={`badge badge-${tone}`} title={status === "failed" && errorMessage ? errorMessage : undefined}>
      <span className={`badge-dot ${isActive ? "badge-dot-pulse" : ""}`}/>
      {LABELS[status]}
    </span>);
}
