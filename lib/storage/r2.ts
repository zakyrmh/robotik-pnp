import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

type S3Mode = "local" | "r2";

function resolveS3Config(): { endpoint: string; mode: S3Mode } {
  const devEndpoint = process.env.S3_DEV_ENDPOINT?.trim();
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();

  if (devEndpoint) {
    return { endpoint: devEndpoint, mode: "local" };
  }

  if (accountId) {
    // Mode Cloudflare R2 production
    return {
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      mode: "r2",
    };
  }

  throw new Error(
    [
      "Konfigurasi storage belum lengkap. Pilih salah satu:",
      "  · Development (Garage): set S3_DEV_ENDPOINT=http://127.0.0.1:3900 di .env",
      "  · Production (R2)    : set CLOUDFLARE_ACCOUNT_ID=<account-id> di .env",
    ].join("\n"),
  );
}

function getR2Client(): S3Client {
  const { endpoint, mode } = resolveS3Config();
  const local = mode === "local";
  const accessKeyId = local
    ? process.env.S3_DEV_ACCESS_KEY_ID
    : process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = local
    ? process.env.S3_DEV_SECRET_ACCESS_KEY
    : process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error(
      local
        ? "S3_DEV_ACCESS_KEY_ID dan S3_DEV_SECRET_ACCESS_KEY belum diset."
        : "CLOUDFLARE_R2_ACCESS_KEY_ID dan CLOUDFLARE_R2_SECRET_ACCESS_KEY belum diset.",
    );
  }

  return new S3Client({
    region: local ? process.env.S3_DEV_REGION?.trim() || "garage" : "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: local,
  });
}

// ============================================================
// Upload file ke bucket (Garage atau R2)
// @returns Public URL dari file yang diunggah
// ============================================================
export async function uploadToR2(params: {
  fileBuffer: Buffer;
  key: string;
  contentType: string;
}): Promise<string> {
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || "ukm-robotik-pnp";
  const r2Client = getR2Client();

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: params.key,
    Body: params.fileBuffer,
    ContentType: params.contentType,
  });

  await r2Client.send(command);

  return getPublicR2Url(params.key);
}

// ============================================================
// Ambil objek dari bucket (Server-to-Server, untuk API proxy)
// ============================================================
export async function getObjectFromR2(key: string) {
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || "ukm-robotik-pnp";
  const r2Client = getR2Client();

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  const response = await r2Client.send(command);
  const byteArray = await response.Body?.transformToByteArray();

  return {
    body: byteArray,
    contentType: response.ContentType || "image/webp",
  };
}

// ============================================================
// Hapus objek dari bucket
// ============================================================
export async function deleteFromR2(key: string): Promise<boolean> {
  try {
    const bucketName =
      process.env.CLOUDFLARE_R2_BUCKET_NAME || "ukm-robotik-pnp";
    const r2Client = getR2Client();

    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    await r2Client.send(command);
    return true;
  } catch (err) {
    console.error("[R2] Gagal menghapus objek:", err);
    return false;
  }
}

// ============================================================
// Konversi object key → URL yang dapat diakses browser.
//
// Priority:
//   1. CLOUDFLARE_R2_PUBLIC_URL diset dan bukan .r2.dev
//      → pakai domain kustom
//   2. Fallback → Next.js internal API proxy  /api/r2/{key}
//      (menghindari ISP throttle terhadap .r2.dev)
// ============================================================
export function getPublicR2Url(key: string | null | undefined): string {
  if (!key) return "";

  let cleanKey = key.trim();

  // Strip duplikat prefix /api/r2/ jika key sudah diformat sebelumnya
  while (cleanKey.startsWith("/api/r2/") || cleanKey.startsWith("api/r2/")) {
    if (cleanKey.startsWith("/api/r2/")) {
      cleanKey = cleanKey.substring(8);
    } else {
      cleanKey = cleanKey.substring(7);
    }
  }

  // Jika key adalah URL r2.dev eksternal, ekstrak path-nya saja
  if (cleanKey.includes(".r2.dev/")) {
    const pathIndex = cleanKey.indexOf(".r2.dev/");
    cleanKey = cleanKey.substring(pathIndex + 8);
  } else if (
    cleanKey.startsWith("http://") ||
    cleanKey.startsWith("https://")
  ) {
    // URL eksternal non-r2.dev (misal Supabase) → gunakan apa adanya
    return cleanKey;
  }

  cleanKey = cleanKey.startsWith("/") ? cleanKey.slice(1) : cleanKey;

  // Pakai custom public URL jika diset dan bukan .r2.dev
  const customPublicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL;
  if (customPublicUrl && !customPublicUrl.includes(".r2.dev")) {
    const baseUrl = customPublicUrl.endsWith("/")
      ? customPublicUrl.slice(0, -1)
      : customPublicUrl;
    return `${baseUrl}/${cleanKey}`;
  }

  // Fallback: Next.js API proxy (aman untuk produksi di belakang CDN)
  return `/api/r2/${cleanKey}`;
}
