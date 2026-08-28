import type { QuerySource } from "../../types";
import { Spinner } from "../ui/Spinner";
import { SourceCitations } from "./SourceCitations";
interface AnswerPanelProps {
    question: string | null;
    answer: string | null;
    sources: QuerySource[];
    loading: boolean;
    error: string | null;
}
export function AnswerPanel({ question, answer, sources, loading, error }: AnswerPanelProps) {
    if (!question && !loading)
        return null;
    return (<div className="answer-panel">
      {question && <p className="answer-question muted">{question}</p>}

      {loading && (<div className="card empty-state">
          <Spinner size={22}/>
          <p className="muted answer-loading-label">Retrieving and generating an answer…</p>
        </div>)}

      {!loading && error && <div className="form-error">{error}</div>}

      {!loading && !error && answer && (<>
          <div className="card answer-content">
            <p className="answer-text">{answer}</p>
          </div>
          <SourceCitations sources={sources}/>
        </>)}
    </div>);
}
