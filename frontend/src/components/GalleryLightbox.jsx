import { useEffect } from "react";

export default function GalleryLightbox({
  websites,
  activeIndex,
  onChange,
  onClose,
}) {
  const website = websites[activeIndex];

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();

      if (event.key === "ArrowRight") {
        onChange((index) => (index + 1) % websites.length);
      }

      if (event.key === "ArrowLeft") {
        onChange((index) => (index - 1 + websites.length) % websites.length);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [websites.length, onChange, onClose]);

  if (!website) return null;

  return (
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Project image viewer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox-topbar">
        <div className="lightbox-caption">
          <span className="eyebrow">PROJECT GALLERY</span>
          <h3>{website.name || "Untitled project"}</h3>
          <p>{activeIndex + 1} of {websites.length}</p>
        </div>
        <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close image viewer">
          ×
        </button>
      </div>

      <button
        type="button"
        className="lightbox-nav lightbox-prev"
        onClick={() => onChange((index) => (index - 1 + websites.length) % websites.length)}
        aria-label="Previous image"
        disabled={websites.length < 2}
      >
        ‹
      </button>

      <div className="lightbox-image-wrap">
        <img src={website.image} alt={`${website.name || "Project"} full size`} />
      </div>

      <button
        type="button"
        className="lightbox-nav lightbox-next"
        onClick={() => onChange((index) => (index + 1) % websites.length)}
        aria-label="Next image"
        disabled={websites.length < 2}
      >
        ›
      </button>

      <div className="lightbox-bottom">
        <span>{website.badge || "WEBSITE"}</span>
        <span>Use ← → keys to navigate · Esc to close</span>
        <span>{website.number || ""}</span>
      </div>
    </div>
  );
}
