import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDocuments } from "../hooks/useDocuments";
import { useToast } from "../components/ui/Toast";
import { UploadDropzone } from "../components/documents/UploadDropzone";
import { DocumentList } from "../components/documents/DocumentList";
export function DashboardPage() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const { documents, loading, uploading, upload, remove, error } = useDocuments();
    const { push } = useToast();
    const previousReadyCount = useRef<number | null>(null);
    useEffect(() => {
        const readyCount = documents.filter((d) => d.status === "ready").length;
        if (previousReadyCount.current !== null && readyCount > previousReadyCount.current) {
            push("A document finished processing and is ready to search.", "success");
        }
        previousReadyCount.current = readyCount;
    }, [documents, push]);
    useEffect(() => {
        if (error)
            push(error, "error");
    }, [error, push]);
    async function handleUpload(file: File) {
        await upload(file);
        push(`Uploaded "${file.name}" — processing started.`, "info");
    }
    async function handleDelete(id: string) {
        await remove(id);
        push("Document deleted.", "info");
    }
    async function handleSignOut() {
        await signOut();
        navigate("/login");
    }
    return (<div className="page">
      <header className="page-header">
        <Link to="/search" className="brand">
          <span className="brand-mark"/>
          Cogno
        </Link>
        <nav className="nav-links">
          <Link to="/search" className="nav-link">
            Search
          </Link>
          <Link to="/dashboard" className="nav-link nav-link-active">
            Documents
          </Link>
          <span className="muted nav-user">{user?.email}</span>
          <button type="button" className="btn btn-ghost" onClick={handleSignOut}>
            Sign out
          </button>
        </nav>
      </header>
      <div className="container">
        <div className="eyebrow page-eyebrow">Document library</div>
        <h1 className="page-title">Your documents</h1>

        <div className="card upload-card">
          <UploadDropzone onUpload={handleUpload} uploading={uploading}/>
        </div>

        <DocumentList documents={documents} loading={loading} onDelete={handleDelete}/>
      </div>
    </div>);
}
