"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";

export default function SettingsPage() {
  const [memberRole, setMemberRole] = useState("member");
  const [retention, setRetention] = useState("30");
  const [emailVerification, setEmailVerification] = useState(true);
  const [notificationChannel, setNotificationChannel] = useState("ops@chainops.ai");
  const [status, setStatus] = useState<string | null>(null);

  return (
    <>
      <PageHeader title="Workspace Settings" eyebrow="Members, roles, retention, and security" />
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Members</h2>
          <label className="mt-4 block text-sm font-medium">
            Default invite role
            <select
              value={memberRole}
              onChange={(event) => setMemberRole(event.target.value)}
              className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
            >
              <option value="viewer">Viewer</option>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </section>
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Retention</h2>
          <label className="mt-4 block text-sm font-medium">
            Metric retention days
            <input
              value={retention}
              onChange={(event) => setRetention(event.target.value)}
              className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
        </section>
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Security</h2>
          <label className="mt-4 flex items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={emailVerification}
              onChange={(event) => setEmailVerification(event.target.checked)}
              className="h-4 w-4"
            />
            Require email verification before production workspace use
          </label>
        </section>
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Notification channels</h2>
          <label className="mt-4 block text-sm font-medium">
            Primary operations email
            <input
              value={notificationChannel}
              onChange={(event) => setNotificationChannel(event.target.value)}
              className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
        </section>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() =>
            setStatus(
              `Settings saved: ${memberRole} invites, ${retention}-day metrics, notifications to ${notificationChannel}`
            )
          }
          className="h-10 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Save Settings
        </button>
        {status ? <div className="text-sm font-medium text-teal-700 dark:text-teal-300">{status}</div> : null}
      </div>
    </>
  );
}
