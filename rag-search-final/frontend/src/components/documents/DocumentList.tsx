import { useState } from "react";
import type { DocumentRow } from "../../types";
import { DocumentCard } from "./DocumentCard";
import { Spinner } from "../ui/Spinner";
interface DocumentListProps {
    documents: DocumentRow[];
    loading: boolean;
    onDelete: (id: string) => Promise<void>;
}
export function DocumentList({ documents, loading, onDelete }: DocumentListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);
    async function handleDelete(id: string) {
        setDeletingId(id);
        try {
            await onDelete(id);
        }
        finally {
            setDeletingId(null);
        }
    }
    if (loading) {
        return (<div className="empty-state">
        <Spinner size={22}/>
      </div>);
    }
    if (documents.length === 0) {
        return (<div className="empty-state">
        <p>No documents yet. Upload one to start building your index.</p>
      </div>);
    }
    return (<div className="doc-list">
      {documents.map((doc) => (<DocumentCard key={doc.id} document={doc} onDelete={handleDelete} deleting={deletingId === doc.id}/>))}
    </div>);
}
