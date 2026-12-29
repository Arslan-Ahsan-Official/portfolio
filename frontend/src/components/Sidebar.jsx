export default function Sidebar({
  websitesCount,
  activeSection,
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
  onNavigate,
}) {
  const links = [
    { id: "dashboard", label: "Overview", icon: "⌂" },
    { id: "websites", label: "Projects", icon: "▤", count: websitesCount },
    { id: "gallery", label: "Gallery", icon: "▧" },
  ];

  function handleNavigate(section) {
    onNavigate?.(section);
    onCloseMobile?.();
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
        aria-label="Admin sidebar"
      >
        <div className="sidebar-brand-row">
          <a
            className="brand"
            href="#dashboard"
            onClick={(event) => {
              event.preventDefault();
              handleNavigate("dashboard");
            }}
            aria-label="Portfolio Studio dashboard"
          >
            <span className="brand-mark" aria-hidden="true">
              A<span>.</span>
            </span>
            <span className="brand-copy">
              PORTFOLIO<span>STUDIO</span>
            </span>
          </a>

          <button
            type="button"
            className="sidebar-toggle"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "›" : "‹"}
          </button>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {links.map((link) => (
            <button
              type="button"
              key={link.id}
              className={`nav-item ${
                activeSection === link.id ? "active" : ""
              }`}
              onClick={() => handleNavigate(link.id)}
              title={link.label}
              aria-current={activeSection === link.id ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {link.icon}
              </span>
              <span>{link.label}</span>
              {link.count !== undefined && (
                <span className="nav-count" aria-label={`${link.count} projects`}>
                  {link.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar" aria-hidden="true">A</div>
          <div className="profile-copy">
            <strong>Administrator</strong>
            <span>Portfolio manager</span>
          </div>
          <span className="online-dot" aria-label="Online" />
        </div>
      </aside>
    </>
  );
}
