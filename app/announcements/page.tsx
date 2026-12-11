"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  Eye,
  FileText,
  Megaphone,
  MoreHorizontal,
  Pin,
  PinOff,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { AppShell, type Role } from "../components/AppShell";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import { usePersistedState } from "../lib/use-persisted-state";

type Status = "Published" | "Draft" | "Scheduled";

type Announcement = {
  id: number;
  title: string;
  message: string;
  course: string;
  author: string;
  date: string;
  status: Status;
  unread: boolean;
  pinned: boolean;
  audience: string;
};

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: "New design assignment uploaded",
    message: "Your next UI design assignment is now available. Review the brief carefully and submit your work before the deadline.",
    course: "User Interface Design",
    author: "Professor Sarah",
    date: "Today · 10:30 AM",
    status: "Published",
    unread: true,
    pinned: true,
    audience: "All students",
  },
  {
    id: 2,
    title: "Upcoming project submission",
    message: "A reminder that the frontend development project submission is approaching. Please check your project requirements.",
    course: "Frontend Development",
    author: "Professor James",
    date: "Yesterday · 2:15 PM",
    status: "Published",
    unread: true,
    pinned: false,
    audience: "All students",
  },
  {
    id: 3,
    title: "Updated course reading materials",
    message: "The latest reading materials have been added to Module 03. You can now access the updated resources.",
    course: "User Interface Design",
    author: "Professor Sarah",
    date: "Dec 09 · 11:00 AM",
    status: "Published",
    unread: false,
    pinned: false,
    audience: "All students",
  },
  {
    id: 4,
    title: "Mid-semester assessment details",
    message: "Assessment details and preparation guidelines will be shared with the class shortly.",
    course: "Product Management",
    author: "Professor David",
    date: "Dec 08 · 9:00 AM",
    status: "Draft",
    unread: false,
    pinned: false,
    audience: "All students",
  },
  {
    id: 5,
    title: "Design workshop reminder",
    message: "Join the upcoming design workshop to explore practical design system workflows.",
    course: "User Interface Design",
    author: "Professor Sarah",
    date: "Dec 16 · 9:00 AM",
    status: "Scheduled",
    unread: false,
    pinned: false,
    audience: "All students",
  },
];

const INITIAL_FORM = {
  title: "",
  message: "",
  course: "User Interface Design",
  audience: "All students",
  publishMode: "now" as "now" | "schedule" | "draft",
  scheduledDate: "",
};

