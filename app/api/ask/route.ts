import { NextResponse } from "next/server";
import { docs } from "@/lib/store";
import { searchChunks } from "@/lib/search";

export async function POST(req: Request) {
  const { docId, question } = await req.json();

  if (typeof docId !== "string" || typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ error: "Missing question or document" }, { status: 400 });
  }

  const doc = docs.get(docId);
  if (!doc) {
    return NextResponse.json(
      { error: "Document not found. Please upload it again." },
      { status: 404 }
    );
  }

  const hits = searchChunks(doc.chunks, question, 3);
  return NextResponse.json({ hits });
}
