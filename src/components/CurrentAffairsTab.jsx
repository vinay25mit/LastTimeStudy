import { Newspaper, RefreshCw } from "lucide-react";

export function CurrentAffairsTab({ currentAffairs, currentAffairsLoading, currentAffairsSource, loadCurrentAffairs }) {
  return (
    <section className="feed-panel tab-panel">
      <div className="section-title">
        <Newspaper size={19} />
        <div>
          <h2>Latest current affairs</h2>
          <p>{currentAffairsSource ? `Source: ${currentAffairsSource}` : "Official PIB updates"}</p>
        </div>
      </div>
      <button className="refresh-button" onClick={loadCurrentAffairs} disabled={currentAffairsLoading}>
        <RefreshCw size={17} />
        {currentAffairsLoading ? "Loading latest..." : "Refresh latest"}
      </button>
      <div className="feed-list wide">
        {currentAffairs.length ? currentAffairs.map((item) => (
          <a href={item.link} target="_blank" rel="noreferrer" key={item.link || item.title}>
            <span>{new Date(item.published || Date.now()).toLocaleDateString()} - {item.source || "PIB"}</span>
            <strong>{item.title}</strong>
            {item.summary && <small>{item.summary}</small>}
          </a>
        )) : <p className="muted">No current affairs loaded yet. Use refresh to fetch the latest PIB releases.</p>}
      </div>
    </section>
  );
}
