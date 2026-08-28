import type { QueryHistoryRow } from "../../types";
interface QueryHistoryProps {
    history: QueryHistoryRow[];
    loading: boolean;
    onSelect: (entry: QueryHistoryRow) => void;
}
export function QueryHistory({ history, loading, onSelect }: QueryHistoryProps) {
    if (loading)
        return null;
    if (history.length === 0) {
        return <p className="muted">No past questions yet.</p>;
    }
    return (<div className="history-list">
      {history.map((entry) => (<button key={entry.id} type="button" className="history-item" onClick={() => onSelect(entry)}>
          <div className="history-question">{entry.question}</div>
          <div className="history-answer muted">{entry.answer}</div>
        </button>))}
    </div>);
}
