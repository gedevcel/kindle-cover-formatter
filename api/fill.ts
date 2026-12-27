/**
 * POST /api/fill?left=&right=&top=&bottom=
 * Body: the cover as JPEG. Responds with the outpainted image.
 *
 * Runs as a Vercel Function in production and through the dev middleware in
 * vite.config.ts locally. The fal.ai key never reaches the browser.
 */
const FAL_URL = "https://fal.run/fal-ai/bria/expand";
const MAX_BODY_BYTES = 4_000_000;
const MAX_EXPAND = 2048;
/** Bria has a flat price per image; this keeps requests small and fast. */
const MAX_OUTPUT_PIXELS = 1_048_576;

const fail = (status: number, error: string) =>
  Response.json({ error }, { status });

/** Reads the dimensions from a JPEG's start-of-frame marker. */
const jpegSize = (bytes: Uint8Array) => {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 8 < bytes.length && bytes[i] === 0xff) {
    const marker = bytes[i + 1];
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      return {
        height: (bytes[i + 5] << 8) | bytes[i + 6],
        width: (bytes[i + 7] << 8) | bytes[i + 8],
      };
    }
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  return null;
};

export async function POST(request: Request): Promise<Response> {
  const key = process.env.FAL_AI_API_KEY;
  if (!key) {
    console.error("FAL_AI_API_KEY is not set");
    return fail(503, "AI fill is not configured.");
  }

  // Browsers always send this header; it stops other sites using the endpoint.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, "Forbidden.");

  const params = new URL(request.url).searchParams;
  const [left, right, top, bottom] = ["left", "right", "top", "bottom"].map(
    (side) => Number(params.get(side) ?? 0),
  );
  const sides = [left, right, top, bottom];
  if (
    sides.some((n) => !Number.isInteger(n) || n < 0 || n > MAX_EXPAND) ||
    sides.every((n) => n === 0)
  ) {
    return fail(400, "Invalid expansion.");
  }

  const image = new Uint8Array(await request.arrayBuffer());
  if (image.length > MAX_BODY_BYTES) return fail(413, "Image is too large.");
  const size = jpegSize(image);
  if (!size) return fail(400, "Expected a JPEG image.");
  if (
    (size.width + left + right) * (size.height + top + bottom) >
    MAX_OUTPUT_PIXELS
  ) {
    return fail(400, "Requested size is too large.");
  }

  try {
    const response = await fetch(FAL_URL, {
      method: "POST",
      headers: {
        Authorization: `Key ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${Buffer.from(image).toString("base64")}`,
        canvas_size: [size.width + left + right, size.height + top + bottom],
        original_image_size: [size.width, size.height],
        original_image_location: [left, top],
      }),
    });

    if (!response.ok) {
      console.error("fal.ai error", response.status, await response.text());
      // 401/402/403: bad key or no balance left.
      if ([401, 402, 403].includes(response.status)) {
        return fail(503, "AI fill is not available right now.");
      }
      if (response.status === 422) {
        return fail(422, "The AI could not process this image.");
      }
      return fail(502, "The AI service failed. Please try again.");
    }

    const result = (await response.json()) as { image?: { url: string } };
    const url = result.image?.url;
    if (!url) throw new Error("fal.ai returned no image");

    // Proxied so the browser can draw it on a canvas without CORS issues.
    const output = await fetch(url);
    if (!output.ok) throw new Error(`Image download failed: ${output.status}`);
    return new Response(await output.arrayBuffer(), {
      headers: {
        "Content-Type": output.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("AI fill failed", error);
    return fail(502, "The AI service failed. Please try again.");
  }
}
