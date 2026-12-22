"use client";

import { useState } from "react";

type UploadResult = {
  docId: string;
  name: string;
  pages: number;
  chunks: number;
};

type Hit = { index: number; text: string; score: number };

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [doc, setDoc] = useState<UploadResult | null>(null);

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [hits, setHits] = useState<Hit[] | null>(null);

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");
    setDoc(null);
    setHits(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        setDoc(data);
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk() {
    if (!doc || !question.trim()) return;
    setAsking(true);
    setError("");
    setHits(null);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId: doc.docId, question }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Search failed");
      } else {
        setHits(data.hits);
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">ExamBuddy</h1>
      <p className="mt-2 text-gray-600">
        Upload your notes or a past paper, then ask questions about it.
      </p>

      <div className="mt-8 flex items-center gap-4">
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
        >
          {loading ? "Reading..." : "Upload"}
        </button>
      </div>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {doc && (
        <div className="mt-6 rounded border p-4">
          <p className="font-semibold">{doc.name}</p>
          <p className="text-sm text-gray-600">
            {doc.pages} pages, split into {doc.chunks} chunks
          </p>

          <div className="mt-4 flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              placeholder="Ask a question about this document"
              className="flex-1 rounded border px-3 py-2"
            />
            <button
              onClick={handleAsk}
              disabled={!question.trim() || asking}
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
            >
              {asking ? "Searching..." : "Ask"}
            </button>
          </div>
        </div>
      )}

      {hits && (
        <div className="mt-6 space-y-4">
          {hits.length === 0 && (
            <p className="text-gray-600">No matching passages found. Try different words.</p>
          )}
          {hits.map((h) => (
            <div key={h.index} className="rounded border p-4">
              <p className="text-xs text-gray-500">
                Passage {h.index + 1} (score {h.score.toFixed(2)})
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm">{h.text}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
