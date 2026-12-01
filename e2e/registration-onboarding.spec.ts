import http from "node:http";
import { test, expect } from "@playwright/test";

// Valid 10x10 red PNG (small enough, valid for canvas/cropper/browser-image-compression)
const VALID_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC";

function createTestPngBuffer(): Buffer {
  return Buffer.from(VALID_PNG_BASE64, "base64");
}

function startMockS3Server(port = 9000): Promise<http.Server | null> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        if (req.method === "PUT") {
          res.writeHead(200, { ETag: '"e2e-mock-etag"' });
          res.end();
          return;
        }
        if (req.method === "GET") {
          res.writeHead(200, { "Content-Type": "image/png" });
          res.end(createTestPngBuffer());
          return;
        }
        res.writeHead(200);
        res.end();
      });
    });

    server.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        // Real MinIO already running on port 9000
        resolve(null);
      } else {
        throw err;
      }
    });

    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function fetchLatestVerificationLink(
  email: string,
  timeoutMs = 15_000,
): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch("http://127.0.0.1:54324/api/v1/messages");
    if (res.ok) {
      const data = (await res.json()) as {
        messages?: Array<{
          ID: string;
          To?: Array<{ Address: string }>;
        }>;
      };
      const match = data.messages?.find((m) =>
        m.To?.some((t) => t.Address.toLowerCase() === email.toLowerCase()),
      );
      if (match) {
        const msgRes = await fetch(
          `http://127.0.0.1:54324/api/v1/message/${match.ID}`,
        );
        if (msgRes.ok) {
          const msg = (await msgRes.json()) as {
            HTML?: string;
            Text?: string;
          };
          const body = msg.HTML || msg.Text || "";
          const linkMatch = body.match(
            /https?:\/\/[^\s"'<>]+verify[^\s"'<>]*/i,
          );
          if (linkMatch) {
            return linkMatch[0].replaceAll("&amp;", "&");
          }
        }
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Verification email not received for ${email}`);
}

test.describe("Caang Registration & Onboarding E2E", () => {
  let mockS3: http.Server | null = null;

  test.beforeAll(async () => {
    mockS3 = await startMockS3Server(9000);
  });

  test.afterAll(async () => {
    if (mockS3) {
      await new Promise<void>((resolve) => mockS3!.close(() => resolve()));
    }
  });

  test("registers account, verifies email, completes 5-step onboarding, and syncs profile", async ({
    page,
  }) => {
    const unique = Date.now().toString().slice(-6);
    const testEmail = `e2e.caang.${unique}@example.com`;
    const testPassword = `RobotikE2E!${unique}`;
    const testNim = `2511${unique}`;
    const testFullName = `E2E Caang ${unique}`;

    // 1. Register on /pendaftaran-caang/daftar
    await page.goto("/pendaftaran-caang/daftar");
    await expect(page.getByText("Portal Registrasi")).toBeVisible({
      timeout: 20_000,
    });

    await page.locator("#email").fill(testEmail);
    await page.locator("#password").fill(testPassword);
    await page.locator("#confirmPassword").fill(testPassword);
    await page.getByRole("button", { name: /Daftar Sekarang/i }).click();

    await page.waitForURL("**/verify-email", { timeout: 20_000 });

    // 2. Local Supabase auto-confirms & logs in on signUp, so navigate to /onboarding
    await page.goto("/onboarding");
    await page.waitForURL("**/onboarding", { timeout: 20_000 });

    // 3. Step 1: NIM
    await expect(page.getByText("Validasi Identitas")).toBeVisible();
    await page.locator("#nim").fill(testNim);
    await page.getByRole("button", { name: /Cek Validasi NIM/i }).click();

    // 4. Step 2: Personal Data
    await expect(page.getByPlaceholder("Contoh: Muhammad Zaky")).toBeVisible({
      timeout: 15_000,
    });
    await page.getByPlaceholder("Contoh: Muhammad Zaky").fill(testFullName);
    await page.getByPlaceholder("Contoh: Zaky").fill("ZakyE2E");
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: /Laki-laki/i }).click();
    await page.getByPlaceholder("081234567890").fill("081234567890");
    await page.getByPlaceholder("Contoh: Kota Padang").fill("Padang");
    await page.locator('input[type="date"]').fill("2006-05-15");
    await page
      .getByPlaceholder("Tuliskan alamat lengkap sesuai KTP...")
      .fill("Jl. Limau Manis No. 1, Padang");
    await page
      .getByPlaceholder(
        "Tuliskan alamat tempat tinggal / kos saat ini di Padang...",
      )
      .fill("Jl. Kampus PNP No. 2, Padang");
    await page.getByRole("button", { name: /Lanjut ke Akademik/i }).click();

    // 5. Step 3: Academic Data
    await expect(page.getByPlaceholder("Contoh: SMKN 1 Padang")).toBeVisible({
      timeout: 15_000,
    });
    await page.getByPlaceholder("Contoh: SMKN 1 Padang").fill("SMAN 1 Padang");

    // Select Jurusan & Prodi
    const comboboxes = page.getByRole("combobox");
    await comboboxes.nth(0).click();
    await page.getByRole("option", { name: /Teknologi Informasi/i }).click();
    await comboboxes.nth(1).click();
    await page
      .getByRole("option", { name: /Teknologi Rekayasa Perangkat Lunak/i })
      .click();

    await page.getByPlaceholder("Contoh: 1A / 2B / 1-TRPL").fill("1A");
    await page
      .getByRole("button", { name: /Lanjut ke Visi & Komitmen/i })
      .click();

    // 6. Step 4: Commitment & Social Media Proofs
    await expect(
      page.getByPlaceholder(
        "Ceritakan alasan, ketertarikan, atau target yang ingin Anda capai di bidang robotika...",
      ),
    ).toBeVisible({ timeout: 15_000 });
    await page
      .getByPlaceholder(
        "Ceritakan alasan, ketertarikan, atau target yang ingin Anda capai di bidang robotika...",
      )
      .fill("Ingin belajar robotika dan berkontribusi di UKM Robotik PNP.");

    const pngPayload = {
      name: "proof.png",
      mimeType: "image/png",
      buffer: createTestPngBuffer(),
    };
    await page.locator('input[type="file"]').first().setInputFiles(pngPayload);
    await page.locator('input[type="file"]').first().setInputFiles(pngPayload);
    await page.locator('input[type="file"]').first().setInputFiles(pngPayload);

    await page
      .getByRole("button", { name: /Lanjut ke Berkas & Pembayaran/i })
      .click();

    // 7. Step 5: Pas Foto (with Cropper Modal) + Payment
    await expect(page.getByText(/Pas Foto Formal/i)).toBeVisible({
      timeout: 15_000,
    });

    await page.locator('input[type="file"]').first().setInputFiles({
      name: "pasfoto.png",
      mimeType: "image/png",
      buffer: createTestPngBuffer(),
    });

    // Confirm ImageCropperModal
    await expect(
      page.getByRole("button", { name: /Simpan Pas Foto/i }),
    ).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: /Simpan Pas Foto/i }).click();

    // Payment method & proof
    await page.getByRole("combobox").click();
    await page
      .getByRole("option", { name: /Transfer Bank \/ QRIS \/ E-Wallet/i })
      .click();

    await page.locator('input[type="file"]').last().setInputFiles({
      name: "payment.png",
      mimeType: "image/png",
      buffer: createTestPngBuffer(),
    });

    await page.getByRole("button", { name: /Kirim Pendaftaran/i }).click();

    // 8. Should land on /waiting
    await page.waitForURL("**/waiting", { timeout: 25_000 });
    await expect(page.getByText("Menunggu Verifikasi")).toBeVisible({
      timeout: 10_000,
    });
    await expect(
      page.getByRole("heading", { name: /Hei, E2E!/i }),
    ).toBeVisible();
  });
});
