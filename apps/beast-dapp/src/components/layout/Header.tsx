
import React from "react";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  displayName?: string;
  sessionStatus?: "authenticated" | "guest" | "loading";
  walletAddress?: string | null;
  onConnectWallet?: () => void;
  onDisconnectWallet?: () => void;
  onLogout?: () => void;
}

function shortenAddress(address: string): string {
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return address;
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function Header({
  title = "BEAST System 3.0",
  subtitle = "Governance and Wellbeing Platform",
  displayName,
  sessionStatus = "guest",
  walletAddress = null,
  onConnectWallet,
  onDisconnectWallet,
  onLogout,
}: HeaderProps) {
  const isAuthenticated = sessionStatus === "authenticated";
  const isLoading = sessionStatus === "loading";
  const walletConnected = Boolean(walletAddress);

  return (
    <header className="app-header">
      <div className="app-header__identity">
        <div className="app-header__brand">
          <span className="app-header__mark" aria-hidden="true">
            B3
          </span>

          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="app-header__actions">
        <div
          className="app-header__session"
          aria-live="polite"
        >
          <span
            className={`status-indicator status-indicator--${sessionStatus}`}
            aria-hidden="true"
          />

          <span>
            {isLoading
              ? "Checking session..."
              : isAuthenticated
                ? displayName || "Authenticated member"
                : "Guest access"}
          </span>
        </div>

        <div className="app-header__wallet">
          {walletConnected ? (
            <>
              <span
                className="wallet-address"
                title={walletAddress || ""}
              >
                {shortenAddress(walletAddress || "")}
              </span>

              {onDisconnectWallet && (
                <button
                  type="button"
                  className="header-button header-button--secondary"
                  onClick={onDisconnectWallet}
                >
                  Disconnect
                </button>
              )}
            </>
          ) : (
            onConnectWallet && (
              <button
                type="button"
                className="header-button header-button--primary"
                onClick={onConnectWallet}
              >
                Connect Wallet
              </button>
            )
          )}
        </div>

        {isAuthenticated && onLogout && (
          <button
            type="button"
            className="header-button header-button--logout"
            onClick={onLogout}
          >
            Sign Out
          </button>
        )}
      </div>
    </header>
  );
}
