import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  const file = await readFile(path.join(process.cwd(), "demo", "after-hours-demo.mp4"));
  return new NextResponse(file, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": 'attachment; filename="after-hours-demo.mp4"',
      "Content-Length": String(file.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
