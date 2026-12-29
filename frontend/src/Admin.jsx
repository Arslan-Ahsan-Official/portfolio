import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import "./Admin-view.css";
import { useNavigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import DashboardSection from "./components/DashboardSection";
import ProjectsSection from "./components/ProjectsSection";
import GallerySection from "./components/GallerySection";
import GalleryLightbox from "./components/GalleryLightbox";
import ProjectModal from "./components/ProjectModal";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const API_URL = `${API_BASE_URL}/websites`;
const PAGE_SIZE = 6;

// Attach the JWT issued by the backend to protected requests.
function getAuthHeaders() {
  const token = sessionStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Your admin session has expired. Please sign in again.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

function clearAdminSession() {
  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminUser");
  sessionStorage.removeItem("adminAuthenticated");
  localStorage.removeItem("adminAuthenticated");
}

const CATEGORY_OPTIONS = [
  "dotnet",
  "react",
  "rtl",
  "ui",
  "php",
  "javascript",
  "bootstrap",
];

const TECHNOLOGY_OPTIONS = [
  "HTML5",
  "CSS3",
  "JavaScript",
  "jQuery",
  "React",
  "Bootstrap",
  "ASP.NET MVC",
  "ASP.NET Core MVC",
  "ASP.NET Core",
  "C#",
  "Razor Pages",
  "PHP",
  "Node.js",
  "Express.js",
  "MongoDB",
  "REST API",
  "Figma",
];

const EMPTY_FORM = {
  categories: [],
  siteUrl: "",
  badge: "WEBSITE",
  number: "",
  name: "",
  description: "",
  tags: [],
  image: null,
};

function getCategories(website = {}) {
  const value = website.categories ?? website.category;
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  return value ? [String(value)] : [];
}

function getTags(website = {}) {
  return Array.isArray(website.tags) ? website.tags.filter(Boolean).map(String) : [];
}

async function readApiResponse(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text || "The server returned an invalid response." };
  }
}

function getProjectId(website) {
  return website?._id || website?.id;
}

