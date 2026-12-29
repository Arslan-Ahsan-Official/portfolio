export default function GallerySection({
  websites,
  loading,
  visibleCount,
  onViewImage,
  onViewMore,
  onViewLess,
  onEditProject,
  onAddProject,
}) {
  const visibleWebsites = websites.slice(0, visibleCount);
  const hasMore = visibleCount < websites.length;
  const canCollapse = visibleCount > 6;

  return (
    <section id="gallery" className="gallery-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">VISUAL COLLECTION</span>
          <h2>Project gallery<span>.</span></h2>
          <p>Browse your saved project images in one visual collection.</p>
        </div>
        <div className="project-total">
          <strong>{websites.length}</strong><span>images in gallery</span>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="loader" />
          <h3>Loading gallery</h3>
          <p>Collecting your project previews...</p>
        </div>
      ) : websites.length === 0 ? (
        <div className="empty-state">
          <div className="empty-graphic">▧</div>
          <h3>Your gallery is empty</h3>
          <p>Add a project with an image and it will appear here.</p>
          <button className="primary-btn" onClick={onAddProject}>＋ Add a project</button>
        </div>
      ) : (
        <>
          <div className="gallery-grid">
            {visibleWebsites.map((website) => {
              const originalIndex = websites.findIndex(
                (item) => (item._id || item.id) === (website._id || website.id)
              );

              return (
                <article className="gallery-card" key={website._id}>
                  <button
                    type="button"
                    className="gallery-image"
                    onClick={() => onViewImage(originalIndex)}
                    aria-label={`View ${website.name || "project"} image`}
                  >
                    <img
                      src={website.image}
                      alt={`${website.name || "Project"} preview`}
                      loading="lazy"
                    />
                    <span className="gallery-image-overlay">⤢ <small>View image</small></span>
                  </button>

                  <div className="gallery-card-info">
                    <div>
                      <span className="project-kicker">{website.badge || "WEBSITE"}</span>
                      <h3>{website.name || "Untitled project"}</h3>
                    </div>
                    <button
                      type="button"
                      className="gallery-edit-btn"
                      onClick={() => onEditProject(website)}
                      title={`Edit ${website.name || "project"}`}
                    >
                      ✎
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="gallery-load-more">
            <p>
              Showing <strong>{visibleWebsites.length}</strong> of{" "}
              <strong>{websites.length}</strong> images
            </p>

            <div className="gallery-load-actions">
              {canCollapse && (
                <button className="secondary-btn" onClick={onViewLess}>
                  View less ↑
                </button>
              )}

              {hasMore && (
                <button className="primary-btn" onClick={onViewMore}>
                  View more <span>＋</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
