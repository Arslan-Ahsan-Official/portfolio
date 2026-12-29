export default function DashboardSection({
  websites,
  filteredCount,
  totalCategories,
  totalTechnologies,
  categoryStats,
  maxCategoryCount,
  onViewProjects,
}) {
  return (
    <section id="dashboard" className="dashboard-section">
      <div className="welcome-panel">
        <div className="welcome-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR CREATIVE WORKSPACE</span>
          <h2>Design. Develop.<br /><span>Showcase Digital Experiences.</span></h2>
          <p>Add, update, and manage portfolio websites with ease using a custom API-powered project management system.</p>
          <button className="welcome-btn" onClick={onViewProjects}>
            Explore projects <span>↗</span>
          </button>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-window">
            <div className="art-window-top"><i /><i /><i /><span>portfolio / projects</span></div>
            <div className="art-code"><b>&lt;section</b> <em>class</em>=<strong>"work"</strong><b>&gt;</b></div>
            <div className="art-line line-long" />
            <div className="art-line line-mid" />
            <div className="art-code"><b>&lt;project</b> <em>status</em>=<strong>"live"</strong> <b>/&gt;</b></div>
            <div className="art-line line-short" />
            <div className="art-chip">✦ Creative development</div>
          </div>
          <div className="floating-square square-one">✧</div>
          <div className="floating-square square-two">⌘</div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="TOTAL PROJECTS" value={websites.length} icon="▤" color="violet" note="Projects in your portfolio" />
        <StatCard label="CATEGORIES" value={totalCategories} icon="⌘" color="cyan" note="Project specialities" />
        <StatCard label="TECHNOLOGIES" value={totalTechnologies} icon="⌘" color="blue" note="Tools and technologies" />
        <StatCard label="FILTERED VIEW" value={filteredCount} icon="◉" color="green" note="Matching current filters" />
      </div>

      <div className="analytics-grid">
        <article className="panel category-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">PORTFOLIO BREAKDOWN</span><h3>Projects by category</h3></div>
            <span className="panel-symbol">▥</span>
          </div>

          {categoryStats.length ? (
            <div className="category-chart">
              {categoryStats.slice(0, 6).map((item, index) => (
                <div className="chart-row" key={item.name}>
                  <div className="chart-label">
                    <span>{item.name}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="chart-track">
                    <span
                      className={`chart-fill fill-${index % 4}`}
                      style={{ width: `${(item.count / maxCategoryCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="chart-empty">Add projects to see your category breakdown.</div>
          )}

          <div className="chart-footnote"><span /> Live summary based on your saved projects</div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">WORKSPACE SNAPSHOT</span><h3>Portfolio at a glance</h3></div>
            <span className="panel-symbol">✧</span>
          </div>

          <div className="snapshot-number">{websites.length}<small> saved projects</small></div>
          <div className="snapshot-bars" aria-label="Project count visualization">
            {Array.from({ length: 12 }, (_, index) => {
              const height = websites.length
                ? 20 + ((index * 17 + websites.length * 11) % 65)
                : 8;
              return <span key={index} style={{ height: `${height}%` }} />;
            })}
          </div>
          <div className="snapshot-legend">
            <span><i className="legend-dot cyan-dot" /> Your portfolio collection</span>
            <span>Updated from API</span>
          </div>
          <button className="text-link-btn" onClick={onViewProjects}>
            Manage all projects <span>→</span>
          </button>
        </article>
      </div>
    </section>
  );
}

function StatCard({ label, value, icon, color, note }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${color}`}>{icon}</span>
      </div>
      <div className="stat-value">{String(value).padStart(2, "0")}</div>
      <div className="stat-foot"><span className="stat-trend">↗</span> {note}</div>
      <div className={`stat-sparkline spark-${color}`}>
        <i /><i /><i /><i /><i /><i /><i /><i />
      </div>
    </article>
  );
}
