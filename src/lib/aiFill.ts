import type { Alignment, Resolution } from "../components/Sidebar";

/** 1 MP is enough for the filled area and keeps requests small and fast. */
const MAX_PIXELS = 1_000_000;
const MAX_SIDE = 2048;
/** Gaps smaller than this share of the cover aren't worth a paid request. */
const MIN_GAP = 0.01;

type Size = { width: number; height: number };

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("The image could not be loaded."));
    img.src = src;
  });

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported.");
  return { canvas, ctx };
};

/** Where the whole cover sits inside the target, as in the "fit" mode. */
const placeCover = (image: Size, target: Size, alignment: Alignment) => {
  const scale = Math.min(
    target.width / image.width,
    target.height / image.height,
  );
  const width = image.width * scale;
  const height = image.height * scale;
  const gapX = target.width - width;
  const gapY = target.height - height;
  return {
    width,
    height,
    x: alignment.endsWith("l") ? 0 : alignment.endsWith("r") ? gapX : gapX / 2,
    y: alignment.startsWith("t")
      ? 0
      : alignment.startsWith("b")
        ? gapY
        : gapY / 2,
  };
};

export const hasGapToFill = (image: Size, target: Size) => {
  if (target.width <= 0 || target.height <= 0) return false;
  const ratio = image.width / image.height / (target.width / target.height);
  return Math.abs(1 - Math.min(ratio, 1 / ratio)) > MIN_GAP;
};

/** Fills the empty space around the cover with AI. Returns a JPEG data URL. */
export const aiFill = async (
  src: string,
  target: Resolution,
  alignment: Alignment,
): Promise<string> => {
  const image = await loadImage(src);
  const cover = placeCover(image, target, alignment);

  // Work on a smaller canvas whose sides are multiples of 16, as the model
  // expects. The result is stretched back to the target size afterwards.
  const scale = Math.min(
    1,
    Math.sqrt(MAX_PIXELS / (target.width * target.height)),
    MAX_SIDE / Math.max(target.width, target.height),
  );
  const toGrid = (n: number) => Math.max(16, Math.floor((n * scale) / 16) * 16);
  const workWidth = toGrid(target.width);
  const workHeight = toGrid(target.height);
  const scaleX = workWidth / target.width;
  const scaleY = workHeight / target.height;

  const left = Math.round(cover.x * scaleX);
  const top = Math.round(cover.y * scaleY);
  const width = Math.max(1, Math.round(cover.width * scaleX));
  const height = Math.max(1, Math.round(cover.height * scaleY));
  const right = Math.max(0, workWidth - left - width);
  const bottom = Math.max(0, workHeight - top - height);

  const input = createCanvas(width, height);
  input.ctx.fillStyle = "#ffffff";
  input.ctx.fillRect(0, 0, width, height);
  input.ctx.drawImage(image, 0, 0, width, height);
  const body = await new Promise<Blob | null>((resolve) =>
    input.canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!body) throw new Error("The image could not be prepared.");

  const response = await fetch(
    `/api/fill?left=${left}&right=${right}&top=${top}&bottom=${bottom}`,
    { method: "POST", headers: { "Content-Type": "image/jpeg" }, body },
  );
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "AI fill failed. Please try again.");
  }

  const url = URL.createObjectURL(await response.blob());
  try {
    const filled = await loadImage(url);

    // Put the original cover back on top so the AI never alters it, fading
    // only the edges that touch generated content to hide the seam.
    const layer = createCanvas(target.width, target.height);
    layer.ctx.drawImage(image, cover.x, cover.y, cover.width, cover.height);
    layer.ctx.globalCompositeOperation = "destination-out";
    const fade = Math.min(cover.width, cover.height) * 0.015;
    const fadeEdge = (x0: number, y0: number, x1: number, y1: number) => {
      const gradient = layer.ctx.createLinearGradient(x0, y0, x1, y1);
      gradient.addColorStop(0, "rgba(0,0,0,1)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      layer.ctx.fillStyle = gradient;
      layer.ctx.fillRect(0, 0, target.width, target.height);
    };
    const endX = cover.x + cover.width;
    const endY = cover.y + cover.height;
    if (left) fadeEdge(cover.x, 0, cover.x + fade, 0);
    if (right) fadeEdge(endX, 0, endX - fade, 0);
    if (top) fadeEdge(0, cover.y, 0, cover.y + fade);
    if (bottom) fadeEdge(0, endY, 0, endY - fade);

    const output = createCanvas(target.width, target.height);
    output.ctx.drawImage(filled, 0, 0, target.width, target.height);
    output.ctx.drawImage(layer.canvas, 0, 0);
    return output.canvas.toDataURL("image/jpeg", 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
};
