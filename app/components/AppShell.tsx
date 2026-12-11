"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  CalendarDays,
  FolderOpen,
  GraduationCap,
  Layers3,
  LayoutDashboard,
  Megaphone,
  MoreHorizontal,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type Role = "Professor" | "Student";

type NavItem = {
  label: string;
  icon: LucideIcon;
  href?: string;
  key?: "overview" | "modules" | "announcements";
};

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Overview", icon: LayoutDashboard, href: "/", key: "overview" },
  { label: "My Courses", icon: BookOpen },
  { label: "Modules", icon: Layers3, href: "/modules", key: "modules" },
  { label: "Announcements", icon: Megaphone, href: "/announcements", key: "announcements" },
  { label: "Calendar", icon: CalendarDays },
  { label: "Resources", icon: FolderOpen },
];

type AppShellProps = {
  activeNav: "overview" | "modules" | "announcements";
  breadcrumb: string;
  role: Role;
  onRoleChange: (role: Role) => void;
  announcementCount?: number;
  showNotificationDot?: boolean;
  children: ReactNode;
};

export function AppShell({
  activeNav,
  breadcrumb,
  role,
  onRoleChange,
  announcementCount = 4,
  showNotificationDot = false,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <div className="brand-icon" aria-hidden="true">
            <GraduationCap size={23} />
          </div>
          <span>
            scholera<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-list" aria-label="Workspace navigation">
          {NAV_ITEMS.map(({ label, icon: Icon, href, key }) => {
            const isActive = key === activeNav;
            const inner = (
              <>
                <Icon size={19} aria-hidden="true" />
                <span className="nav-label">{label}</span>
                {key === "announcements" && announcementCount > 0 && (
                  <span className="nav-count">{announcementCount}</span>
                )}
              </>
            );
            const className = `nav-item ${isActive ? "active" : ""}`;

            return href ? (
              <Link
                key={label}
                href={href}
                className={className}
                aria-current={isActive ? "page" : undefined}
              >
                {inner}
              </Link>
            ) : (
              <button key={label} type="button" className={className}>
                {inner}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button type="button" className="nav-item">
            <Settings size={19} aria-hidden="true" />
            <span className="nav-label">Settings</span>
          </button>

          <div className="profile">
            <div className="avatar" aria-hidden="true">
              KD
            </div>
            <div className="profile-info">
              <strong>Khilesh Dhuria</strong>
              <span>{role} Account</span>
            </div>
            <MoreHorizontal size={19} aria-hidden="true" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="breadcrumb">{breadcrumb}</span>

          <div className="top-actions">
            <div className="role-switch" role="group" aria-label="View mode">
              {(["Professor", "Student"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={role === mode ? "role-active" : ""}
                  onClick={() => onRoleChange(mode)}
                >
                  {mode === "Student" ? "Student Preview" : mode}
                </button>
              ))}
            </div>

            <button type="button" className="icon-button" aria-label="Notifications">
              <Bell size={19} aria-hidden="true" />
              {showNotificationDot && (
                <span className="notification-dot" aria-hidden="true" />
              )}
            </button>

            <div className="top-avatar" aria-label="Khilesh Dhuria">
              KD
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
