"use client";

import { useState } from "react";
import { FileText, UploadCloud } from "lucide-react";

import { PageHeader } from "@/components/page-header";

export default function DocsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [documents, setDocuments] = useState([
    "RPC Failover Runbook",
    "Treasury Transfer Review",
    "Crypto Payment Verification"
  ]);
  const [status, setStatus] = useState<string | null>(null);

  function indexDocument() {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle || !trimmedContent) {
      setStatus("Document title and content are required");
      return;
    }
    setDocuments((current) => [trimmedTitle, ...current.filter((document) => document !== trimmedTitle)]);
    setStatus(`${trimmedTitle} indexed and ready for RAG retrieval`);
    setTitle("");
    setContent("");
  }

  return (
    <>
      <PageHeader title="Knowledge Base" eyebrow="Runbooks and incident context" />
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <UploadCloud className="h-6 w-6 text-teal-700" aria-hidden="true" />
          <h2 className="mt-4 text-base font-semibold">Document intake</h2>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium">
              Document title
              <input
                aria-label="Document title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
                placeholder="RPC escalation runbook"
              />
            </label>
            <label className="block text-sm font-medium">
              Document content
              <textarea
                aria-label="Document content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="mt-1 min-h-28 w-full rounded border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
                placeholder="Paste markdown, postmortem notes, or runbook text"
              />
            </label>
            <button
              type="button"
              onClick={indexDocument}
              className="h-10 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Index Document
            </button>
            {status ? (
              <div className="rounded border border-teal-200 bg-teal-50 p-3 text-sm font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
                {status}
              </div>
            ) : null}
          </div>
        </section>
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Indexed documents</h2>
          <div className="mt-4 grid gap-3">
            {documents.map((documentTitle) => (
              <div
                key={documentTitle}
                className="flex items-center gap-3 rounded border border-neutral-200 p-3 dark:border-neutral-800"
              >
                <FileText className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                <span className="truncate text-sm font-medium">{documentTitle}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
