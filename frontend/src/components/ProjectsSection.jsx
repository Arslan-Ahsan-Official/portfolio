import ProjectCard from "./ProjectCard";
import Pagination from "./Pagination";

export default function ProjectsSection({
  websites,
  totalResults,
  loading,
  search,
  categoryFilter,
  technologyFilter,
  categoryOptions,
  technologyOptions,
  viewMode,
  currentPage,
  totalPages,
  pageStart,
  onSearchChange,
  onCategoryChange,
  onTechnologyChange,
  onViewChange,
  onPageChange,
  onRefresh,
  onClearFilters,
  onAddProject,
  onEditProject,
  onDeleteProject,
  onNavigateGallery,
}) {
  const hasFilters = search || categoryFilter !== "all" || technologyFilter !== "all";

  return (
    <section id="websites" className="websites-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR SELECTED WORK</span>
          <h2>Project library<span>.</span></h2>
          <p>Manage, organise and update the websites in your portfolio.</p>
        </div>
        <div className="project-total">
          <strong>{totalResults}</strong><span>projects found</span>
        </div>
      </div>

      <div className="toolbar">
        <label className="search-box">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search by name, technology or category..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {search && (
            <button type="button" onClick={() => onSearchChange("")} aria-label="Clear search">×</button>
          )}
        </label>

        <label className="filter-select">
          <span>Category</span>
          <select value={categoryFilter} onChange={(event) => onCategoryChange(event.target.value)}>
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="filter-select technology-filter">
          <span>Technology</span>
          <select value={technologyFilter} onChange={(event) => onTechnologyChange(event.target.value)}>
            <option value="all">All technologies</option>
            {technologyOptions.map((technology) => (
              <option key={technology} value={technology}>{technology}</option>
            ))}
          </select>
        </label>

        <button className="refresh-btn" onClick={onRefresh} title="Refresh projects" aria-label="Refresh projects">↻</button>

        <div className="view-switch" role="group" aria-label="Project display mode">
          <button
            type="button"
            className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => onViewChange("grid")}
            aria-pressed={viewMode === "grid"}
            title="Grid view"
          >
            <span className="view-icon grid-icon" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>Grid</span>
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => onViewChange("list")}
            aria-pressed={viewMode === "list"}
            title="List view"
          >
            <span className="view-icon list-icon" aria-hidden="true"><i /><i /><i /></span>
            <span>List</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="loader" />
          <h3>Loading your projects</h3>
          <p>Connecting to your portfolio API...</p>
        </div>
      ) : websites.length === 0 ? (
        <div className="empty-state">
          <div className="empty-graphic">▤</div>
          <h3>No projects found</h3>
          <p>
            {totalResults === 0 && hasFilters
              ? "Try a different search or filter."
              : "Your project library is empty. Add your first website to get started."}
          </p>
          {hasFilters ? (
            <button className="secondary-btn" onClick={onClearFilters}>Clear filters</button>
          ) : (
            <button className="primary-btn" onClick={onAddProject}>＋ Add your first project</button>
          )}
        </div>
      ) : (
        <>
          <div className={`website-grid ${viewMode === "list" ? "list-view" : ""}`}>
            {websites.map((website) => (
              <ProjectCard
                key={website._id}
                website={website}
                viewMode={viewMode}
                onEdit={onEditProject}
                onDelete={onDeleteProject}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalResults}
            pageStart={pageStart}
            pageSize={6}
            onPageChange={(page) => {
              onPageChange(page);
              document.getElementById("websites")?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </>
      )}

      <button className="text-link-btn projects-gallery-link" onClick={onNavigateGallery}>
        Open project gallery <span>→</span>
      </button>
    </section>
  );
}
