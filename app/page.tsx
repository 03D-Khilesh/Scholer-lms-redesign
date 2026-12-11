"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Clock3,
  FileText,
  FileVideo,
  GraduationCap,
  Layers3,
  Users,
} from "lucide-react";
import { AppShell, type Role } from "./components/AppShell";
import { ResourcePreviewModal } from "./components/ResourcePreviewModal";
import { LARGE_COURSE_MODULES, type Module, type Resource } from "./lib/course-datasets";
import { usePersistedState } from "./lib/use-persisted-state";

const COURSES = [
  { name: "User Interface Design", code: "DESIGN 204", progress: 78, color: "#2864d8" },
  { name: "Frontend Development", code: "CS 302", progress: 56, color: "#16a085" },
  { name: "Product Management", code: "PM 101", progress: 32, color: "#d28a32" },
] as const;

const RECENT_ANNOUNCEMENTS = [
  { id: 1, title: "New design assignment uploaded", meta: "UI Design · Professor Sarah", time: "2 hours ago", unread: true },
  { id: 2, title: "Upcoming project submission", meta: "Frontend Development · Course update", time: "Yesterday", unread: false },
] as const;

export default function OverviewPage() {
  const [role, setRole] = usePersistedState<Role>("scholera:role", "Professor");
  const [modules] = usePersistedState<Module[]>("scholera:modules:large-course-v2", LARGE_COURSE_MODULES);
  const [previewTarget, setPreviewTarget] = useState<{ moduleTitle: string; resource: Resource } | null>(null);

  const isProfessor = role === "Professor";

  const { visibleModulesCount, visibleMaterialsCount, publishedCount, recentMaterials } = useMemo(() => {
    let modCount = 0;
    let matCount = 0;
    let published = 0;
    const recent: { moduleTitle: string; resource: Resource }[] = [];

    for (const mod of modules) {
      if (mod.status === "Published") published++;
      if (!isProfessor && mod.status !== "Published") continue;
      modCount++;
      matCount += mod.resources.length;
      if (recent.length < 3) {
        for (const res of mod.resources) {
          recent.push({ moduleTitle: mod.title, resource: res });
          if (recent.length >= 3) break;
        }
      }
    }
    return { visibleModulesCount: modCount, visibleMaterialsCount: matCount, publishedCount: published, recentMaterials: recent };
  }, [modules, isProfessor]);

  const studentCount = modules.length >= 15 ? 200 : modules.length === 0 ? 0 : 24;
  const designProgress = modules.length === 0 ? 0 : Math.round((publishedCount / modules.length) * 100);

  const stats = [
    { label: "Active Courses", value: String(COURSES.length).padStart(2, "0"), note: "Currently enrolled", icon: BookOpen },
    { label: isProfessor ? "Total Modules" : "Published Modules", value: String(visibleModulesCount).padStart(2, "0"), note: "Across DESIGN 204", icon: Layers3 },
    { label: "Learning Materials", value: String(visibleMaterialsCount).padStart(2, "0"), note: "Slides, guides & videos", icon: FileText },
    { label: "Enrolled Students", value: String(studentCount).padStart(2, "0"), note: "DESIGN 204 cohort", icon: Users },
  ];

  return (
    <AppShell
      activeNav="overview"
      breadcrumb="Workspace / Overview"
      role={role}
      onRoleChange={setRole}
      showNotificationDot
    >
      <section className="page-content">
        <div className="welcome-row">
          <div>
            <span className="eyebrow">SCHOLERA WORKSPACE · {isProfessor ? "INSTRUCTOR" : "STUDENT"} VIEW</span>
            <h1>Good day, Khilesh</h1>
            <p>
              {isProfessor
                ? "Manage your semester modules, materials, and student updates in one place."
                : "Here's what's happening with your learning today."}
            </p>
          </div>

          <Link href="/modules" className="course-select">
            <span className="course-select-label">DESIGN 204 · User Interface Design</span>
            <ChevronDown size={16} aria-hidden="true" />
          </Link>
        </div>

        <section className="hero-banner">
          <div className="hero-copy">
            <span className="hero-tag">YOUR LEARNING SPACE</span>
            <h2>Make every day<br />a step forward.</h2>
            <p>
              {isProfessor
                ? `Manage ${visibleModulesCount} modules, ${visibleMaterialsCount} resources, and ${studentCount} enrolled students.`
                : "Stay focused, keep exploring, and make progress towards your learning goals."}
            </p>
            <Link href="/modules" className="hero-button">
              {isProfessor ? "Manage modules" : "Explore modules"} <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-icon"><GraduationCap size={48} /></div>
          </div>
        </section>

        <section className="stats-grid" aria-label="Overview statistics">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <article className="stat-card" key={label}>
              <div className="stat-icon" aria-hidden="true"><Icon size={20} /></div>
              <h3>{value}</h3>
              <strong>{label}</strong>
              <span>{note}</span>
            </article>
          ))}
        </section>

        <div className="section-heading">
          <div>
            <h2>{isProfessor ? "Active courses" : "Continue learning"}</h2>
            <p>Jump straight into course modules and resources.</p>
          </div>
          <Link href="/modules" className="text-link">
            Open modules <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <section className="course-grid" aria-label="Courses">
          {COURSES.map((course) => {
            const isDesignCourse = course.code === "DESIGN 204";
            const progress = isDesignCourse ? designProgress : course.progress;
            return (
              <article className="course-card" key={course.code}>
                <div className="course-top">
                  <span>{course.code}</span>
                  <span>{isDesignCourse ? `${visibleModulesCount} modules · ${studentCount} students` : "Active"}</span>
                </div>
                <h3>{course.name}</h3>
                <div className="progress-info">
                  <span>{isDesignCourse ? "Published progress" : "Course progress"}</span>
                  <strong>{progress}%</strong>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${course.name} progress`}
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div style={{ width: `${progress}%`, backgroundColor: course.color }} />
                </div>
                <Link href="/modules" className="continue-button">
                  {isProfessor ? "Open course modules" : "Continue learning"} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </section>

        <div className="bottom-grid">
          <section className="content-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent materials</h2>
                <p>Latest resources from DESIGN 204.</p>
              </div>
              <Link href="/modules" className="text-link">
                See all <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {recentMaterials.length === 0 ? (
              <div className="resource-empty">
                <span>No materials available yet.</span>
              </div>
            ) : (
              recentMaterials.map(({ moduleTitle, resource }) => (
                <div className="material-row" key={resource.id}>
                  <div className="material-icon" aria-hidden="true">
                    {resource.type === "Video" ? <FileVideo size={20} /> : <FileText size={20} />}
                  </div>
                  <div className="material-info">
                    <strong>{resource.name}</strong>
                    <span>{resource.type} · {resource.size}</span>
                  </div>
                  <button
                    type="button"
                    className="download-button"
                    onClick={() => setPreviewTarget({ moduleTitle, resource })}
                  >
                    {isProfessor ? "Preview" : "Open"}
                  </button>
                </div>
              ))
            )}
          </section>

          <section className="content-panel announcement-panel">
            <div className="panel-heading">
              <div>
                <h2>Announcements</h2>
                <p>Latest course updates.</p>
              </div>
              <Link href="/announcements" className="text-link">
                View all <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {RECENT_ANNOUNCEMENTS.map((item) => (
              <div className="announcement-item" key={item.id}>
                <div className={`announcement-dot ${item.unread ? "" : "muted"}`} aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.meta}</p>
                  <span><Clock3 size={13} aria-hidden="true" /> {item.time}</span>
                </div>
              </div>
            ))}
          </section>
        </div>
      </section>

      {previewTarget && (
        <ResourcePreviewModal
          key={previewTarget.resource.id}
          moduleTitle={previewTarget.moduleTitle}
          resource={previewTarget.resource}
          isProfessor={isProfessor}
          onClose={() => setPreviewTarget(null)}
        />
      )}
    </AppShell>
  );
}
