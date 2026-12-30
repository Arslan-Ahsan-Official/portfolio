import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GalleryLightbox from "./components/GalleryLightbox";
import Pagination from "./components/Pagination";
import Chart from "react-apexcharts";
import "./User.css";
import "./ApiEndpoints.css";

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

function StatCard({ label, value, icon, color, note }) {
  return (
    <article className={`stat-card stat-card-${color}`}>
      <div className={`stat-card-icon ${color}`} aria-hidden="true">
        {icon}
      </div>
      <div className="stat-card-content">
        <span className="stat-card-label">{label}</span>
        <strong className="stat-card-value">{value}</strong>
        <span className="stat-card-note">{note}</span>
      </div>
    </article>
  );
}


const API_ENDPOINTS = [
  {
    group: "SYSTEM",
    method: "GET",
    path: "/",
    title: "API Health Check",
    description: "Checks whether the Website Management API is running. This route does not require authentication or a database connection.",
    auth: false,
    request: "No request body or headers required.",
    response: `{
  "message": "Website Management API is running",
  "status": "ok"
}`,
    statuses: "200 OK"
  },
  {
    group: "AUTHENTICATION",
    method: "POST",
    path: "/auth/register",
    title: "Register User",
    description: "Creates a user account. The backend assigns the role user automatically; this endpoint does not create an admin account.",
    auth: false,
    request: `Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}`,
    response: `{
  "message": "User registered successfully",
  "data": {
    "id": "USER_ID",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}`,
    statuses: "201 Created · 400 Validation · 409 Email already registered"
  },
  {
    group: "AUTHENTICATION",
    method: "POST",
    path: "/auth/login",
    title: "Login User",
    description: "Validates the user's credentials and returns a JWT token. Send this token as a Bearer token when calling protected admin endpoints.",
    auth: false,
    request: `Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "your-password"
}`,
    response: `{
  "message": "Login successful",
  "token": "JWT_TOKEN",
  "data": {
    "id": "USER_ID",
    "name": "Admin Name",
    "email": "admin@example.com",
    "role": "admin"
  }
}`,
    statuses: "200 OK · 400 Missing fields · 401 Invalid credentials"
  },
  {
    group: "WEBSITES",
    method: "GET",
    path: "/websites",
    title: "Get All Websites",
    description: "Returns all portfolio projects. This public endpoint is used by the portfolio page, statistics and charts.",
    auth: false,
    request: "No request body or authentication header required.",
    response: `{
  "message": "Websites fetched successfully",
  "total": 1,
  "data": [
    {
      "_id": "WEBSITE_ID",
      "name": "Project Name",
      "description": "Project description",
      "siteUrl": "https://example.com",
      "image": "https://res.cloudinary.com/...",
      "badge": "WEBSITE",
      "number": "01",
      "categories": ["Business"],
      "tags": ["HTML", "CSS", "JavaScript"],
      "createdAt": "2026-12-30T..."
    }
  ]
}`,
    statuses: "200 OK · 500 Server error"
  },
  {
    group: "WEBSITES",
    method: "GET",
    path: "/websites/:id",
    title: "Get Website by ID",
    description: "Returns one project using its MongoDB document ID. This endpoint is public.",
    auth: false,
    request: `URL example:
${API_BASE_URL}/websites/WEBSITE_ID

No request body or authentication header required.`,
    response: `{
  "message": "Website fetched successfully",
  "data": {
    "_id": "WEBSITE_ID",
    "name": "Project Name",
    "description": "Project description",
    "siteUrl": "https://example.com",
    "image": "https://res.cloudinary.com/...",
    "categories": ["Business"],
    "tags": ["HTML", "CSS"]
  }
}`,
    statuses: "200 OK · 404 Website not found · 500 Server error"
  },
  {
    group: "WEBSITES",
    method: "POST",
    path: "/websites",
    title: "Create Website",
    description: "Creates a portfolio project and uploads its image to Cloudinary. Requires a logged-in admin account.",
    auth: true,
    request: `Content-Type: multipart/form-data
Authorization: Bearer <JWT_TOKEN>

FormData fields:
name        = "Project Name"
description = "Project description"
siteUrl     = "https://example.com"
badge       = "WEBSITE"
number      = "01"
categories  = ["Business","Landing Page"]  (JSON string)
tags        = ["HTML","CSS","React"]        (JSON string)
image       = <image file>                  (required)`,
    response: `{
  "message": "Website and image uploaded successfully",
  "data": {
    "_id": "WEBSITE_ID",
    "name": "Project Name",
    "description": "Project description",
    "siteUrl": "https://example.com",
    "image": "https://res.cloudinary.com/...",
    "imagePublicId": "portfolio-websites/...",
    "categories": ["Business", "Landing Page"],
    "tags": ["HTML", "CSS", "React"]
  }
}`,
    statuses: "201 Created · 400 Missing image / invalid arrays · 401/403 Auth · 500 Upload failed"
  },
  {
    group: "WEBSITES",
    method: "PUT",
    path: "/websites/:id",
    title: "Update Website",
    description: "Updates an existing project. All fields are optional; send only the fields you want to update. A new image is optional. Requires admin authentication.",
    auth: true,
    request: `Content-Type: multipart/form-data
Authorization: Bearer <JWT_TOKEN>

FormData fields (all optional):
name        = "Updated Project Name"
description = "Updated description"
siteUrl     = "https://example.com"
badge       = "WEBSITE"
number      = "02"
categories  = ["Business","Corporate"]  (JSON string)
tags        = ["HTML","React"]          (JSON string)
image       = <new image file>          (optional)`,
    response: `{
  "message": "Website updated successfully",
  "data": {
    "_id": "WEBSITE_ID",
    "name": "Updated Project Name",
    "description": "Updated description",
    "image": "https://res.cloudinary.com/...",
    "categories": ["Business", "Corporate"],
    "tags": ["HTML", "React"]
  }
}`,
    statuses: "200 OK · 400 Invalid arrays · 401/403 Auth · 404 Website not found · 500 Server error"
  },
  {
    group: "WEBSITES",
    method: "DELETE",
    path: "/websites/:id",
    title: "Delete Website",
    description: "Deletes the project from MongoDB and attempts to delete its image from Cloudinary. Requires admin authentication.",
    auth: true,
    request: `Authorization: Bearer <JWT_TOKEN>

URL example:
${API_BASE_URL}/websites/WEBSITE_ID

No request body required.`,
    response: `{
  "message": "Website and image deleted successfully",
  "data": {
    "_id": "WEBSITE_ID",
    "name": "Project Name",
    "image": "https://res.cloudinary.com/..."
  }
}`,
    statuses: "200 OK · 401/403 Auth · 404 Website not found · 500 Server error"
  }
];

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
  console.log(projects);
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

  // Analytics datasets are calculated from the same websites API response.
  const categoryChartData = useMemo(() => {
    const counts = new Map();
    projects.forEach((project) => {
      categoriesOf(project).forEach((item) => {
        const name = String(item).trim();
        if (name) counts.set(name, (counts.get(name) || 0) + 1);
      });
    });
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [projects]);

  const technologyChartData = useMemo(() => {
    const counts = new Map();
    projects.forEach((project) => {
      const uniqueTags = new Set(
        (Array.isArray(project.tags) ? project.tags : [])
          .map((tag) => String(tag).trim())
          .filter(Boolean)
      );
      uniqueTags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
    });
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [projects]);

  const projectTimeline = useMemo(() => {
    const counts = new Map();
    projects.forEach((project) => {
      if (!project.createdAt) return;
      const date = new Date(project.createdAt);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      const current = counts.get(key) || { label, count: 0, sort: date.getTime() };
      current.count += 1;
      counts.set(key, current);
    });
    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, value]) => value);
  }, [projects]);

  const categoryChartOptions = useMemo(() => ({
    chart: { type: "donut", background: "transparent", foreColor: "#91a0b9", toolbar: { show: false }, animations: { speed: 500 } },
    labels: categoryChartData.map((item) => item.name),
    colors: ["#65e7e2", "#a99aff", "#7ba8ff", "#67dcae", "#e6bd78", "#e58eb5", "#7cc8ee"],
    stroke: { colors: ["#101a2d"], width: 3 },
    dataLabels: { enabled: false },
    legend: { position: "bottom", fontSize: "11px", labels: { colors: "#91a0b9" }, markers: { width: 7, height: 7, radius: 7 }, itemMargin: { horizontal: 9, vertical: 5 } },
    tooltip: { theme: "dark" },
    plotOptions: { pie: { donut: { size: "70%", labels: { show: true, name: { show: true, color: "#91a0b9", fontSize: "11px" }, value: { show: true, color: "#edf2ff", fontSize: "23px", fontWeight: 700 }, total: { show: true, label: "Projects", color: "#91a0b9", formatter: () => String(projects.length) } } } } },
    responsive: [{ breakpoint: 520, options: { legend: { position: "bottom" }, chart: { height: 290 } } }]
  }), [categoryChartData, projects.length]);

  const technologyChartOptions = useMemo(() => ({
    chart: { type: "bar", background: "transparent", foreColor: "#91a0b9", toolbar: { show: false }, animations: { speed: 500 } },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: "58%", distributed: true } },
    colors: ["#65e7e2", "#7ba8ff", "#a99aff", "#67dcae", "#e6bd78", "#7cc8ee", "#e58eb5", "#8b9cf5"],
    dataLabels: { enabled: true, style: { colors: ["#0a1020"], fontSize: "10px", fontWeight: 700 }, offsetX: -3 },
    xaxis: { categories: technologyChartData.map((item) => item.name), labels: { style: { colors: "#7787a2", fontSize: "10px" }, formatter: (value) => Math.round(value) }, axisBorder: { color: "#26354e" }, axisTicks: { color: "#26354e" } },
    yaxis: { labels: { style: { colors: "#aab6cb", fontSize: "10px" }, maxWidth: 145 } },
    grid: { borderColor: "#23314a", strokeDashArray: 4, xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } },
    tooltip: { theme: "dark", y: { formatter: (value) => `${value} projects` } },
    legend: { show: false }
  }), [technologyChartData]);

  const timelineChartOptions = useMemo(() => ({
    chart: { type: "area", background: "transparent", foreColor: "#91a0b9", toolbar: { show: false }, zoom: { enabled: false }, animations: { speed: 600 } },
    colors: ["#65e7e2"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3 },
    fill: { type: "gradient", gradient: { shade: "dark", type: "vertical", opacityFrom: 0.34, opacityTo: 0.02, stops: [0, 90, 100] } },
    markers: { size: 4, colors: ["#65e7e2"], strokeColors: "#101a2d", strokeWidth: 2, hover: { size: 6 } },
    xaxis: { categories: projectTimeline.map((item) => item.label), labels: { style: { colors: "#8290aa", fontSize: "10px" }, rotate: -25 }, axisBorder: { color: "#26354e" }, axisTicks: { color: "#26354e" } },
    yaxis: { min: 0, forceNiceScale: true, labels: { style: { colors: "#8290aa", fontSize: "10px" }, formatter: (value) => Math.round(value) } },
    grid: { borderColor: "#23314a", strokeDashArray: 4 },
    tooltip: { theme: "dark", y: { formatter: (value) => `${value} projects added` } }
  }), [projectTimeline]);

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

  <nav className="public-header-nav">
    <a href="#portfolio-analytics">Analytics</a>
    <a href="#api-documentation">API Docs</a>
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
  <div className="public-hero-user-content">
    <span className="public-hero-user-eyebrow">
      <span className="public-hero-user-dot"></span>
      WELCOME TO PORTFOLIO MANAGEMENT
    </span>

    <h1>
      Manage, Update &amp;
      <br />
      <span>Grow Your Portfolio.</span>
    </h1>

    <p>
      Sign in to access the admin panel and get full control
      over your portfolio. Create, edit, delete and manage
      projects, categories, tags and media with ease.
    </p>
   <Link
  className="public-hero-user-btn"
  to={
    sessionStorage.getItem("adminToken")
      ? "/admin"
      : "/login"
  }
