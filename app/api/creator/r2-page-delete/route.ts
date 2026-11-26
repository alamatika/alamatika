
import { NextResponse } from "next/server";
import crypto from "crypto";
import { deleteR2File } from "../../../../lib/r2";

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
    const body = await request.json();

    let key: string | null = null;

    if (typeof body?.path === "string") {
      key = body.path;
    } else if (typeof body?.publicUrl === "string") {
      const configuredPublicUrl =
        process.env.R2_PUBLIC_URL;

      if (!configuredPublicUrl) {
        throw new Error("R2_PUBLIC_URL is not configured.");
      }

     const baseUrl = new URL(configuredPublicUrl);
const submittedUrl = new URL(body.publicUrl);

const legacyOrigin =
  "https://pub-402ca3839b3c404ab35bee58824d4abd.r2.dev";

const isCurrentDomain =
  submittedUrl.origin === baseUrl.origin;

const isLegacyDomain =
  submittedUrl.origin === legacyOrigin;

if (
  (!isCurrentDomain && !isLegacyDomain) ||
  submittedUrl.search ||
  submittedUrl.hash
) {
  return NextResponse.json(
    { error: "Invalid R2 public URL." },
    { status: 400 }
  );
}

const basePath = isCurrentDomain
  ? baseUrl.pathname.replace(/\/+$/, "")
  : "";
      const submittedPath = submittedUrl.pathname;

      if (
        basePath &&
        !submittedPath.startsWith(`${basePath}/`)
      ) {
        return NextResponse.json(
          { error: "Invalid R2 public URL path." },
          { status: 400 }
        );
      }

      const encodedKey = basePath
        ? submittedPath.slice(basePath.length + 1)
        : submittedPath.replace(/^\/+/, "");

      key = encodedKey
        .split("/")
        .map((part) => decodeURIComponent(part))
        .join("/");
    }

    if (
      typeof key !== "string" ||
      !key.startsWith("chapters/") ||
      key.includes("..") ||
      key.startsWith("/") ||
      key.length > 500
    ) {
      return NextResponse.json(
        { error: "Invalid R2 file path." },
        { status: 400 }
      );
    }

    await deleteR2File(key);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("R2 page delete error:", error);

    return NextResponse.json(
      { error: "Failed to delete R2 page." },
      { status: 500 }
    );
  }
}
