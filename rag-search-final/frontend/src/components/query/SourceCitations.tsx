import type { QuerySource } from "../../types";
interface SourceCitationsProps {
    sources: QuerySource[];
}
export function SourceCitations({ sources }: SourceCitationsProps) {
    if (sources.length === 0)
        return null;
    return (<div className="citations">
      <div className="eyebrow citations-eyebrow">Sources</div>
      <div className="citations-list">
        {sources.map((source, i) => (<div key={source.chunkId} className="card card-indexed citation">
            <div className="citation-header">
              <span className="badge">[{i + 1}]</span>
              <span className="muted mono citation-score">
                {(source.similarity * 100).toFixed(0)}% match
              </span>
            </div>
            <p className="citation-content mono">{source.content}</p>
          </div>))}
      </div>
    </div>);
}