>
  Manage Websites <span>+</span>
</Link>
    
  </div>

  <div className="public-hero-user-visual">
    <div className="public-hero-user-sparkle">✦</div>

    <svg
      viewBox="0 0 520 300"
      className="public-hero-user-laptop"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="laptopGlow" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#B77BFF" />
          <stop offset="1" stopColor="#6651E9" />
        </linearGradient>
        <linearGradient id="screenGlow" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#242650" />
          <stop offset="1" stopColor="#11152E" />
        </linearGradient>
      </defs>

      {/* Laptop screen */}
      <rect x="95" y="20" width="330" height="218" rx="19"
        stroke="url(#laptopGlow)" strokeWidth="5" />
      <rect x="108" y="33" width="304" height="190" rx="10"
        fill="url(#screenGlow)" />

      {/* Sidebar */}
      {[65, 94, 123, 152, 181].map((y, i) => (
        <g key={i}>
          <circle cx="135" cy={y} r="5" fill="#9B78F6" />
          <rect x="150" y={y - 3} width="45" height="6"
            rx="3" fill="#6E6BAE" />
        </g>
      ))}

      {/* Top line */}
      <rect x="220" y="56" width="155" height="5"
        rx="3" fill="#62618F" />

      {/* Image preview */}
      <rect x="230" y="83" width="145" height="108"
        rx="10" fill="#393477" />
      <rect x="240" y="93" width="125" height="88"
        rx="7" fill="#6357B9" />
      <circle cx="295" cy="115" r="10" fill="#C3A9FF" />
      <path d="M255 166L283 137L300 153L319 131L352 166Z"
        fill="#C6A1FF" />

      {/* Laptop base */}
      <path d="M65 238H455L480 257H40L65 238Z"
        fill="#25244D" stroke="#7560C7" strokeWidth="3" />
      <path d="M190 240H330L345 252H175L190 240Z"
        fill="#51449B" />

      {/* Floating code badge */}
      <rect x="400" y="160" width="105" height="72" rx="12"
        fill="#6750CE" stroke="#A38AFF" strokeWidth="2" />
      <text x="452" y="205" textAnchor="middle"
        fill="white" fontSize="28" fontWeight="bold">
        &lt;/&gt;
      </text>
    </svg>
  </div>
