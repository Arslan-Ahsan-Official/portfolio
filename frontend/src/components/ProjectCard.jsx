import { useState } from "react";

function getProjectId(website) {
  return website?._id || website?.id;
}

function getCategories(website) {
  if (Array.isArray(website.categories)) return website.categories;
  if (Array.isArray(website.category)) return website.category;
  return website.category ? [website.category] : [];
}

export default function ProjectCard({
  website,
  onEdit,
  onDelete,
}) {
  const [showAllTags, setShowAllTags] = useState(false);
  const tags = Array.isArray(website.tags) ? website.tags : [];
  const visibleTags = showAllTags ? tags : tags.slice(0, 4);

  return (
    <article className="website-card">
      <div className="website-image">
        {website.image ? (
          <img
            src={website.image}
            alt={website.name || "Project preview"}
            loading="lazy"
          />
        ) : (
          <div className="image-fallback">PROJECT PREVIEW</div>
        )}

        <div className="image-overlay" />
        <span className="website-badge">{website.badge || "WEBSITE"}</span>
        <span className="website-number">{website.number || "—"}</span>

        {website.siteUrl && (
          <a
            className="image-open"
            href={website.siteUrl}
            target="_blank"
            rel="noreferrer"
            title="Open live website"
          >
            ↗
          </a>
        )}
      </div>

      <div className="website-info">
        <div className="website-title">
          <div>
            <span className="project-kicker">PORTFOLIO PROJECT</span>
            <h3>{website.name || "Untitled project"}</h3>
          </div>
          <span className="live-indicator" title="Saved project"><i /></span>
        </div>

        <p className="website-description">
          {website.description || "No description has been added yet."}
        </p>

        <div className="category-tags">
          {getCategories(website).map((category) => (
            <span key={category}>{category}</span>
          ))}
        </div>

        <div className="technology-tags">
          {visibleTags.map((tag) => <span key={tag}>{tag}</span>)}

          {tags.length > 4 && (
            <button
              type="button"
              className="more-tags"
              onClick={() => setShowAllTags((value) => !value)}
              aria-expanded={showAllTags}
            >
              {showAllTags ? "Show less" : `+${tags.length - 4}`}
            </button>
          )}
        </div>

        <div className="card-footer">
          <span className="card-url">
            {website.siteUrl
              ? website.siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
              : "No URL added"}
          </span>

          <div className="card-actions">
            <button type="button" className="edit-btn" onClick={() => onEdit(website)} title="Edit project">✎</button>
            <button type="button" className="delete-btn" onClick={() => onDelete(getProjectId(website))} title="Delete project">⌫</button>
          </div>
        </div>
      </div>
    </article>
  );
}
