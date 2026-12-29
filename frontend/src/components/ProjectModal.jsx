import { useEffect } from "react";
import MultiSelect from "./MultiSelect";

export default function ProjectModal({
  editingWebsite,
  form,
  preview,
  saving,
  categoryOptions,
  technologyOptions,
  onChange,
  onImageChange,
  onSubmit,
  onClose,
}) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <span className="eyebrow">PROJECT DETAILS</span>
            <h2>{editingWebsite ? "Edit project" : "Add a new project"}<span>.</span></h2>
            <p>
              {editingWebsite
                ? "Make changes to your portfolio entry."
                : "Add the details that make this project stand out."}
            </p>
          </div>

          <button className="close-btn" onClick={onClose} type="button" aria-label="Close modal">
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <MultiSelect
                label="Categories"
                options={categoryOptions}
                selected={form.categories}
                onChange={(value) => onChange("categories", value)}
              />
            </div>

            <div className="form-group">
              <label>Website name <span>*</span></label>
              <input
                type="text"
                placeholder="e.g. AssignmentMavens"
                value={form.name}
                onChange={(event) => onChange("name", event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Website URL <span>*</span></label>
              <input
                type="url"
                placeholder="https://example.com"
                value={form.siteUrl}
                onChange={(event) => onChange("siteUrl", event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Project number <span>*</span></label>
              <input
                type="text"
                placeholder="01"
                value={form.number}
                onChange={(event) => onChange("number", event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Project badge</label>
              <select value={form.badge} onChange={(event) => onChange("badge", event.target.value)}>
                <option value="WEBSITE">WEBSITE</option>
                <option value="DASHBOARD">DASHBOARD</option>
                <option value="WEB APP">WEB APP</option>
                <option value="LANDING PAGE">LANDING PAGE</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Description <span>*</span></label>
              <textarea
                rows="3"
                placeholder="Write a short project description..."
                value={form.description}
                onChange={(event) => onChange("description", event.target.value)}
                required
              />
            </div>

            <div className="form-group full-width">
              <MultiSelect
                label="Technology tags"
                options={technologyOptions}
                selected={form.tags}
                onChange={(value) => onChange("tags", value)}
              />
            </div>

            <div className="form-group full-width">
              <label>
                Project image {!editingWebsite && <span>*</span>}
                {editingWebsite && <small> (Optional — leave unchanged to keep the current image)</small>}
              </label>

              <label className="upload-area">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onImageChange}
                />

                {preview ? (
                  <div className="image-preview">
                    <img src={preview} alt="Project preview" />
                    <span>
                      {form.image
                        ? "New image selected — click to replace"
                        : "Current image — click to replace"}
                    </span>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <span className="upload-icon">↑</span>
                    <strong>{editingWebsite ? "Choose a replacement image" : "Choose a project image"}</strong>
                    <small>JPG, PNG or WEBP · Maximum 5MB</small>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingWebsite
                  ? "Save changes →"
                  : "Create project →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
