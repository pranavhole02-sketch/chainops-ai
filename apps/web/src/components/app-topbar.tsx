"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bell, Command, Menu, Moon, Search, Shield, Sun, X } from "lucide-react";

import { LiveStatusIndicator } from "@/components/live-status-indicator";

const searchItems = [
  { label: "Command Center", href: "/app/command-center", detail: "Health, wallet risk, live monitors" },
  { label: "Wallet Risk Monitor", href: "/app/wallets", detail: "Watched wallets and risk reasons" },
  { label: "Incident Board", href: "/app/incidents", detail: "Open investigations and timelines" },
  { label: "AI Copilot", href: "/app/copilot", detail: "Ask evidence-backed operations questions" },
  { label: "Alert Rules", href: "/app/alerts", detail: "Thresholds and test delivery" },
  { label: "Automation Builder", href: "/app/automations", detail: "Approval-safe response workflows" },
  { label: "Knowledge Base", href: "/app/docs", detail: "Runbooks and indexed documents" },
  { label: "Billing", href: "/app/billing", detail: "Crypto invoices and usage limits" },
  { label: "Workspace Settings", href: "/app/settings", detail: "Members, retention, and channels" },
  { label: "Admin Diagnostics", href: "/app/admin", detail: "System checks and failed jobs" }
];

const mobileNavItems = searchItems.slice(0, 7);

const notifications = [
  "RPC latency alert delivery queued",
  "Treasury wallet sync finished",
  "AI runbook draft awaiting approval"
];

export function AppTopbar({ live }: { live: boolean }) {
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return [];
    }
    return searchItems.filter((item) =>
      `${item.label} ${item.detail}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex h-10 w-10 items-center justify-center rounded bg-teal-700 text-white lg:hidden" aria-label="Home">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900 lg:hidden"
          aria-label="Open navigation"
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
        </button>
        <div className="relative hidden min-w-0 flex-1 md:block">
          <div className="flex h-10 items-center gap-2 rounded border border-neutral-300 bg-neutral-50 px-3 text-sm text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <input
              aria-label="Global search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-neutral-900 outline-none placeholder:text-neutral-500 dark:text-neutral-100"
              placeholder="Search wallets, incidents, runbooks, alerts"
            />
            <kbd className="ml-auto rounded border border-neutral-300 px-1.5 py-0.5 text-xs dark:border-neutral-700">
              <Command className="inline h-3 w-3" aria-hidden="true" /> K
            </kbd>
          </div>
          {results.length > 0 ? (
            <div className="absolute left-0 right-0 top-12 z-30 rounded-lg border border-line bg-white p-2 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
              {results.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setQuery("")}
                  className="block rounded px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900"
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">{item.detail}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
        <div className="md:hidden">
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        </div>
        <LiveStatusIndicator live={live} />
        <div className="relative">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            aria-label="Notifications"
            onClick={() => setNotificationsOpen((open) => !open)}
          >
          <Bell className="h-4 w-4" aria-hidden="true" />
          </button>
          {notificationsOpen ? (
            <div className="absolute right-0 top-12 z-30 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-line bg-white p-4 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
              <h2 className="text-sm font-semibold">Notification Center</h2>
              <div className="mt-3 space-y-2">
                {notifications.map((notification) => (
                  <div key={notification} className="rounded border border-neutral-200 p-3 text-sm dark:border-neutral-800">
                    {notification}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
          aria-label="Theme"
          onClick={() => setDarkMode((enabled) => !enabled)}
        >
          {darkMode ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {mobileNavOpen ? (
        <nav className="mt-3 grid gap-2 rounded-lg border border-line bg-white p-2 dark:border-neutral-800 dark:bg-neutral-950 lg:hidden">
          {mobileNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileNavOpen(false)}
              className="rounded px-3 py-2 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
