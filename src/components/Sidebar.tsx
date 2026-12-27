import React from "react";
import {
  Maximize2,
  Move,
  Palette,
  Monitor,
  Settings2,
  Download,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import { DeviceSketch } from "./DeviceSketch";
import type { DeviceShape } from "./DeviceSketch";

export type FitMode = "fill" | "stretch" | "fit" | "ai";
export type Resolution = { width: number; height: number; label: string };
export type Alignment =
  | "tl"
  | "tc"
  | "tr"
  | "ml"
  | "mc"
  | "mr"
  | "bl"
  | "bc"
  | "br";

type Device = Resolution & { shape: DeviceShape };

const DEVICES: Device[] = [
  {
    width: 1072,
    height: 1448,
    label: "Kindle Basic",
    shape: {
      body: { width: 30, height: 43, radius: 3 },
      bezel: { top: 3.5, right: 3.5, bottom: 7, left: 3.5 },
    },
  },
  {
    width: 1264,
    height: 1680,
    label: "Kindle Paperwhite",
    shape: {
      body: { width: 34, height: 47, radius: 3 },
      bezel: { top: 3, right: 3, bottom: 6, left: 3 },
    },
  },
  {
    width: 1072,
    height: 1448,
    label: "Kobo Clara BW",
    shape: {
      body: { width: 31, height: 44, radius: 4 },
      bezel: { top: 4, right: 3.5, bottom: 7, left: 3.5 },
    },
  },
  {
    width: 480,
    height: 800,
    // X4, X4 Pro and X4 Classic share the same screen
    label: "Xteink X4 Series",
    shape: {
      body: { width: 22, height: 36, radius: 2.5 },
      bezel: { top: 2.5, right: 2.5, bottom: 6, left: 2.5 },
      buttons: "bottom",
    },
  },
  {
    width: 480,
    height: 800,
    label: "Boox Picco",
    shape: {
      body: { width: 20, height: 33, radius: 2.5 },
      bezel: { top: 2.5, right: 2, bottom: 4, left: 2 },
    },
  },
  {
    width: 552,
    height: 768,
    label: "EegoRead A4",
    shape: {
      body: { width: 22, height: 32, radius: 2.5 },
      bezel: { top: 2, right: 2, bottom: 5, left: 2 },
    },
  },
];

interface SidebarProps {
  selectedRes: Resolution;
  onResChange: (res: Resolution) => void;
  originalRes: Resolution | null;
  fitMode: FitMode;
  onFitModeChange: (mode: FitMode) => void;
  /** Shows the AI result, generating it if needed or when `regenerate`. */
  onAiFill: (regenerate?: boolean) => void;
  aiLoading: boolean;
  aiError: string | null;
  aiLeft: number;
  /** Whether the cover leaves empty space at the selected size. */
  aiHasGap: boolean;
  alignment: Alignment;
  onAlignmentChange: (align: Alignment) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
  onDownload: () => void;
  hasImage: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedRes,
  onResChange,
  originalRes,
  fitMode,
  onFitModeChange,
  onAiFill,
  aiLoading,
  aiError,
  aiLeft,
  aiHasGap,
  alignment,
  onAlignmentChange,
  bgColor,
  onBgColorChange,
  onDownload,
  hasImage,
}) => {
  const optionClass = (selected: boolean) =>
    `rounded-sm transition-all border cursor-pointer ${
      selected
        ? "bg-library-green text-library-cream border-library-green shadow-md"
        : "bg-white/50 border-library-green/10 hover:border-library-green/30 text-library-green/70"
    }`;

  return (
    <aside className="w-full lg:w-96 shrink-0 bg-white/50 backdrop-blur-md border border-library-green/10 rounded p-6 shadow-xl flex flex-col gap-6 h-fit sticky top-8">
      <div className={!hasImage ? "opacity-40 pointer-events-none" : ""}>
        <h3 className="text-xs font-bold uppercase tracking-widest text-library-green/40 mb-4 flex items-center gap-2">
          <Monitor size={14} /> Size and Resolution
        </h3>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!hasImage}
            aria-pressed={selectedRes.label === "Original"}
            onClick={() => originalRes && onResChange(originalRes)}
            className={`px-4 py-3 flex justify-between items-center gap-4 ${optionClass(selectedRes.label === "Original")}`}
          >
            <span className="text-xs font-semibold">Original Dimensions</span>
            {originalRes && (
              <span className="text-[11px] font-mono opacity-60">
                {originalRes.width} x {originalRes.height}
              </span>
            )}
          </button>

          <div className="grid grid-cols-3 gap-2">
            {DEVICES.map(({ shape, ...res }) => (
              <button
                key={res.label}
                type="button"
                disabled={!hasImage}
                aria-pressed={selectedRes.label === res.label}
                onClick={() => onResChange(res)}
                className={`px-1.5 py-2.5 flex flex-col items-center ${optionClass(selectedRes.label === res.label)}`}
              >
                <DeviceSketch shape={shape} />
                <span className="mt-2 flex-1 flex items-center text-center text-[11px] font-semibold leading-tight">
                  {res.label}
                </span>
                <span className="mt-1 text-[10px] font-mono opacity-60 whitespace-nowrap">
                  {res.width}x{res.height}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!hasImage}
            aria-pressed={selectedRes.label === "Custom"}
            onClick={() =>
              onResChange({
                width: originalRes?.width || 0,
                height: originalRes?.height || 0,
                label: "Custom",
              })
            }
            className={`px-4 py-3 flex items-center justify-between ${optionClass(selectedRes.label === "Custom")}`}
          >
            <span className="text-xs font-semibold">Custom Resolution</span>
            <Settings2 size={14} className="opacity-40" />
          </button>

          {selectedRes.label === "Custom" && (
            <div className="grid grid-cols-2 gap-3 mt-1 animate-in fade-in slide-in-from-top-2 duration-300 px-1">
              <div className="space-y-1">
                <label htmlFor="custom-width" className="text-[10px] font-bold uppercase tracking-widest text-library-green/40 px-1">
                  Width
                </label>
                <input
                  id="custom-width"
                  type="number"
                  value={selectedRes.width || ""}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    onResChange({
                      ...selectedRes,
                      width: Math.min(val, 5000),
                    });
                  }}
                  max={5000}
                  min={0}
                  className="w-full bg-white/50 border border-library-green/10 rounded-sm px-3 py-2 text-sm font-mono text-library-green outline-none focus:border-library-green/30 cursor-text"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="custom-height" className="text-[10px] font-bold uppercase tracking-widest text-library-green/40 px-1">
                  Height
                </label>
                <input
                  id="custom-height"
                  type="number"
                  value={selectedRes.height || ""}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    onResChange({
                      ...selectedRes,
                      height: Math.min(val, 5000),
                    });
                  }}
                  max={5000}
                  min={0}
                  className="w-full bg-white/50 border border-library-green/10 rounded-sm px-3 py-2 text-sm font-mono text-library-green outline-none focus:border-library-green/30 cursor-text"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={!hasImage ? "opacity-40 pointer-events-none" : ""}>
        <h3 className="text-xs font-bold uppercase tracking-widest text-library-green/40 mb-4 flex items-center gap-2">
          <Maximize2 size={14} /> Fit Mode
        </h3>
        <div className="flex bg-library-sepia/50 p-1 rounded-sm">
          {(["fit", "stretch", "fill"] as FitMode[]).map((mode) => (
            <button
              key={mode}
              disabled={!hasImage}
              onClick={() => onFitModeChange(mode)}
              className={`flex-1 py-2 px-3 rounded-sm capitalize text-sm font-bold transition-all cursor-pointer ${
                fitMode === mode
                  ? "bg-white text-library-green shadow-sm"
                  : "text-library-green/40 hover:text-library-green/60"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!hasImage || aiLoading || !aiHasGap || aiLeft <= 0}
          aria-pressed={fitMode === "ai"}
          aria-busy={aiLoading}
          onClick={() => onAiFill()}
          className={`mt-2 w-full py-2.5 rounded-sm text-sm font-bold text-white flex items-center justify-center gap-2 bg-linear-to-r from-violet-600 via-fuchsia-600 to-orange-500 transition-all shadow-md cursor-pointer hover:brightness-110 disabled:cursor-not-allowed ${
            aiLoading ? "animate-pulse" : "disabled:opacity-40"
          }`}
        >
          {aiLoading ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Sparkles size={16} />
          )}
          {aiLoading ? "Filling..." : "Fill with AI"}
        </button>

        <div className="mt-2 text-[11px] leading-snug text-library-green/60">
          {aiError ? (
            <p role="alert" className="text-red-800">
              {aiError}
            </p>
          ) : hasImage && !aiHasGap ? (
            <p>Pick a size with empty space around the cover to use AI.</p>
          ) : aiLeft <= 0 ? (
            <p>You have used all your AI fills for today.</p>
          ) : (
            <p>
              {Number.isFinite(aiLeft) &&
                `${aiLeft} ${aiLeft === 1 ? "use" : "uses"} left today. `}
              {fitMode === "ai" && !aiLoading && (
                <button
                  type="button"
                  onClick={() => onAiFill(true)}
                  className="font-semibold underline cursor-pointer hover:text-library-green"
                >
                  Generate again
                </button>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-8">
        <div className={!hasImage ? "opacity-40 pointer-events-none" : ""}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-library-green/40 mb-4 flex items-center gap-2">
            <Move size={14} /> Alignment
          </h3>
          <div className="grid grid-cols-3 gap-1 w-fit bg-library-sepia/30 p-1 rounded-sm">
            {(
              [
                "tl",
                "tc",
                "tr",
                "ml",
                "mc",
                "mr",
                "bl",
                "bc",
                "br",
              ] as Alignment[]
            ).map((pos) => (
              <button
                key={pos}
                disabled={!hasImage}
                onClick={() => onAlignmentChange(pos)}
                className={`w-6 h-6 rounded-sm border transition-all cursor-pointer ${
                  alignment === pos
                    ? "bg-library-green border-library-green"
                    : "bg-white/50 border-library-green/10 hover:border-library-green/30"
                }`}
              />
            ))}
          </div>
        </div>

        {fitMode === "fit" && (
          <div className={!hasImage ? "opacity-40 pointer-events-none" : ""}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-library-green/40 mb-4 flex items-center gap-2">
              <Palette size={14} /> Background Fill
            </h3>
            <div className="flex items-center gap-4 p-3 bg-white/50 rounded-sm border border-library-green/5">
              <div className="relative w-8 h-8 overflow-hidden rounded-sm border border-library-green/10">
                <input
                  type="color"
                  disabled={!hasImage}
                  value={bgColor}
                  onChange={(e) => onBgColorChange(e.target.value)}
                  className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer border-none bg-transparent"
                />
              </div>
              <span className="text-sm font-mono text-library-green/60 uppercase">
                {bgColor}
              </span>
            </div>
          </div>
        )}
      </div>

      <button
        disabled={!hasImage}
        onClick={onDownload}
        className={`w-full py-4 rounded-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg
          ${
            hasImage
              ? "bg-library-leather text-white hover:bg-library-leather/90 active:scale-95 cursor-pointer"
              : "bg-library-green/10 text-library-green/30 cursor-not-allowed shadow-none"
          }
        `}
      >
        <Download size={20} />
        Download Image
      </button>
    </aside>
  );
};
