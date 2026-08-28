import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "../ui/Button";
interface SearchBarProps {
    onSubmit: (question: string) => void;
    loading: boolean;
}
export function SearchBar({ onSubmit, loading }: SearchBarProps) {
    const [question, setQuestion] = useState("");
    function submit(e?: FormEvent) {
        e?.preventDefault();
        if (!question.trim() || loading)
            return;
        onSubmit(question);
    }
    function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
        }
    }
    return (<form onSubmit={submit} className="search-bar">
      <textarea className="input search-bar-input" placeholder="Ask something about your documents…" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={onKeyDown}/>
      <Button type="submit" loading={loading} disabled={!question.trim()}>
        Ask
      </Button>
    </form>);
}
