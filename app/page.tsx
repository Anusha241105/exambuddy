"use client";

import { useState } from "react";

type UploadResult = {
  name: string;
  pages: number;
  characters: number;
  preview: string;
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        setResult(data);
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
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

      {result && (
        <div className="mt-6 rounded border p-4">
          <p className="font-semibold">{result.name}</p>
          <p className="text-sm text-gray-600">
            {result.pages} pages, {result.characters} characters read
          </p>
          <p className="mt-3 whitespace-pre-wrap text-sm">{result.preview}</p>
        </div>
      )}
    </main>
  );
}
