"use client";

import { Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { signup } from "@/lib/api/auth";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await signup({
        name,
        email,
        password,
        workspace_name: workspace
      });
      router.refresh();
      router.replace(`/app/onboarding?workspaceId=${encodeURIComponent(session.workspace_id)}`);
    } catch {
      setError("Unable to create the workspace. Use a valid email and a password with at least 12 characters.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9fb] px-4 dark:bg-neutral-950">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
        <h1 className="text-2xl font-semibold">Create workspace</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium">
            Name
            <input
              autoComplete="name"
              required
              disabled={loading}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 h-11 w-full rounded border border-neutral-300 px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 h-11 w-full rounded border border-neutral-300 px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          <label className="block text-sm font-medium">
            Workspace
            <input
              required
              disabled={loading}
              value={workspace}
              onChange={(event) => setWorkspace(event.target.value)}
              className="mt-1 h-11 w-full rounded border border-neutral-300 px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              disabled={loading}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 h-11 w-full rounded border border-neutral-300 px-3 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
          {loading ? (
            <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating workspace and signing you in
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}
            {loading ? "Creating workspace" : "Create Account"}
          </button>
          <p className="text-sm text-neutral-500">
            Already have a workspace? <Link href="/login">Login</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
