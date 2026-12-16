
import React from "react";

export type AppSection =
  | "dashboard"
  | "members"
  | "lucr"
  | "governance"
  | "resident-services"
  | "administration";

interface AppShellProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  children: React.ReactNode;
}

const navigationItems: {
  id: AppSection;
  label: string;
  description: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Platform overview",
  },
  {
    id: "members",
    label: "Members",
    description: "Membership services",
  },
  {
    id: "lucr",
    label: "LUCR",
    description: "Token information",
  },
  {
    id: "governance",
    label: "Governance",
    description: "DAO participation",
  },
  {
    id: "resident-services",
    label: "Resident Services",
    description: "Community resources",
  },
  {
    id: "administration",
    label: "Administration",
    description: "Platform oversight",
  },
];

export function AppShell({
  activeSection,
  onNavigate,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <div className="app-brand-mark">B3</div>
          <div>
            <h1>BEAST 3.0</h1>
            <p>Building a Higher Standard of Wellbeing</p>
          </div>
        </div>

        <div className="app-header-status">
          <span className="status-indicator" />
          <span>Application Interface</span>
        </div>
      </header>

      <div className="app-layout">
        <aside className="app-sidebar">
          <div className="sidebar-heading">
            PLATFORM NAVIGATION
          </div>

          <nav aria-label="Main navigation">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  activeSection === item.id
                    ? "nav-item active"
                    : "nav-item"
                }
                aria-current={
                  activeSection === item.id ? "page" : undefined
                }
                onClick={() => onNavigate(item.id)}
              >
                <span className="nav-item-label">
                  {item.label}
                </span>
                <span className="nav-item-description">
                  {item.description}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="app-main">
          <div className="app-content">{children}</div>

          <footer className="app-footer">
            <span>BEAST System 3.0</span>
            <span>New World Order Health And WellBeing Ministries DAO, LLC</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
