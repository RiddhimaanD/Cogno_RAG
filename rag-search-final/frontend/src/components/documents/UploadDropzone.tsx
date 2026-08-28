import { useCallback, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];
interface UploadDropzoneProps {
    onUpload: (file: File) => Promise<unknown>;
    uploading: boolean;
}
function isAccepted(fileName: string): boolean {
    const lower = fileName.toLowerCase();
    return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}
export function UploadDropzone({ onUpload, uploading }: UploadDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragActive, setDragActive] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);
    const handleFile = useCallback(async (file: File) => {
        setLocalError(null);
        if (!isAccepted(file.name)) {
            setLocalError(`Unsupported file type. Accepted: ${ACCEPTED_EXTENSIONS.join(", ")}`);
            return;
        }
        try {
            await onUpload(file);
        }
        catch {
        }
    }, [onUpload]);
    function onDrop(e: DragEvent<HTMLDivElement>) {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file)
            handleFile(file);
    }
    function onInputChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file)
            handleFile(file);
        e.target.value = "";
    }
    return (<div>
      <div className={`dropzone ${dragActive ? "dropzone-active" : ""}`} onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
        }} onDragLeave={() => setDragActive(false)} onDrop={onDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ")
                inputRef.current?.click();
        }}>
        {uploading ? (<>
            <Spinner size={24}/>
            <p className="muted">Uploading…</p>
          </>) : (<>
            <p>Drag a file here, or click to browse</p>
            <p className="muted eyebrow">PDF · DOCX · TXT · MD — up to 25MB</p>
            <Button type="button" variant="secondary" onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
            }}>
              Choose file
            </Button>
          </>)}
        <input ref={inputRef} type="file" accept={ACCEPTED_EXTENSIONS.join(",")} onChange={onInputChange} className="dropzone-input"/>
      </div>
      {localError && <div className="form-error dropzone-error">{localError}</div>}
    </div>);
}