</section>


    
        <section className="admin-overview-section admin-overview-section-used" aria-label="Portfolio overview">
          <div className="stats-grid">
            <StatCard
              label="TOTAL PROJECTS"
              value={projects.length}
              icon="▤"
              color="violet"
              note="Projects in your portfolio"
            />
            <StatCard
              label="CATEGORIES"
              value={categoryOptions.length}
              icon="⌘"
              color="cyan"
              note="Project specialities"
            />
            <StatCard
              label="TECHNOLOGIES"
              value={technologyOptions.length}
              icon="⌘"
              color="blue"
              note="Tools and technologies"
            />
            <StatCard
              label="FILTERED VIEW"
              value={filteredProjects.length}
              icon="◉"
              color="green"
              note="Matching current filters"
            />
          </div>
        </section>
  

     
        <section className="portfolio-analytics" aria-label="Portfolio analytics" id="portfolio-analytics">
          <div className="portfolio-analytics-heading">
            <div>
              <span className="portfolio-analytics-eyebrow">DATA OVERVIEW</span>
              <h2>Portfolio <span>Analytics.</span></h2>
              <p>Understand your project categories, technology stack and portfolio growth.</p>
            </div>
            <span className="portfolio-analytics-count">{projects.length} PROJECTS ANALYSED</span>
          </div>

          <div className="portfolio-analytics-grid">
            <article className="portfolio-chart-card portfolio-chart-category">
              <div className="portfolio-chart-heading">
                <div><span className="portfolio-chart-kicker">PROJECT BREAKDOWN</span><h3>Category distribution</h3><p>Projects grouped by category</p></div>
                <span className="portfolio-chart-symbol portfolio-chart-symbol-cyan">◉</span>
              </div>
              {loading ? <div className="portfolio-chart-empty">Loading chart...</div> : categoryChartData.length ? (
                <Chart options={categoryChartOptions} series={categoryChartData.map((item) => item.count)} type="donut" height={300} />
              ) : <div className="portfolio-chart-empty">No category data available yet.</div>}
            </article>

            <article className="portfolio-chart-card portfolio-chart-technology">
              <div className="portfolio-chart-heading">
                <div><span className="portfolio-chart-kicker">TECH STACK</span><h3>Technology usage</h3><p>Top 8 technologies across projects</p></div>
                <span className="portfolio-chart-symbol portfolio-chart-symbol-violet">⌘</span>
              </div>
              {loading ? <div className="portfolio-chart-empty">Loading chart...</div> : technologyChartData.length ? (
                <Chart options={technologyChartOptions} series={[{ name: "Projects", data: technologyChartData.map((item) => item.count) }]} type="bar" height={300} />
              ) : <div className="portfolio-chart-empty">No technology data available yet.</div>}
            </article>

            <article className="portfolio-chart-card portfolio-chart-timeline">
              <div className="portfolio-chart-heading">
                <div><span className="portfolio-chart-kicker">PORTFOLIO ACTIVITY</span><h3>Project creation timeline</h3><p>Projects added each month, based on creation date</p></div>
                <span className="portfolio-chart-symbol portfolio-chart-symbol-green">↗</span>
              </div>
              {loading ? <div className="portfolio-chart-empty">Loading chart...</div> : projectTimeline.length ? (
                <Chart options={timelineChartOptions} series={[{ name: "Projects added", data: projectTimeline.map((item) => item.count) }]} type="area" height={285} />
              ) : <div className="portfolio-chart-empty">No valid creation dates available yet.</div>}
            </article>
          </div>
        </section>

        <section className="api-endpont-wrapper" id="api-documentation" aria-label="API documentation">
        <div className="api-endpoint-intro">
          <div>
            <span className="api-endpoint-eyebrow">DEVELOPER RESOURCES</span>
            <h2>API <span>Endpoints.</span></h2>
            <p>
              Explore the available Portfolio Management API routes, request formats,
              authentication requirements and example responses.
            </p>
          </div>
          <div className="api-endpoint-base">
            <span>BASE URL</span>
            <code>{API_BASE_URL}</code>
          </div>
        </div>

        <div className="api-endpoint-security">
          <span className="api-security-icon">⌑</span>
          <div>
            <strong>Authentication guide</strong>
            <p>
              Public routes: <b>GET /websites</b> and <b>GET /websites/:id</b>.
              All website create, update and delete routes require an admin JWT.
              Register and login are public.
            </p>
            <code>Authorization: Bearer &lt;JWT_TOKEN&gt;</code>
          </div>
        </div>

        <div className="api-endpoint-list">
          {API_ENDPOINTS.map((endpoint) => (
            <article
              className="api-endpoint-card"
              key={`${endpoint.method}-${endpoint.path}`}
            >
              <div className="api-endpoint-card-top">
                <div className="api-endpoint-title-group">
                  <span className="api-endpoint-group">{endpoint.group}</span>
                  <h3>{endpoint.title}</h3>
                  <p>{endpoint.description}</p>
                </div>
                <span className={`api-endpoint-auth ${endpoint.auth ? "is-protected" : "is-public"}`}>
                  {endpoint.auth ? "ADMIN AUTH REQUIRED" : "PUBLIC"}
                </span>
              </div>

              <div className="api-endpoint-url-row">
                <span className={`api-method api-method-${endpoint.method.toLowerCase()}`}>
                  {endpoint.method}
                </span>
                <code className="api-endpoint-full-url">
                  {API_BASE_URL}{endpoint.path}
                </code>
                <button
                  type="button"
                  className="api-copy-button"
                  onClick={() => navigator.clipboard?.writeText(`${API_BASE_URL}${endpoint.path}`)}
                  aria-label={`Copy ${endpoint.method} ${endpoint.path} URL`}
                >
                  Copy URL
                </button>
              </div>

              <div className="api-endpoint-details">
                <div className="api-endpoint-detail">
                  <h4>REQUEST</h4>
                  <pre><code>{endpoint.request}</code></pre>
                </div>
                <div className="api-endpoint-detail">
                  <h4>EXAMPLE RESPONSE</h4>
                  <pre><code>{endpoint.response}</code></pre>
                </div>
              </div>

              <div className="api-endpoint-status">
                <span>RESPONSE STATUS</span>
                <p>{endpoint.statuses}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="api-endpoint-footnote">
          Examples show the response structure returned by the current backend.
          IDs, URLs and sample values are placeholders.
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
