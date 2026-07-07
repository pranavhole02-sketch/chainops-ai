import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9fb] px-4 dark:bg-neutral-950">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
        <h1 className="text-2xl font-semibold">Reset password</h1>
        <label className="mt-6 block text-sm font-medium">
          Email
          <input className="mt-1 h-11 w-full rounded border border-neutral-300 px-3 dark:border-neutral-700 dark:bg-neutral-900" />
        </label>
        <Link href="/login" className="mt-4 block h-11 rounded bg-teal-700 px-4 py-2.5 text-center text-sm font-semibold text-white">
          Send Reset Link
        </Link>
      </section>
    </main>
  );
}

