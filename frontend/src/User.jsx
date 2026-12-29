import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GalleryLightbox from "./components/GalleryLightbox";
import Pagination from "./components/Pagination";
import "./User.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const API_URL = `${API_BASE_URL}/websites`;
const PAGE_SIZE = 6;

function categoriesOf(project) {
  if (Array.isArray(project.categories)) return project.categories;
  if (Array.isArray(project.category)) return project.category;
  return project.category ? [project.category] : [];
}

function hasAdminSession() {
  const token = sessionStorage.getItem("adminToken");
  const storedUser = sessionStorage.getItem("adminUser");

  if (!token || !storedUser) return false;

  try {
    const user = JSON.parse(storedUser);
    return user?.role === "admin";
  } catch {
    return false;
  }
}

export default function User() {
  const navigate = useNavigate();
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(hasAdminSession);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [technology, setTechnology] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [page, setPage] = useState(1);
  const [visibleGallery, setVisibleGallery] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load portfolio projects.");
        }

        const result = await response.json();
        setProjects(
          Array.isArray(result)
            ? result
            : Array.isArray(result.data)
              ? result.data
              : Array.isArray(result.websites)
                ? result.websites
                : []
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  useEffect(() => setPage(1), [search, category, technology]);

  const categoryOptions = useMemo(
    () => [...new Set(projects.flatMap(categoriesOf))].sort(),
    [projects]
  );

  const technologyOptions = useMemo(
    () => [
      ...new Set(
        projects.flatMap((project) =>
          Array.isArray(project.tags) ? project.tags : []
        )
      ),
    ].sort(),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    return projects.filter((project) => {
      const cats = categoriesOf(project);
      const tags = Array.isArray(project.tags) ? project.tags : [];

      const matchesSearch =
        !term ||
        [project.name, project.description, project.siteUrl, ...cats, ...tags]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      return (
        matchesSearch &&
        (category === "all" || cats.includes(category)) &&
        (technology === "all" || tags.includes(technology))
      );
    });
  }, [projects, search, category, technology]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pageProjects = filteredProjects.slice(
    pageStart,
    pageStart + PAGE_SIZE
  );
  const galleryProjects = projects.filter((project) => project.image);

  function handleLogout() {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    sessionStorage.removeItem("adminAuthenticated");

    setIsAdminLoggedIn(false);
    navigate("/", { replace: true });
  }

  return (
    <main className="public-portfolio">
      <header className="public-header">
        <a className="public-brand" href="#public-projects">
          PORTFOLIO<span>.</span>
        </a>

        <nav>
          <a href="#public-projects">Projects</a>
          <a href="#public-gallery">Gallery</a>

          {isAdminLoggedIn ? (
            <div className="public-admin-controls">
              <div
                className="public-admin-view-switch"
                role="group"
                aria-label="Workspace view"
              >
                <Link to="/admin">Admin View</Link>
                <span className="active" aria-current="page">
                  User View
                </span>
              </div>

              <button
                type="button"
                className="public-logout-link"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          ) : (
            <Link className="public-admin-link" to="/login">
              Sign in as an admin <span>↗</span>
            </Link>
          )}
        </nav>
      </header>

      <section className="public-hero public-hero-user">
        <span className="eyebrow">SELECTED WORK</span>
        <h1>
          Websites. Designed. <br />
          <span>Delivered.</span>
        </h1>
        <p>
          A showcase of live projects, creative interfaces, and web experiences
          built with modern technologies.
        </p>
      </section>

      <section id="public-projects" className="websites-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE MY WORK</span>
            <h2>
              Projects<span>.</span>
            </h2>
            <p>Browse projects by category or technology.</p>
          </div>

          <div className="project-total">
            <strong>{filteredProjects.length}</strong>
            <span>projects</span>
          </div>
        </div>

        <div className="toolbar public-toolbar">
          <label className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label className="filter-select">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categoryOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="filter-select">
            <span>Technology</span>
            <select
              value={technology}
              onChange={(event) => setTechnology(event.target.value)}
            >
              <option value="all">All technologies</option>
              {technologyOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <div className="view-switch">
            <button
              className={viewMode === "grid" ? "active" : ""}
              onClick={() => setViewMode("grid")}
            >
              Grid
            </button>
            <button
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
            >
              List
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading projects...</div>
        ) : pageProjects.length ? (
          <>
            <div
              className={`website-grid ${
                viewMode === "list" ? "list-view" : ""
              }`}
            >
              {pageProjects.map((project) => (
                <article
                  className="website-card public-project-card"
                  key={project._id || project.id || project.name}
                >
                  <div className="website-image">
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.name || "Project"}
                        loading="lazy"
                      />
                    )}
                    <span className="website-badge">
                      {project.badge || "WEBSITE"}
                    </span>
                    <span className="website-number">
                      {project.number || ""}
                    </span>
                    {project.siteUrl && (
                      <a
                        className="image-open"
                        href={project.siteUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        ↗
                      </a>
                    )}
                  </div>

                  <div className="website-info">
                    <div className="website-title">
                      <div>
                        <span className="project-kicker">
                          FEATURED PROJECT
                        </span>
                        <h3>{project.name}</h3>
                      </div>
                      <span
                        className="live-indicator"
                        title="Project available"
                      />
                    </div>

                    <p className="website-description">
                      {project.description}
                    </p>

                    <div className="category-tags">
                      {categoriesOf(project).map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>

                    <div className="technology-tags">
                      {(Array.isArray(project.tags) ? project.tags : []).map(
                        (tag) => (
                          <span key={tag}>{tag}</span>
                        )
                      )}
                    </div>

                    <div className="card-footer public-card-footer">
                      <span className="card-url">
                        {project.siteUrl || "Portfolio project"}
                      </span>

                      {project.siteUrl && (
                        <a
                          className="text-link-btn"
                          href={project.siteUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Visit website <span>↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredProjects.length}
              pageStart={pageStart}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        ) : (
          <div className="empty-state">
            <h3>No projects found</h3>
            <p>Try changing your search or filters.</p>
            <button
              className="secondary-btn"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setTechnology("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section id="public-gallery" className="gallery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">VISUAL COLLECTION</span>
            <h2>
              Gallery<span>.</span>
            </h2>
            <p>Project previews and screenshots.</p>
          </div>

          <div className="project-total">
            <strong>{galleryProjects.length}</strong>
            <span>images</span>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading gallery...</div>
        ) : galleryProjects.length ? (
          <>
            <div className="gallery-grid">
              {galleryProjects.slice(0, visibleGallery).map((project, index) => (
                <article
                  className="gallery-card"
                  key={project._id || project.id || project.name}
                >
                  <button
                    className="gallery-image"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View ${project.name}`}
                  >
                    <img
                      src={project.image}
                      alt={`${project.name} preview`}
                      loading="lazy"
                    />
                    <span className="gallery-image-overlay">
                      ⤢ <small>View image</small>
                    </span>
                  </button>

                  <div className="gallery-card-info">
                    <div>
                      <span className="project-kicker">
                        {project.badge || "WEBSITE"}
                      </span>
                      <h3>{project.name}</h3>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="gallery-load-more">
              <p>
                Showing{" "}
                <strong>
                  {Math.min(visibleGallery, galleryProjects.length)}
                </strong>{" "}
                of <strong>{galleryProjects.length}</strong> images
              </p>

              <div className="gallery-load-actions">
                {visibleGallery > PAGE_SIZE && (
                  <button
                    className="secondary-btn"
                    onClick={() => setVisibleGallery(PAGE_SIZE)}
                  >
                    View less ↑
                  </button>
                )}

                {visibleGallery < galleryProjects.length && (
                  <button
                    className="primary-btn"
                    onClick={() =>
                      setVisibleGallery((count) => count + PAGE_SIZE)
                    }
                  >
                    View more ＋
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h3>No gallery images yet</h3>
          </div>
        )}
      </section>

      {lightboxIndex !== null && galleryProjects[lightboxIndex] && (
        <GalleryLightbox
          websites={galleryProjects}
          activeIndex={lightboxIndex}
          onChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      <footer className="footer">
        <span className="footer-mark">A.</span>
        <span>PORTFOLIO</span>
        <i />
        
      </footer>
    </main>
  );
}