export default function AnnouncementsPage() {
  const [role, setRole] = usePersistedState<Role>("scholera:role", "Professor");
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showComposer, setShowComposer] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  const isProfessor = role === "Professor";

  const { unreadCount, publishedCount, scheduledCount } = useMemo(() => {
    let unread = 0, published = 0, scheduled = 0;
    for (const item of announcements) {
      if (item.status === "Published") {
        published++;
        if (item.unread) unread++;
      } else if (item.status === "Scheduled") {
        scheduled++;
      }
    }
    return { unreadCount: unread, publishedCount: published, scheduledCount: scheduled };
  }, [announcements]);

  const visibleAnnouncements = useMemo(() => {
    const query = search.trim().toLowerCase();
    return announcements.filter((item) => {
      if (!isProfessor && item.status !== "Published") return false;
      if (filter === "Unread" && !item.unread) return false;
      if (filter !== "All" && filter !== "Unread" && item.status !== filter) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.course.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query)
      );
    });
  }, [announcements, isProfessor, filter, search]);

  const selectedAnnouncement = useMemo(
    () => (selectedId === null ? undefined : announcements.find((item) => item.id === selectedId)),
    [announcements, selectedId]
  );

  const openComposer = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setFormError("");
    setShowComposer(true);
  };

  const editAnnouncement = (item: Announcement) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      message: item.message,
      course: item.course,
      audience: item.audience,
      publishMode: item.status === "Scheduled" ? "schedule" : item.status === "Draft" ? "draft" : "now",
      scheduledDate: "",
    });
    setFormError("");
    setShowComposer(true);
  };

  const saveAnnouncement = () => {
    const cleanTitle = form.title.trim();
    const cleanMessage = form.message.trim();
    if (!cleanTitle || !cleanMessage) {
      return setFormError("Please enter both a title and announcement message.");
    }
    if (form.publishMode === "schedule" && !form.scheduledDate && editingId === null) {
      return setFormError("Please select a date and time for scheduling.");
    }

    const status: Status = form.publishMode === "draft" ? "Draft" : form.publishMode === "schedule" ? "Scheduled" : "Published";
    const date =
      form.publishMode === "schedule" && form.scheduledDate
        ? new Date(form.scheduledDate).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
        : status === "Published"
          ? "Just now"
          : "Not published";

    if (editingId !== null) {
      setAnnouncements((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, title: cleanTitle, message: cleanMessage, course: form.course, audience: form.audience, status, date }
            : item
        )
      );
    } else {
      setAnnouncements((prev) => [
        {
          id: Date.now(),
          title: cleanTitle,
          message: cleanMessage,
          course: form.course,
          author: "Khilesh Dhuria",
          date,
          status,
          unread: status === "Published",
          pinned: false,
          audience: form.audience,
        },
        ...prev,
      ]);
    }

    setShowComposer(false);
    setForm(INITIAL_FORM);
    setEditingId(null);
    setFormError("");
    setFilter("All");
    setSearch("");
  };

  const openDetails = (id: number) => {
    setSelectedId(id);
    if (!isProfessor) {
      setAnnouncements((prev) => prev.map((item) => (item.id === id ? { ...item, unread: false } : item)));
    }
  };

  const togglePin = (id: number) =>
    setAnnouncements((prev) => prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)));

  const publishDraft = (id: number) =>
    setAnnouncements((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "Published", date: "Just now", unread: true } : item))
    );

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setAnnouncements((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    if (selectedId === deleteTarget.id) setSelectedId(null);
    setDeleteTarget(null);
  };

  const statCards = [
    { label: "Published", value: publishedCount, icon: Megaphone },
    { label: "Unread updates", value: unreadCount, icon: Eye },
    { label: "Scheduled", value: scheduledCount, icon: CalendarClock },
  ];

  return (
    <AppShell
      activeNav="announcements"
      breadcrumb="Workspace / Courses / Announcements"
      role={role}
      onRoleChange={(nextRole) => {
        setRole(nextRole);
        setFilter("All");
      }}
      announcementCount={unreadCount}
    >
      <section className="page-content announcements-page">
        <div className="module-back">
          <Link href="/"><ArrowLeft size={15} aria-hidden="true" /> Back to overview</Link>
        </div>

        <div className="modules-title-row">
          <div>
            <span className="eyebrow">COURSE COMMUNICATION</span>
            <h1>Announcements</h1>
            <p>Stay connected with course updates, reminders and important news.</p>
          </div>
          {isProfessor && (
            <button type="button" className="module-primary-button" onClick={openComposer}>
              <Plus size={17} aria-hidden="true" /> Create announcement
            </button>
          )}
        </div>

        <section className="announcement-banner">
          <div className="announcement-banner-icon" aria-hidden="true"><Megaphone size={27} /></div>
          <div>
            <span>COURSE COMMUNICATION</span>
            <h2>Every update, all in one place.</h2>
            <p>Share important information and keep everyone on the same page.</p>
          </div>
          <div className="announcement-banner-decoration" aria-hidden="true"><Bell size={58} /></div>
        </section>

        <section className="announcement-stats" aria-label="Announcement statistics">
          {statCards.map(({ label, value, icon: Icon }) => (
            <div className="announcement-stat" key={label}>
              <div className="announcement-stat-icon" aria-hidden="true"><Icon size={19} /></div>
              <div><strong>{value}</strong><span>{label}</span></div>
            </div>
          ))}
        </section>

        <div className="announcement-toolbar">
          <div>
            <h2>{isProfessor ? "Manage announcements" : "Latest updates"}</h2>
            <p>{isProfessor ? "Create, organize and share course communications." : "Catch up on what's happening in your courses."}</p>
          </div>
          <label className="announcement-search">
            <Search size={17} aria-hidden="true" />
            <input placeholder="Search announcements..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
        </div>

        <div className="announcement-tabs">
          {["All", "Unread", "Published", ...(isProfessor ? ["Draft", "Scheduled"] : [])].map((tab) => (
            <button
              key={tab}
              type="button"
              className={filter === tab ? "announcement-tab active-tab" : "announcement-tab"}
              onClick={() => setFilter(tab)}
            >
              {tab}
              {tab === "Unread" && unreadCount > 0 && <span>{unreadCount}</span>}
            </button>
          ))}
        </div>

        <div className="announcement-layout">
          <section className="announcement-feed">
            {visibleAnnouncements.length === 0 ? (
              <div className="module-empty">
                <Megaphone size={30} aria-hidden="true" />
                <h3>No announcements found</h3>
                <p>Try a different search or filter.</p>
                <button type="button" onClick={() => { setSearch(""); setFilter("All"); }}>Clear filters</button>
              </div>
            ) : (
              visibleAnnouncements.map((item) => (
                <article className={`announcement-card ${item.unread && !isProfessor ? "announcement-unread" : ""}`} key={item.id}>
                  <div className="announcement-card-top">
                    <div className="announcement-author-avatar" aria-hidden="true">
                      {item.author.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </div>
                    <div className="announcement-author">
                      <strong>{item.author}</strong>
                      <span>{item.course} · {item.date}</span>
                    </div>
                    <div className={`announcement-status ${item.status.toLowerCase()}`}>{item.status}</div>
                    {item.pinned && <Pin size={16} className="pinned-icon" aria-hidden="true" />}
                  </div>

                  <button type="button" className="announcement-card-content" onClick={() => openDetails(item.id)}>
                    <span className="announcement-card-title">
                      {item.unread && !isProfessor && <span className="unread-indicator" />}
                      <span className="announcement-card-heading" role="heading" aria-level={3}>{item.title}</span>
                    </span>
                    <span className="announcement-card-summary">{item.message}</span>
                    <span className="announcement-course-tag"><BookOpen size={12} aria-hidden="true" /> {item.course}</span>
                  </button>

                  <div className="announcement-card-footer">
                    <button type="button" className="announcement-view-button" onClick={() => openDetails(item.id)}>
                      <Eye size={14} aria-hidden="true" /> View details
                    </button>

                    {isProfessor && (
                      <div className="announcement-actions">
                        <button
                          type="button"
                          className={item.pinned ? "pin-active" : undefined}
                          title={item.pinned ? "Unpin announcement" : "Pin announcement"}
                          aria-label={`${item.pinned ? "Unpin" : "Pin"} ${item.title}`}
                          aria-pressed={item.pinned}
                          onClick={() => togglePin(item.id)}
                        >
                          {item.pinned ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}
                        </button>
                        <button type="button" title="Edit announcement" aria-label="Edit announcement" onClick={() => editAnnouncement(item)}>
                          <MoreHorizontal size={18} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="delete-action"
                          title="Delete announcement"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                        {item.status === "Draft" && (
                          <button type="button" className="quick-publish" onClick={() => publishDraft(item.id)}>
                            <Send size={13} aria-hidden="true" /> Publish
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>

          <aside className="announcement-side-panel">
            <div className="announcement-side-card">
              <h3>Communication overview</h3>
              <p>Stay on top of course activity.</p>
              <div className="overview-row"><span>Published updates</span><strong>{publishedCount}</strong></div>
              <div className="overview-row"><span>Unread updates</span><strong>{unreadCount}</strong></div>
              <div className="overview-row"><span>Scheduled updates</span><strong>{scheduledCount}</strong></div>
            </div>

            <div className="announcement-side-card announcement-tip">
              <div aria-hidden="true"><AlertCircle size={19} /></div>
              <h3>Stay informed</h3>
              <p>Check announcements regularly to stay updated with important course information and upcoming activities.</p>
            </div>
          </aside>
        </div>
      </section>

      {showComposer && (
        <div
          className="module-modal-backdrop"
          onClick={() => setShowComposer(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowComposer(false)}
        >
          <div className="module-modal announcement-composer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">COURSE COMMUNICATION</span>
                <h2>{editingId ? "Edit announcement" : "Create announcement"}</h2>
                <p>Share an update with your students.</p>
              </div>
              <button type="button" onClick={() => setShowComposer(false)} aria-label="Close">
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <label className="modal-field">
              Announcement title
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Enter a clear announcement title"
              />
            </label>

            <label className="modal-field">
              Message
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Write your announcement..."
              />
            </label>

            <div className="composer-two-columns">
              <label className="modal-field">
                Course
                <select value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}>
                  <option>User Interface Design</option>
                  <option>Frontend Development</option>
                  <option>Product Management</option>
                </select>
              </label>

              <label className="modal-field">
                Audience
                <select value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}>
                  <option>All students</option>
                  <option>Selected students</option>
                  <option>Teaching assistants</option>
                </select>
              </label>
            </div>

            <div className="publish-options">
              <span>Publishing option</span>
              <div>
                {([
                  { mode: "now", label: "Publish now", icon: Send },
                  { mode: "schedule", label: "Schedule", icon: CalendarClock },
                  { mode: "draft", label: "Save draft", icon: FileText },
                ] as const).map(({ mode, label, icon: Icon }) => (
                  <button
                    key={mode}
                    type="button"
                    className={form.publishMode === mode ? "publish-option selected" : "publish-option"}
                    onClick={() => setForm((f) => ({ ...f, publishMode: mode }))}
                  >
                    <Icon size={15} aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>
            </div>

            {form.publishMode === "schedule" && (
              <label className="modal-field">
                Schedule date and time
                <input
                  type="datetime-local"
                  value={form.scheduledDate}
                  onChange={(e) => setForm((f) => ({ ...f, scheduledDate: e.target.value }))}
                  min={new Date().toISOString().slice(0, 16)}
                />
              </label>
            )}

            {formError && <div className="composer-error"><AlertCircle size={15} aria-hidden="true" /> {formError}</div>}

            <div className="modal-actions">
              <button type="button" className="modal-cancel" onClick={() => setShowComposer(false)}>Cancel</button>
              <button type="button" className="module-primary-button" onClick={saveAnnouncement}>
                {form.publishMode === "draft" ? (
                  <><Check size={15} aria-hidden="true" /> Save draft</>
                ) : form.publishMode === "schedule" ? (
                  <><CalendarClock size={15} aria-hidden="true" /> Schedule</>
                ) : (
                  <><Send size={15} aria-hidden="true" /> Publish announcement</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedAnnouncement && (
        <div
          className="module-modal-backdrop"
          onClick={() => setSelectedId(null)}
          onKeyDown={(e) => e.key === "Escape" && setSelectedId(null)}
        >
          <div className="module-modal announcement-detail-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">ANNOUNCEMENT DETAILS</span>
                <h2>{selectedAnnouncement.title}</h2>
                <p>{selectedAnnouncement.course} · {selectedAnnouncement.date}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="Close">
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <p className="detail-message">{selectedAnnouncement.message}</p>
            <div className="detail-meta">
              <span>Posted by</span><strong>{selectedAnnouncement.author}</strong>
              <span>Audience</span><strong>{selectedAnnouncement.audience}</strong>
              <span>Status</span><strong>{selectedAnnouncement.status}</strong>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel" onClick={() => setSelectedId(null)}>Close</button>
              {isProfessor && (
                <button
                  type="button"
                  className="module-primary-button"
                  onClick={() => {
                    editAnnouncement(selectedAnnouncement);
                    setSelectedId(null);
                  }}
                >
                  Edit announcement
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          idPrefix="delete-announcement"
          title="Delete announcement?"
          itemName={deleteTarget.title}
          confirmLabel="Delete announcement"
          warning={`This will permanently delete this ${deleteTarget.status.toLowerCase()} announcement from ${deleteTarget.course}. This action cannot be undone.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </AppShell>
  );
}
