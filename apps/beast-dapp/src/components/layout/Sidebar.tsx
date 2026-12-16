
import React from "react";

export type SidebarSection =
  | "dashboard"
  | "members"
  | "lucr"
  | "governance"
  | "resident-services"
  | "administration";

interface SidebarProps {
  activeSection: SidebarSection;
  onNavigate: (section: SidebarSection) => void;
  collapsed?: boolean;
}

const sidebarItems: {
  id: SidebarSection;
  label: string;
  icon: string;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "members", label: "Members", icon: "♙" },
  { id: "lucr", label: "LUCR Token", icon: "◈" },
  { id: "governance", label: "Governance", icon: "⚖" },
  {
    id: "resident-services",
    label: "Resident Services",
    icon: "♡",
  },
  {
    id: "administration",
    label: "Administration",
    icon: "⚙",
  },
];

export function Sidebar({
  activeSection,
  onNavigate,
  collapsed = false,
}: SidebarProps) {
  return (
    <aside
      className={`app-sidebar ${collapsed ? "collapsed" : ""}`}
      aria-label="BEAST platform sidebar"
    >
      <div className="sidebar-heading">
        {!collapsed && "PLATFORM NAVIGATION"}
      </div>

      <nav aria-label="Platform sections">
        {sidebarItems.map((item) => {
          const active = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.label : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>

              {!collapsed && (
                <span className="nav-item-label">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="sidebar-footer">
          <span>BEAST SYSTEM</span>
          <strong>VERSION 3.0</strong>
        </div>
      )}
    </aside>
  );
}
