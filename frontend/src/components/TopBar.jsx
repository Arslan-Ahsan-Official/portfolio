export default function TopBar({
  activeSection,
  onAddProject,
  onOpenMobileMenu,
}) {
  const pageNames = {
    dashboard: "Dashboard overview",
    websites: "Portfolio projects",
    gallery: "Project gallery",
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          ☰
        </button>

        <div>
          <div className="breadcrumb">
            <span>Workspace</span>
            <i>/</i>
            {activeSection === "websites"
              ? "Projects"
              : activeSection === "gallery"
                ? "Gallery"
                : "Overview"}
          </div>

          <h1>{pageNames[activeSection] || pageNames.dashboard}</h1>
          <p className="topbar-subtitle">
            A clear view of your work, projects and technologies.
          </p>
        </div>
      </div>

      <div className="topbar-actions">
        <span className="status-pill"><span /> API workspace</span>
        <button type="button" className="primary-btn" onClick={onAddProject}>
          <span>＋</span> Add project
        </button>
      </div>
    </header>
  );
}