function Admin() {
  const navigate = useNavigate();
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [technologyFilter, setTechnologyFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const [galleryVisibleCount, setGalleryVisibleCount] = useState(PAGE_SIZE);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [preview, setPreview] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const messageTimer = useRef(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");

  useEffect(() => {
    loadWebsites();

    return () => {
      window.clearTimeout(messageTimer.current);
    };
    // Initial load only. The refresh button calls loadWebsites again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, technologyFilter]);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
    window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => setMessage(""), 3500);
  };

  async function loadWebsites() {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: { Accept: "application/json" },
      });
      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Could not load projects.");
      }

      const projectList = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.websites)
            ? result.websites
            : [];

      setWebsites(projectList);
    } catch (error) {
      showMessage(
        error.message || "Could not connect to the API. Check that your backend is running.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  function navigateTo(section) {
    setActiveSection(section);
    setMobileSidebarOpen(false);
    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function openAddModal() {
    setEditingWebsite(null);
    setForm({ ...EMPTY_FORM, categories: [], tags: [], image: null });
    setPreview("");
    setModalOpen(true);
  }

  function openEditModal(website) {
    setEditingWebsite(website);
    setForm({
      categories: getCategories(website),
      siteUrl: website.siteUrl || "",
      badge: website.badge || "WEBSITE",
      number: website.number || "",
      name: website.name || "",
      description: website.description || "",
      tags: getTags(website),
      image: null,
    });
    setPreview(website.image || "");
    setModalOpen(true);
  }

  const closeModal = useCallback(() => {
    setPreview((currentPreview) => {
      if (currentPreview.startsWith("blob:")) URL.revokeObjectURL(currentPreview);
      return "";
    });
    setModalOpen(false);
    setEditingWebsite(null);
    setForm({ ...EMPTY_FORM, categories: [], tags: [], image: null });
  }, []);

  const closeGallery = useCallback(() => {
    setSelectedGalleryIndex(null);
  }, []);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage("Please choose a JPG, PNG or WEBP image.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Image size must be 5MB or less.", "error");
      event.target.value = "";
      return;
    }

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    updateForm("image", file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.categories.length) {
      showMessage("Please select at least one category.", "error");
      return;
    }

    if (!form.tags.length) {
      showMessage("Please select at least one technology.", "error");
      return;
    }

    if (!editingWebsite && !form.image) {
      showMessage("Please upload a project image.", "error");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("categories", JSON.stringify(form.categories));
      formData.append("siteUrl", form.siteUrl);
      formData.append("badge", form.badge);
      formData.append("number", form.number);
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("tags", JSON.stringify(form.tags));

      // For edits, only send an image when the user selects a replacement.
      // Otherwise the backend keeps the existing Cloudinary image.
      if (form.image) {
        formData.append("image", form.image);
      }

      let response;

      if (editingWebsite) {
        const websiteId = getProjectId(editingWebsite);

        if (!websiteId) {
          throw new Error("This project does not have a valid ID.");
        }

        response = await fetch(`${API_URL}/${websiteId}`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: formData,
        });
      } else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: getAuthHeaders(),
          body: formData,
        });
      }

      const result = await readApiResponse(response);

      if (response.status === 401 || response.status === 403) {
        clearAdminSession();
        navigate("/login", { replace: true });
        throw new Error(
          result.message || "Your admin session has expired. Please sign in again."
        );
      }

      if (!response.ok) {
        throw new Error(result.message || "Could not save project.");
      }

      showMessage(
        editingWebsite ? "Project updated successfully." : "Project added successfully."
      );

      closeModal();
      await loadWebsites();
    } catch (error) {
      showMessage(error.message || "Could not save project.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteWebsite(id) {
    if (!id) {
      showMessage("This project does not have a valid ID.", "error");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this project?");
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          ...getAuthHeaders(),
          Accept: "application/json",
        },
      });
      const result = await readApiResponse(response);

      if (response.status === 401 || response.status === 403) {
        clearAdminSession();
        navigate("/login", { replace: true });
        throw new Error(
          result.message || "Your admin session has expired. Please sign in again."
        );
      }

      if (!response.ok) {
        throw new Error(result.message || "Could not delete project.");
      }

      setWebsites((current) => current.filter((website) => getProjectId(website) !== id));
      showMessage("Project deleted successfully.");
    } catch (error) {
      showMessage(error.message || "Could not delete project.", "error");
    }
  }

  const availableCategoryOptions = useMemo(() => {
    const savedCategories = websites.flatMap(getCategories);
    return [...new Set([...CATEGORY_OPTIONS, ...savedCategories])].sort(
      (a, b) => a.localeCompare(b)
    );
  }, [websites]);

  const availableTechnologyOptions = useMemo(() => {
    const savedTechnologies = websites.flatMap(getTags);
    return [...new Set([...TECHNOLOGY_OPTIONS, ...savedTechnologies])].sort(
      (a, b) => a.localeCompare(b)
    );
  }, [websites]);

  const filteredWebsites = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return websites.filter((website) => {
      const categories = getCategories(website);
      const tags = getTags(website);

      const matchesSearch =
        !searchText ||
        (website.name || "").toLowerCase().includes(searchText) ||
        (website.siteUrl || "").toLowerCase().includes(searchText) ||
        (website.description || "").toLowerCase().includes(searchText) ||
        categories.some((item) => item.toLowerCase().includes(searchText)) ||
        tags.some((item) => item.toLowerCase().includes(searchText));

      const matchesCategory =
        categoryFilter === "all" || categories.includes(categoryFilter);

      const matchesTechnology =
        technologyFilter === "all" || tags.includes(technologyFilter);

      return matchesSearch && matchesCategory && matchesTechnology;
    });
  }, [websites, search, categoryFilter, technologyFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredWebsites.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pageWebsites = filteredWebsites.slice(pageStart, pageStart + PAGE_SIZE);

  const galleryWebsites = useMemo(
    () => websites.filter((website) => Boolean(website.image)),
    [websites]
  );

  useEffect(() => {
    if (selectedGalleryIndex !== null && selectedGalleryIndex >= galleryWebsites.length) {
      setSelectedGalleryIndex(null);
    }
  }, [selectedGalleryIndex, galleryWebsites.length]);

  const totalCategories = new Set(websites.flatMap(getCategories)).size;
  const totalTechnologies = new Set(websites.flatMap(getTags)).size;

  const categoryStats = availableCategoryOptions
    .map((category) => ({
      name: category,
      count: websites.filter((website) => getCategories(website).includes(category)).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const maxCategoryCount = Math.max(
    1,
    ...categoryStats.map((item) => item.count)
  );

  return (
    <div className={`admin-layout ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>
      <Sidebar
        websitesCount={websites.length}
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNavigate={navigateTo}
      />

      <main className="main-content">
        <div className="admin-view-toolbar">
          <div className="admin-view-switch" role="group" aria-label="Workspace view">
            <button type="button" className="active" aria-current="page">
              Admin View
            </button>
            <button type="button" onClick={() => navigate("/admin/user-view")}>
              User View
            </button>
          </div>
          <button
            type="button"
            className="admin-logout-button"
            onClick={() => {
              clearAdminSession();
              navigate("/login", { replace: true });
            }}
          >
            Log out
          </button>
        </div>
        <TopBar
          activeSection={activeSection}
          onAddProject={openAddModal}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />

        {message && (
          <div className={`notification ${messageType}`} role="status">
            <span>{messageType === "success" ? "✓" : "!"}</span>
            {message}
            <button onClick={() => setMessage("")} aria-label="Dismiss message">×</button>
          </div>
        )}

        <DashboardSection
          websites={websites}
          filteredCount={filteredWebsites.length}
          totalCategories={totalCategories}
          totalTechnologies={totalTechnologies}
          categoryStats={categoryStats}
          maxCategoryCount={maxCategoryCount}
          onViewProjects={() => navigateTo("websites")}
        />

        <ProjectsSection
          websites={pageWebsites}
          totalResults={filteredWebsites.length}
          loading={loading}
          search={search}
          categoryFilter={categoryFilter}
          technologyFilter={technologyFilter}
          categoryOptions={availableCategoryOptions}
          technologyOptions={availableTechnologyOptions}
          viewMode={viewMode}
          currentPage={safePage}
          totalPages={totalPages}
          pageStart={pageStart}
          onSearchChange={setSearch}
          onCategoryChange={setCategoryFilter}
          onTechnologyChange={setTechnologyFilter}
          onViewChange={setViewMode}
          onPageChange={setCurrentPage}
          onRefresh={loadWebsites}
          onClearFilters={() => {
            setSearch("");
            setCategoryFilter("all");
            setTechnologyFilter("all");
          }}
          onAddProject={openAddModal}
          onEditProject={openEditModal}
          onDeleteProject={deleteWebsite}
          onNavigateGallery={() => navigateTo("gallery")}
        />

        <GallerySection
          websites={galleryWebsites}
          loading={loading}
          visibleCount={galleryVisibleCount}
          onViewImage={(index) => setSelectedGalleryIndex(index)}
          onViewMore={() => setGalleryVisibleCount((count) => count + PAGE_SIZE)}
          onViewLess={() => setGalleryVisibleCount(PAGE_SIZE)}
          onEditProject={openEditModal}
          onAddProject={openAddModal}
        />

        {selectedGalleryIndex !== null && galleryWebsites[selectedGalleryIndex] && (
          <GalleryLightbox
            websites={galleryWebsites}
            activeIndex={selectedGalleryIndex}
            onChange={setSelectedGalleryIndex}
            onClose={closeGallery}
          />
        )}

        <footer className="footer">
          <span className="footer-mark">A.</span>
          <span>PORTFOLIO STUDIO</span>
          <i />
          <span>Built to manage good work.</span>
          <span className="footer-right">ADMIN WORKSPACE · 2026</span>
        </footer>
      </main>

      {modalOpen && (
        <ProjectModal
          editingWebsite={editingWebsite}
          form={form}
          preview={preview}
          saving={saving}
          categoryOptions={availableCategoryOptions}
          technologyOptions={availableTechnologyOptions}
          onChange={updateForm}
          onImageChange={handleImageChange}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default Admin;
