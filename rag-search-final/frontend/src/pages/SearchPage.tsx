import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useQuery } from "../hooks/useQuery";
import { SearchBar } from "../components/query/SearchBar";
import { AnswerPanel } from "../components/query/AnswerPanel";
import { QueryHistory } from "../components/query/QueryHistory";
import type { QueryHistoryRow, QuerySource } from "../types";
interface Viewed {
    question: string;
    answer: string;
    sources: QuerySource[];
}
export function SearchPage() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const { asking, result, lastQuestion, error, ask, history, historyLoading } = useQuery();
    const [viewed, setViewed] = useState<Viewed | null>(null);
    async function handleAsk(question: string) {
        setViewed(null);
        await ask(question);
    }
    function handleHistorySelect(entry: QueryHistoryRow) {
        setViewed({ question: entry.question, answer: entry.answer, sources: [] });
    }
    async function handleSignOut() {
        await signOut();
        navigate("/login");
    }
    const displayed: Viewed | null = viewed ??
        (result && lastQuestion
            ? { question: lastQuestion, answer: result.answer, sources: result.sources }
            : null);
    return (<div className="page">
      <header className="page-header">
        <Link to="/search" className="brand">
          <span className="brand-mark"/>
          Cogno
        </Link>
        <nav className="nav-links">
          <Link to="/search" className="nav-link nav-link-active">
            Search
          </Link>
          <Link to="/dashboard" className="nav-link">
            Documents
          </Link>
          <span className="muted nav-user">{user?.email}</span>
          <button type="button" className="btn btn-ghost" onClick={handleSignOut}>
            Sign out
          </button>
        </nav>
      </header>
      <div className="container search-layout">
        <div className="search-main">
          <div className="eyebrow page-eyebrow">Ask Cogno</div>
          <h1 className="page-title">Search your documents</h1>
          <SearchBar onSubmit={handleAsk} loading={asking}/>
          <AnswerPanel question={displayed?.question ?? null} answer={displayed?.answer ?? null} sources={displayed?.sources ?? []} loading={asking} error={error}/>
        </div>
        <aside className="search-sidebar">
          <div className="eyebrow citations-eyebrow">History</div>
          <QueryHistory history={history} loading={historyLoading} onSelect={handleHistorySelect}/>
        </aside>
      </div>
    </div>);
}
