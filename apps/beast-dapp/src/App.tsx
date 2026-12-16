
import { useState } from "react";

type NavigationSection =
  | "dashboard"
  | "members"
  | "lucr"
  | "governance"
  | "resident-services"
  | "administration";

const navigation: {
  id: NavigationSection;
  label: string;
  description: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "BEAST 3.0 operational overview"
  },
  {
    id: "members",
    label: "Member Services",
    description: "Membership and account services"
  },
  {
    id: "lucr",
    label: "LUCR Ecosystem",
    description: "Token and blockchain interfaces"
  },
  {
    id: "governance",
    label: "DAO Governance",
    description: "Proposals and governance participation"
  },
  {
    id: "resident-services",
    label: "Resident Services",
    description: "Resource coordination and navigation"
  },
  {
    id: "administration",
    label: "Executive Administration",
    description: "Administrative oversight and operations"
  }
];

export default function App() {
  const [activeSection, setActiveSection] =
    useState<NavigationSection>("dashboard");

  const activePage = navigation.find(
    (item) => item.id === activeSection
  );

  return (
    <div className="beast-app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">B3</span>
          <div>
            <h1>BEAST 3.0</h1>
            <p>Building a Higher Standard of Wellbeing</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-indicator" />
          Application Interface
        </div>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <h2>Platform Navigation</h2>

          <nav aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  activeSection === item.id
                    ? "nav-item active"
                    : "nav-item"
                }
                onClick={() => setActiveSection(item.id)}
                aria-current={
                  activeSection === item.id ? "page" : undefined
                }
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <span>BEAST SYSTEM 3.0</span>
            <small>Digital Governance Platform</small>
          </div>
        </aside>

        <main className="main-content">
          <section className="welcome-section">
            <span className="eyebrow">BEAST 3.0 ECOSYSTEM</span>

            <h2>
              {activePage?.label}
            </h2>

            <p>
              {activePage?.description}
            </p>
          </section>

          <section className="dashboard-grid">
            <article className="platform-card">
              <h3>Member Infrastructure</h3>
              <p>
                Unified membership and account service architecture.
              </p>
            </article>

            <article className="platform-card">
              <h3>LUCR Infrastructure</h3>
              <p>
                Digital token and Ethereum ecosystem integration.
              </p>
            </article>

            <article className="platform-card">
              <h3>DAO Governance</h3>
              <p>
                Governance participation and decision workflows.
              </p>
            </article>

            <article className="platform-card">
              <h3>Resident Services</h3>
              <p>
                Resource coordination and public-benefit navigation.
              </p>
            </article>

            <article className="platform-card">
              <h3>Executive Administration</h3>
              <p>
                Operational management and administrative oversight.
              </p>
            </article>

            <article className="platform-card">
              <h3>Platform Accountability</h3>
              <p>
                Audit visibility and transparent operational records.
              </p>
            </article>
          </section>

          <footer className="app-footer">
            BEAST 3.0 | New World Order Health And WellBeing
            Ministries DAO, LLC
          </footer>
        </main>
      </div>
    </div>
  );
}
