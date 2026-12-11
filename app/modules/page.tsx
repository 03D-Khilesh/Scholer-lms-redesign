"use client";

import { useCallback, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers3,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { AppShell, type Role } from "../components/AppShell";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import { ModuleCard } from "../components/ModuleCard";
import { ResourcePreviewModal } from "../components/ResourcePreviewModal";
import { LARGE_COURSE_MODULES, STARTER_MODULES, type Module, type Resource } from "../lib/course-datasets";
import { usePersistedState } from "../lib/use-persisted-state";

type Filter = "All" | "Published" | "Draft";

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTS = new Set(["pdf", "ppt", "pptx", "doc", "docx", "mp4", "mov"]);
const VIDEO_EXTS = new Set(["mp4", "mov"]);

function buildUploadedResource(file: File, ext: string): Resource {
  return {
    id: Date.now(),
    name: file.name,
    type: VIDEO_EXTS.has(ext) ? "Video" : ext.toUpperCase(),
    size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
  };
}

export default function ModulesPage() {
  const [role, setRole] = usePersistedState<Role>("scholera:role", "Professor");
  const [modules, setModules] = usePersistedState<Module[]>("scholera:modules:large-course-v2", LARGE_COURSE_MODULES);
  const [simulateUploadFailure, setSimulateUploadFailure] = useState(false);
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([1]));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "" });
  const [deleteTarget, setDeleteTarget] = useState<Module | null>(null);
  const [resourceDeleteTarget, setResourceDeleteTarget] = useState<{ moduleId: number; resource: Resource } | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{ moduleTitle: string; resource: Resource; liveUrl?: string } | null>(null);
  const [uploadedUrls, setUploadedUrls] = useState<Record<number, string>>({});
  const [uploadTarget, setUploadTarget] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const isProfessor = role === "Professor";
  const activeFilter = !isProfessor && filter === "Draft" ? "All" : filter;

  const { totalResources, publishedCount } = useMemo(() => {
    let resources = 0, published = 0;
    for (const m of modules) {
      resources += m.resources.length;
      if (m.status === "Published") published++;
    }
    return { totalResources: resources, publishedCount: published };
  }, [modules]);

  const visibleModules = useMemo(() => {
    const query = search.trim().toLowerCase();
    return modules.filter((mod) => {
      if (!isProfessor && mod.status !== "Published") return false;
      if (activeFilter !== "All" && mod.status !== activeFilter) return false;
      if (!query) return true;
      return (
        mod.title.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.resources.some((r) => r.name.toLowerCase().includes(query))
      );
    });
  }, [modules, search, activeFilter, isProfessor]);

  const allVisibleExpanded = visibleModules.length > 0 && visibleModules.every((m) => expanded.has(m.id));
  const studentCount = modules.length >= 15 ? 200 : modules.length === 0 ? 0 : 24;

  const revokeUrlsForIds = useCallback((ids: number[]) => {
    setUploadedUrls((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of ids) {
        if (next[id]) {
          URL.revokeObjectURL(next[id]);
          delete next[id];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const applyPreset = (preset: "large" | "starter" | "empty") => {
    setUploadedUrls((prev) => {
      Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
      return {};
    });
    setModules(preset === "large" ? LARGE_COURSE_MODULES : preset === "starter" ? STARTER_MODULES : []);
    setExpanded(preset === "large" ? new Set([1]) : preset === "starter" ? new Set([1, 2]) : new Set());
    setSearch("");
    setFilter("All");
    setFeedback(null);
    setUploadTarget(null);
    setPreviewTarget(null);
    setSimulateUploadFailure(false);
  };

  const toggleAllVisible = () => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (allVisibleExpanded) visibleModules.forEach((m) => next.delete(m.id));
      else visibleModules.forEach((m) => next.add(m.id));
      return next;
    });
  };

  const toggleModule = useCallback((id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) return;
    const id = Date.now();
    setModules((prev) => [...prev, { id, title, description: draft.description.trim() || "New course module.", status: "Draft", resources: [] }]);
    setExpanded((prev) => new Set(prev).add(id));
    setDraft({ title: "", description: "" });
    setShowCreate(false);
    setFilter("All");
    setSearch("");
  };

  const publishModule = useCallback((id: number) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, status: "Published" } : m)));
  }, [setModules]);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const removedIds = deleteTarget.resources.map((r) => r.id);
    if (removedIds.length > 0) revokeUrlsForIds(removedIds);
    setModules((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    setExpanded((prev) => {
      if (!prev.has(deleteTarget.id)) return prev;
      const next = new Set(prev);
      next.delete(deleteTarget.id);
      return next;
    });
    if (previewTarget && removedIds.includes(previewTarget.resource.id)) setPreviewTarget(null);
    setFeedback({ kind: "success", text: `"${deleteTarget.title}" deleted.` });
    setDeleteTarget(null);
  };

  const confirmResourceDelete = () => {
    if (!resourceDeleteTarget) return;
    const { moduleId, resource } = resourceDeleteTarget;
    revokeUrlsForIds([resource.id]);
    setModules((prev) => prev.map((m) => (m.id === moduleId ? { ...m, resources: m.resources.filter((r) => r.id !== resource.id) } : m)));
    if (previewTarget?.resource.id === resource.id) setPreviewTarget(null);
    setFeedback({ kind: "success", text: `"${resource.name}" deleted successfully.` });
    setResourceDeleteTarget(null);
  };

  const openUpload = useCallback((id: number) => {
    setUploadTarget(id);
    setFeedback(null);
    fileInput.current?.click();
  }, []);

  const openPreview = useCallback((moduleTitle: string, resource: Resource) => {
    setPreviewTarget({ moduleTitle, resource, liveUrl: uploadedUrls[resource.id] });
  }, [uploadedUrls]);

  const handleRequestResourceDelete = useCallback((moduleId: number, resource: Resource) => {
    setResourceDeleteTarget({ moduleId, resource });
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadTarget === null) return;

    if (file.size > MAX_FILE_BYTES) {
      return setFeedback({ kind: "error", text: "File exceeds 20 MB. Choose a smaller file and retry." });
    }
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTS.has(ext)) {
      return setFeedback({ kind: "error", text: "Unsupported file type. Upload PDF, PPT, DOC or video files." });
    }
    if (simulateUploadFailure) {
      setSimulateUploadFailure(false);
      return setFeedback({
        kind: "error",
        text: `Couldn't upload "${file.name}" due to a temporary connection issue. Your existing course materials are safe. Please retry.`,
      });
    }

    const resource = buildUploadedResource(file, ext);
    const objectUrl = URL.createObjectURL(file);
    setUploadedUrls((prev) => ({ ...prev, [resource.id]: objectUrl }));
    setModules((prev) => prev.map((m) => (m.id === uploadTarget ? { ...m, resources: [...m.resources, resource] } : m)));
    setFeedback({ kind: "success", text: `${file.name} uploaded successfully.` });
  };

  const stats = [
    { label: "Total modules", value: modules.length, icon: Layers3 },
    { label: "Learning materials", value: totalResources, icon: FileText },
    { label: "Published modules", value: publishedCount, icon: Eye },
  ];

  return (
    <AppShell
      activeNav="modules"
      breadcrumb="Workspace / Courses / Modules"
      role={role}
      onRoleChange={(nextRole) => {
        setRole(nextRole);
        if (nextRole === "Student") {
          setShowCreate(false);
          setDeleteTarget(null);
          setResourceDeleteTarget(null);
        }
      }}
      showNotificationDot
    >
      <section className="page-content">
        <div className="module-back">
          <Link href="/"><ArrowLeft size={15} aria-hidden="true" /> Back to overview</Link>
        </div>

        <div className="modules-title-row">
          <div>
            <span className="eyebrow">COURSE MANAGEMENT</span>
            <h1>Course Modules</h1>
            <p>Organize learning materials and keep your course structured.</p>
          </div>
          {isProfessor && (
            <button type="button" className="module-primary-button" onClick={() => setShowCreate(true)}>
              <Plus size={17} aria-hidden="true" /> Create module
            </button>
          )}
        </div>

        <section className="module-course-banner">
          <div className="module-course-icon" aria-hidden="true"><GraduationCap size={27} /></div>
          <div className="module-course-info">
            <span>SELECTED COURSE</span>
            <h2>User Interface Design</h2>
            <p>DESIGN 204 <span>•</span> Semester 2 <span>•</span> 2026</p>
          </div>
          <div className="module-course-meta">
            <div><strong>{modules.length}</strong><span>Modules</span></div>
            <div><strong>{totalResources}</strong><span>Materials</span></div>
            <div><strong>{studentCount}</strong><span>Students</span></div>
          </div>
        </section>

        {isProfessor && (
          <div className="simulation-bar" role="region" aria-label="Course scale presets">
            <span className="simulation-label">Course simulation:</span>
            <div className="simulation-pills">
              <button type="button" className={modules.length >= 15 ? "sim-active" : undefined} onClick={() => applyPreset("large")}>
                Large Course (16 · 108)
              </button>
              <button
                type="button"
                className={modules.length === STARTER_MODULES.length && totalResources <= 10 ? "sim-active" : undefined}
                onClick={() => applyPreset("starter")}
              >
                Starter (5 · 7)
              </button>
              <button type="button" className={modules.length === 0 ? "sim-active" : undefined} onClick={() => applyPreset("empty")}>
                Empty Course (0)
              </button>
              <button
                type="button"
                className={`failure-simulation-button ${simulateUploadFailure ? "failure-simulation-active" : ""}`}
                aria-pressed={simulateUploadFailure}
                onClick={() => {
                  setSimulateUploadFailure((prev) => !prev);
                  setFeedback(null);
                }}
              >
                {simulateUploadFailure ? "Failure simulation ON" : "Test upload failure"}
              </button>
            </div>
          </div>
        )}

        <section className="module-stats" aria-label="Module statistics">
          {stats.map(({ label, value, icon: Icon }) => (
            <div className="module-stat-card" key={label}>
              <div className="module-stat-icon" aria-hidden="true"><Icon size={19} /></div>
              <div><strong>{value}</strong><span>{label}</span></div>
            </div>
          ))}
        </section>

        <div className="modules-toolbar">
          <div><h2>All modules</h2><p>Explore course content, one module at a time.</p></div>
          <div className="module-filters">
            <label className="module-search">
              <Search size={17} aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search modules or materials..."
                aria-label="Search modules or materials"
              />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </label>
            <label className="module-filter-select">
              <select value={activeFilter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Filter modules by status">
                <option value="All">All modules</option>
                <option value="Published">Published</option>
                {isProfessor && <option value="Draft">Drafts</option>}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
            {visibleModules.length > 0 && (
              <button type="button" className="expand-all-button" onClick={toggleAllVisible}>
                {allVisibleExpanded ? "Collapse all" : "Expand all"}
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div className={`upload-feedback ${feedback.kind === "success" ? "success-feedback" : "error-feedback"}`} role="status">
            {feedback.kind === "success" ? <Check size={17} aria-hidden="true" /> : <AlertCircle size={17} aria-hidden="true" />}
            <span>{feedback.text}</span>
            {feedback.kind === "error" && uploadTarget !== null && (
              <button type="button" className="retry-button" onClick={() => openUpload(uploadTarget)}>
                <RotateCcw size={13} aria-hidden="true" /> Retry
              </button>
            )}
            <button type="button" className="dismiss-feedback" onClick={() => setFeedback(null)} aria-label="Dismiss">
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="module-list">
          {modules.length === 0 ? (
            <div className="module-empty">
              <div aria-hidden="true"><FolderOpen size={30} /></div>
              <h3>No modules in this course yet</h3>
              <p>
                {isProfessor
                  ? "Start structuring your semester by creating a module or loading the 16-week course simulation."
                  : "Your instructor hasn't published any modules yet."}
              </p>
              {isProfessor && (
                <div className="empty-actions">
                  <button type="button" className="module-primary-button" onClick={() => setShowCreate(true)}>
                    <Plus size={15} aria-hidden="true" /> Create first module
                  </button>
                  <button type="button" className="empty-secondary" onClick={() => applyPreset("large")}>
                    Load Large Course (16)
                  </button>
                </div>
              )}
            </div>
          ) : visibleModules.length === 0 ? (
            <div className="module-empty">
              <div aria-hidden="true"><FolderOpen size={30} /></div>
              <h3>{!isProfessor && !search.trim() && activeFilter === "All" ? "No published modules yet" : "No modules found"}</h3>
              <p>
                {!isProfessor && !search.trim() && activeFilter === "All"
                  ? "Your instructor hasn't published any modules yet."
                  : "Try changing your search or filter to find course content."}
              </p>
              {(search.trim() || activeFilter !== "All") && (
                <button type="button" onClick={() => { setSearch(""); setFilter("All"); }}>Clear filters</button>
              )}
            </div>
          ) : (
            visibleModules.map((mod, idx) => (
              <ModuleCard
                key={mod.id}
                mod={mod}
                index={idx}
                isOpen={expanded.has(mod.id)}
                isProfessor={isProfessor}
                onToggle={toggleModule}
                onDeleteModule={setDeleteTarget}
                onUpload={openUpload}
                onPublish={publishModule}
                onPreviewResource={openPreview}
                onDeleteResource={handleRequestResourceDelete}
              />
            ))
          )}
        </div>

        <input ref={fileInput} type="file" hidden accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4,.mov" onChange={handleFileChange} />

        <div className="modules-footer-note">
          <span><Check size={15} aria-hidden="true" /> Your course content is organized and ready to explore.</span>
          <span>Showing {visibleModules.length} of {modules.length} modules · {totalResources} materials</span>
        </div>
      </section>

      {showCreate && (
        <div
          className="module-modal-backdrop"
          onClick={() => setShowCreate(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowCreate(false)}
        >
          <form
            className="module-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-module-title"
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">COURSE CONTENT</span>
                <h2 id="create-module-title">Create a new module</h2>
                <p>Add a new learning section to your course.</p>
              </div>
              <button type="button" onClick={() => setShowCreate(false)} aria-label="Close modal">
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <label className="modal-field">
              Module title
              <input
                autoFocus
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Introduction to Design"
              />
            </label>
            <label className="modal-field">
              Description
              <textarea
                value={draft.description}
                onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="What will students learn in this module?"
                rows={4}
              />
            </label>
            <div className="modal-note"><AlertCircle size={16} aria-hidden="true" />New modules are saved as drafts until you publish them.</div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="module-primary-button" disabled={!draft.title.trim()}>
                <Plus size={16} aria-hidden="true" /> Create module
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          idPrefix="delete-module"
          title="Delete module?"
          itemName={deleteTarget.title}
          confirmLabel="Delete module"
          warning={`This will permanently delete this module${
            deleteTarget.resources.length > 0
              ? ` and its ${deleteTarget.resources.length} learning material${deleteTarget.resources.length > 1 ? "s" : ""}`
              : ""
          }. This action cannot be undone.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {resourceDeleteTarget && (
        <ConfirmDeleteModal
          idPrefix="delete-resource"
          title="Delete material?"
          itemName={resourceDeleteTarget.resource.name}
          confirmLabel="Delete material"
          warning="This material will be removed from this module. This action cannot be undone."
          onCancel={() => setResourceDeleteTarget(null)}
          onConfirm={confirmResourceDelete}
        />
      )}

      {previewTarget && (
        <ResourcePreviewModal
          key={previewTarget.resource.id}
          moduleTitle={previewTarget.moduleTitle}
          resource={previewTarget.resource}
          liveUrl={previewTarget.liveUrl}
          isProfessor={isProfessor}
          onClose={() => setPreviewTarget(null)}
        />
      )}
    </AppShell>
  );
}
