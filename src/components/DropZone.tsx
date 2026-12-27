import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import type { Resolution } from "./Sidebar";

interface DropZoneProps {
  onImageUpload: (file: File) => void;
  /** The formatted cover, or the original while it is being formatted. */
  preview: string | null;
  /** The uploaded image, shown as a thumbnail in the toolbar. */
  original: string | null;
  onClear: () => void;
  fileName: string | null;
  originalRes: Resolution | null;
  targetRes: Resolution;
  deviceLabel: string;
  fitLabel: string;
}

/**
 * Height of the device's screen. The subtracted part is everything else above
 * and below it, so the whole preview is visible without scrolling.
 */
const SCREEN_HEIGHT = "clamp(260px, 100dvh - 480px, 460px)";
/** Device body padding around the screen: sides and the chin below it. */
const BEZEL = 18;
const CHIN = 46;

const firstImage = (files: FileList | null | undefined) => {
  const file = files?.[0];
  return file && file.type.startsWith("image/") ? file : null;
};

export const DropZone: React.FC<DropZoneProps> = ({
  onImageUpload,
  preview,
  original,
  onClear,
  fileName,
  originalRes,
  targetRes,
  deviceLabel,
  fitLabel,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = firstImage(e.dataTransfer.files);
      if (file) onImageUpload(file);
    },
    [onImageUpload],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = firstImage(e.target.files);
      if (file) onImageUpload(file);
      // Lets the same file be picked again after it was cleared.
      e.target.value = "";
    },
    [onImageUpload],
  );

  // Pasting an image anywhere on the page uploads it.
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      const file = firstImage(e.clipboardData?.files);
      if (file) onImageUpload(file);
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [onImageUpload]);

  const dropHandlers = {
    onDragOver: handleDragOver,
    onDragLeave: handleDragLeave,
    onDrop: handleDrop,
  };

  if (!preview) {
    return (
      <section
        {...dropHandlers}
        className={`w-full min-h-[28rem] lg:min-h-[35rem] rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-5 px-6 py-16 text-center transition-colors ${
          isDragging
            ? "border-library-green bg-library-sepia"
            : "border-[#b9b29a] bg-library-panel"
        }`}
      >
        <div className="w-22 h-22 rounded-2xl bg-library-paper border border-library-line text-library-leather flex items-center justify-center">
          <Upload size={38} className={isDragging ? "animate-bounce" : ""} />
        </div>
        <div className="max-w-md space-y-2">
          <h2 className="text-3xl font-bold leading-tight">
            Drop a cover to start
          </h2>
          <p className="text-[15px] leading-relaxed text-library-muted">
            Pick your e-reader, frame the image, and download a cover sized
            exactly for its screen.
          </p>
        </div>
        <label className="relative inline-flex items-center h-13 px-7 rounded-lg bg-library-green text-library-cream text-[15px] font-bold cursor-pointer hover:bg-library-green/90 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-library-leather">
          Choose an image
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileInput}
          />
        </label>
        <p className="text-[13px] text-library-muted">
          JPG, PNG or WebP · up to 10 MB · or paste from clipboard
        </p>
      </section>
    );
  }

  const res = targetRes.width > 0 && targetRes.height > 0 ? targetRes : null;
  const ratio = res
    ? res.width / res.height
    : originalRes
      ? originalRes.width / originalRes.height
      : 3 / 4;

  return (
    <section
      {...dropHandlers}
      aria-label="Preview"
      className={`w-full flex flex-col rounded-xl border overflow-hidden transition-colors ${
        isDragging
          ? "border-library-green bg-library-sepia"
          : "border-library-line bg-library-panel"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3.5 bg-library-paper border-b border-library-line">
        <div className="flex items-center gap-3 min-w-0">
          {original && (
            <img
              src={original}
              alt=""
              className="w-8 h-10 rounded-[3px] object-cover shrink-0 shadow-sm"
            />
          )}
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-serif font-semibold text-[15px] truncate">
              {fileName}
            </span>
            <span className="text-xs text-library-muted tabular-nums">
              {originalRes && `${originalRes.width} × ${originalRes.height}`}
              {res && (
                <>
                  {" "}
                  <span aria-hidden="true">→</span>
                  <span className="sr-only">to</span> {res.width} × {res.height}
                </>
              )}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <label className="relative inline-flex items-center h-10 px-3.5 rounded-lg border border-[#d9d2bb] bg-library-paper text-[13px] font-semibold cursor-pointer hover:border-library-green/40 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-library-leather">
            Replace
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileInput}
            />
          </label>
          <button
            type="button"
            onClick={onClear}
            aria-label="Remove image"
            title="Remove image"
            className="w-10 h-10 rounded-lg border border-[#d9d2bb] bg-library-paper text-[#8a2c22] flex items-center justify-center cursor-pointer hover:bg-[#8a2c22] hover:text-white hover:border-[#8a2c22] transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 px-4 sm:px-6 pt-7 pb-5">
        <div
          className="relative box-border rounded-[22px] bg-[#c9cbc0] shadow-[inset_0_1px_0_#e3e4db,0_24px_48px_rgba(26,58,58,0.18),0_2px_6px_rgba(26,58,58,0.12)]"
          style={{
            width: `min(${SCREEN_HEIGHT} * ${ratio} + ${BEZEL * 2}px, 100%)`,
            padding: `${BEZEL}px ${BEZEL}px ${CHIN}px`,
          }}
        >
          <div
            className="w-full overflow-hidden rounded-[3px] bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]"
            style={{ aspectRatio: ratio }}
          >
            <img
              src={preview}
              alt={`Cover formatted for ${deviceLabel}`}
              className="w-full h-full object-contain"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute left-1/2 bottom-5 w-14 h-1.5 -ml-7 rounded-full bg-[#b5b8ab]"
          />
        </div>
        <p className="text-[13px] text-library-muted text-center">
          Preview on{" "}
          <strong className="text-library-green">{deviceLabel}</strong> ·{" "}
          {fitLabel}
        </p>
      </div>
    </section>
  );
};
