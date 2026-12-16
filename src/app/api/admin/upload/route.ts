import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { BadRequestError } from "@/lib/http/errors";
import { handleApiError, ok } from "@/lib/http/api-response";
import { requireAdmin } from "@/server/auth/require-admin";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      throw new BadRequestError("Image file is required");
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      throw new BadRequestError(
        "Unsupported file type. Allowed: PNG, JPG, WEBP, SVG"
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      throw new BadRequestError("Image must be 2MB or smaller");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Upload to Supabase Storage `store-media` when configured
    if (supabaseUrl && serviceKey) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const objectPath = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const uploadRes = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/store-media/${objectPath}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${serviceKey}`,
            apikey: serviceKey,
            "Content-Type": file.type,
            "x-upsert": "true",
          },
          body: buffer,
        }
      );

      if (uploadRes.ok) {
        const publicUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/store-media/${objectPath}`;
        return ok({ url: publicUrl, storage: "supabase" });
      }
    }

    // Portable fallback for local/serverless demo environments without service role key
    const base64 = buffer.toString("base64");
    return ok({
      url: `data:${file.type};base64,${base64}`,
      storage: "inline",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
