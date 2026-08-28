import type { DocumentRow } from "../../types";
import { ProcessingStatus } from "./ProcessingStatus";
import { Button } from "../ui/Button";
interface DocumentCardProps {
    document: DocumentRow;
    onDelete: (id: string) => void;
    deleting?: boolean;
}
function formatSize(bytes: number): string {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}
export function DocumentCard({ document, onDelete, deleting }: DocumentCardProps) {
    return (<div className="card card-indexed doc-card">
      <div className="doc-card-main">
        <div className="doc-card-name">{document.file_name}</div>
        <div className="doc-card-meta muted mono">
          {document.file_type.toUpperCase()} · {formatSize(document.file_size)} ·{" "}
          {formatDate(document.created_at)}
          {document.status === "ready" && ` · ${document.chunk_count} chunks`}
        </div>
      </div>
      <div className="doc-card-actions">
        {document.ocr_used && (<span className="badge" title="Text layer was sparse; OCR was used to extract it">
            OCR
          </span>)}
        {document.has_images && (<span className="badge" title="Contains images/figures; captions were added as searchable chunks">
            Images
          </span>)}
        {document.extraction_warning && (<span className="badge badge-amber" title={document.extraction_warning}>
            ⚠ Warning
          </span>)}
        <ProcessingStatus status={document.status} errorMessage={document.error_message}/>
        <Button type="button" variant="danger" onClick={() => onDelete(document.id)} loading={deleting} aria-label={`Delete ${document.file_name}`}>
          Delete
        </Button>
      </div>
    </div>);
}
