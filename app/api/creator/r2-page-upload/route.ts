
import { NextResponse } from "next/server";
import crypto from "crypto";
import { uploadR2File } from "../../../../lib/r2";

function verifyCreatorSession(request: Request) {
  const cookieHeader =
    request.headers.get("cookie") || "";

  const sessionCookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) =>
      item.startsWith("alamatika_creator_session=")
    );

  if (!sessionCookie) return false;

  const token = sessionCookie.substring(
    "alamatika_creator_session=".length
  );

  const secret = process.env.CREATOR_SESSION_SECRET;

  if (!secret) return false;

  const parts = token.split(".");

  if (parts.length !== 2) return false;

  const [timestamp, signature] = parts;
  const tokenTime = Number(timestamp);

  if (!Number.isFinite(tokenTime)) return false;

  const maxAge = 60 * 60 * 8 * 1000;

  if (Date.now() - tokenTime > maxAge) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(timestamp)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!verifyCreatorSession(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const chapterNumber = String(
      formData.get("chapterNumber") || "new"
    );
    const pageNumber = Number(
      formData.get("pageNumber") || 1
    );

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
      return NextResponse.json(
        {
          error: "Only JPG, PNG, and WEBP files are allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          error: "Image must be 10 MB or smaller.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(pageNumber) ||
      pageNumber < 1
    ) {
      return NextResponse.json(
        { error: "Invalid page number." },
        { status: 400 }
      );
    }

    const safeChapterNumber = chapterNumber.replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    ) || "new";

    const extension =
      file.type === "image/jpeg"
        ? "jpg"
        : file.type === "image/png"
          ? "png"
          : "webp";

    const key =
      `chapters/chapter-${safeChapterNumber}-page-${String(
        pageNumber
      ).padStart(2, "0")}-${crypto.randomUUID()}.${extension}`;

    const bytes = Buffer.from(await file.arrayBuffer());

    const url = await uploadR2File(
      key,
      bytes,
      file.type
    );

    return NextResponse.json({
      path: key,
      publicUrl: url,
    });
  } catch (error) {
    console.error("R2 page upload error:", error);

    return NextResponse.json(
      { error: "Failed to upload chapter page." },
      { status: 500 }
    );
  }
}
