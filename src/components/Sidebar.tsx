import React from "react";
import { Download, LoaderCircle, Sparkles } from "lucide-react";
import { DeviceSketch } from "./DeviceSketch";
import type { DeviceShape } from "./DeviceSketch";
import { FIT_LABELS, alignmentName } from "../lib/fitLabels";

export type FitMode = "fill" | "stretch" | "fit" | "ai";
export type Resolution = { width: number; height: number; label: string };
export type Alignment =
  "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";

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

const FIT_HELP: Record<FitMode, string> = {
  fit: "Shows the whole cover. Empty space is filled with the background colour.",
  fill: "Covers the whole screen. Edges of the cover may be cropped.",
  stretch:
    "Squeezes the cover to the screen size. Nothing is cropped, but it may look distorted.",
  ai: "Extends the artwork into the empty space with AI.",
};

const ALIGNMENTS: Alignment[] = [
  "tl",
  "tc",
  "tr",
  "ml",
  "mc",
  "mr",
  "bl",
  "bc",
  "br",
];
const SWATCHES = [
  { name: "White", hex: "#ffffff" },
  { name: "Paper", hex: "#f4ecd8" },
  { name: "Black", hex: "#111111" },
  { name: "Grey", hex: "#9a9a94" },
];

export interface SidebarProps {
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
  /** Whether an AI result for the selected size is already there. */
  aiHasResult: boolean;
  alignment: Alignment;
  onAlignmentChange: (align: Alignment) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
  onDownload: () => void;
  downloadName: string;
}

const StepHeading: React.FC<{ n: number; children: React.ReactNode }> = ({
  n,
  children,
}) => (
  <div className="flex items-baseline gap-2.5">
    <span className="text-xs font-bold text-library-leather tabular-nums">
      {String(n).padStart(2, "0")}
    </span>
    <h2 className="text-lg font-semibold">{children}</h2>
  </div>
);

const pillClass =
  "h-11 rounded-sm border-[1.5px] text-[13px] font-semibold cursor-pointer transition-colors";
const pillState = (selected: boolean) =>
  selected
    ? "bg-library-green border-library-green text-library-cream"
    : "bg-library-paper border-library-line text-library-green hover:border-library-green/40";

type DevicePickerProps = Pick<
  SidebarProps,
  "selectedRes" | "onResChange" | "originalRes"
> & {
  /** "row" scrolls sideways, for the narrow mobile settings sheet. */
  layout?: "grid" | "row";
};

export const DevicePicker: React.FC<DevicePickerProps> = ({
  selectedRes,
  onResChange,
  originalRes,
  layout = "grid",
}) => (
  <>
    <div
      className={
        layout === "grid"
          ? "grid grid-cols-3 gap-2"
          : "flex gap-2 overflow-x-auto -mx-4 px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      }
    >
      {DEVICES.map(({ shape, ...res }) => {
        const selected = selectedRes.label === res.label;
        return (
          <button
            key={res.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onResChange(res)}
            className={`flex flex-col items-center gap-1.5 px-1.5 pt-3 pb-2.5 rounded-sm border-[1.5px] cursor-pointer transition-colors ${
              layout === "grid" ? "min-h-31" : "shrink-0 w-24 h-28 pt-2"
            } ${pillState(selected)}`}
          >
            <DeviceSketch shape={shape} />
            <span
              className={`flex-1 flex items-center text-center font-semibold leading-tight ${layout === "grid" ? "text-xs" : "text-[11px]"}`}
            >
              {res.label}
            </span>
            <span
              className={`tabular-nums whitespace-nowrap ${layout === "grid" ? "text-[11px]" : "text-[10px]"} ${selected ? "text-[#c8d6d0]" : "text-library-muted"}`}
            >
              {res.width}×{res.height}
            </span>
          </button>
        );
      })}
    </div>
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        aria-pressed={selectedRes.label === "Original"}
        onClick={() => originalRes && onResChange(originalRes)}
        className={`${pillClass} ${pillState(selectedRes.label === "Original")}`}
      >
        Keep original size
      </button>
      <button
        type="button"
        aria-pressed={selectedRes.label === "Custom"}
        onClick={() =>
          onResChange({
            width: originalRes?.width || 0,
            height: originalRes?.height || 0,
            label: "Custom",
          })
        }
        className={`${pillClass} ${pillState(selectedRes.label === "Custom")}`}
      >
        Custom size…
      </button>
    </div>

    {selectedRes.label === "Custom" && (
      <div className="grid grid-cols-2 gap-3">
        {(["width", "height"] as const).map((side) => (
          <div key={side} className="flex flex-col gap-1">
            <label
              htmlFor={`custom-${side}`}
              className="text-xs font-semibold text-library-muted capitalize"
            >
              {side} (px)
            </label>
            <input
              id={`custom-${side}`}
              type="number"
              inputMode="numeric"
              value={selectedRes[side] || ""}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0;
                onResChange({
                  ...selectedRes,
                  [side]: Math.min(val, 5000),
                });
              }}
              max={5000}
              min={0}
              className="h-11 w-full rounded-sm border-[1.5px] border-library-line bg-library-paper px-3 text-sm tabular-nums outline-none focus:border-library-green/50"
            />
          </div>
        ))}
      </div>
    )}
  </>
);

type FitPickerProps = Pick<
  SidebarProps,
  | "fitMode"
  | "onFitModeChange"
  | "onAiFill"
  | "aiLoading"
  | "aiError"
  | "aiLeft"
  | "aiHasGap"
  | "aiHasResult"
>;

const usesLeftText = (left: number) =>
  `${left} AI ${left === 1 ? "fill" : "fills"} left today`;

/** Shown under the fit modes while AI fill is selected: nothing is generated until it is confirmed here. */
const AiFillConfirm: React.FC<
  Omit<FitPickerProps, "fitMode" | "onFitModeChange">
> = ({ onAiFill, aiLoading, aiError, aiLeft, aiHasGap, aiHasResult }) => {
  const limited = Number.isFinite(aiLeft);

  let message: React.ReactNode;
  let action: React.ReactNode = null;

  if (!aiHasGap) {
    message =
      "This size leaves no empty space around the cover, so there is nothing for AI to fill. Pick another device or size.";
  } else if (aiLoading) {
    message =
      "Extending the artwork into the empty space. This takes a few seconds.";
  } else if (aiHasResult) {
    message = (
      <>
        AI fill applied.{" "}
        {aiLeft > 0
          ? limited && `${usesLeftText(aiLeft)}.`
          : "You have used all your AI fills for today."}
      </>
    );
    if (aiLeft > 0)
      action = (
        <button
          type="button"
          onClick={() => onAiFill(true)}
          className="h-11 w-full rounded-sm border-[1.5px] border-library-green/30 bg-library-paper text-library-green text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer hover:border-library-green transition-colors"
        >
          <Sparkles size={15} aria-hidden="true" />
          Generate again{limited && " (uses 1 fill)"}
        </button>
      );
  } else if (aiLeft <= 0) {
    message = "You have used all your AI fills for today. Try again tomorrow.";
  } else {
    message = limited ? (
      <>
        Extends the artwork into the empty space. Uses 1 of your{" "}
        <strong className="text-library-green">{usesLeftText(aiLeft)}</strong>.
      </>
    ) : (
      "Extends the artwork into the empty space around your cover."
    );
  }

  if (aiHasGap && !aiHasResult && (aiLeft > 0 || aiLoading))
    action = (
      <button
        type="button"
        onClick={() => onAiFill()}
        disabled={aiLoading}
        aria-busy={aiLoading}
        className="h-11 w-full rounded-sm bg-library-green text-library-cream text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-library-green/90 transition-colors disabled:cursor-wait disabled:opacity-80"
      >
        {aiLoading ? (
          <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles size={15} aria-hidden="true" />
        )}
        {aiLoading ? "Generating…" : "Generate with AI"}
      </button>
    );

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-library-line bg-library-panel p-3">
      <p className="text-xs leading-snug text-library-muted" aria-live="polite">
        {aiError ? (
          <span role="alert" className="text-red-800">
            {aiError}
          </span>
        ) : (
          message
        )}
      </p>
      {action}
    </div>
  );
};

export const FitPicker: React.FC<FitPickerProps> = (props) => {
  const { fitMode, onFitModeChange, aiLoading } = props;
  return (
    <>
      <div
        role="group"
        aria-label="Fit mode"
        className="grid grid-cols-4 gap-1 p-1 rounded-md bg-library-sepia"
      >
        {(Object.keys(FIT_LABELS) as FitMode[]).map((mode) => {
          const selected = fitMode === mode;
          const isAi = mode === "ai";
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={selected}
              onClick={() => onFitModeChange(mode)}
              className={`h-10 rounded-sm text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                selected
                  ? "bg-library-paper text-library-green shadow-[0_1px_3px_rgba(26,58,58,0.18)]"
                  : "text-library-muted hover:text-library-green"
              }`}
            >
              {isAi &&
                (aiLoading ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Sparkles size={14} />
                ))}
              {FIT_LABELS[mode]}
            </button>
          );
        })}
      </div>
      {fitMode === "ai" ? (
        <AiFillConfirm {...props} />
      ) : (
        <p className="text-[13px] leading-normal text-library-muted">
          {FIT_HELP[fitMode]}
        </p>
      )}
    </>
  );
};

type PositionPickerProps = Pick<
  SidebarProps,
  "alignment" | "onAlignmentChange"
> & {
  /** Bigger cells, easier to tap on a phone. */
  large?: boolean;
};

export const PositionPicker: React.FC<PositionPickerProps> = ({
  alignment,
  onAlignmentChange,
  large = false,
}) => (
  <div
    role="group"
    aria-label="Position"
    className={`grid grid-cols-3 gap-1 p-1.5 rounded-md bg-library-sepia shrink-0 ${large ? "w-42" : "w-34"}`}
  >
    {ALIGNMENTS.map((pos) => {
      const selected = alignment === pos;
      return (
        <button
          key={pos}
          type="button"
          aria-label={alignmentName(pos)}
          title={alignmentName(pos)}
          aria-pressed={selected}
          onClick={() => onAlignmentChange(pos)}
          className={`${large ? "h-12" : "h-9"} rounded-sm border flex items-center justify-center cursor-pointer transition-colors ${
            selected
              ? "bg-library-green border-library-green"
              : "bg-library-paper border-[#e0d8c0] hover:border-library-green/40"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-[2px] ${selected ? "bg-library-cream" : "bg-[#c9c0a6]"}`}
          />
        </button>
      );
    })}
  </div>
);

type BackgroundPickerProps = Pick<
  SidebarProps,
  "bgColor" | "onBgColorChange"
> & {
  /** One row with the label beside the swatches and no hex code. */
  inline?: boolean;
};

export const BackgroundPicker: React.FC<BackgroundPickerProps> = ({
  bgColor,
  onBgColorChange,
  inline = false,
}) => {
  const isCustomColor = !SWATCHES.some((s) => s.hex === bgColor.toLowerCase());
  return (
    <div
      className={
        inline
          ? "flex items-center gap-2"
          : "flex flex-col gap-2.5 flex-[1_1_160px]"
      }
    >
      <span className="text-xs font-semibold text-library-muted shrink-0">
        Background
      </span>
      <div
        role="group"
        aria-label="Background colour"
        className={inline ? "flex gap-1.5" : "flex flex-wrap gap-2"}
      >
        {SWATCHES.map((s) => {
          const selected = bgColor.toLowerCase() === s.hex;
          return (
            <button
              key={s.hex}
              type="button"
              aria-label={s.name}
              title={s.name}
              aria-pressed={selected}
              onClick={() => onBgColorChange(s.hex)}
              className={`w-11 h-11 shrink-0 p-[3px] rounded-sm border-2 bg-library-paper cursor-pointer ${selected ? "border-library-green" : "border-library-line hover:border-library-green/40"}`}
            >
              <span
                className="block w-full h-full rounded-xs shadow-[inset_0_0_0_1px_rgba(26,58,58,0.15)]"
                style={{ background: s.hex }}
              />
            </button>
          );
        })}
        <label
          title="Custom colour"
          className={`relative w-11 h-11 shrink-0 p-[3px] rounded-sm border-2 bg-library-paper cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-library-leather ${isCustomColor ? "border-library-green" : "border-library-line hover:border-library-green/40"}`}
        >
          <span
            className="block w-full h-full rounded-xs shadow-[inset_0_0_0_1px_rgba(26,58,58,0.15)]"
            style={{
              background: isCustomColor
                ? bgColor
                : "conic-gradient(#e57373, #ffd54f, #81c784, #64b5f6, #ba68c8, #e57373)",
            }}
          />
          <input
            type="color"
            aria-label="Custom colour"
            value={bgColor}
            onChange={(e) => onBgColorChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </label>
      </div>
      {!inline && (
        <span className="text-xs text-library-muted tabular-nums uppercase">
          {bgColor}
        </span>
      )}
    </div>
  );
};

export const DownloadButton: React.FC<{ onDownload: () => void }> = ({
  onDownload,
}) => (
  <button
    type="button"
    onClick={onDownload}
    className="h-13 w-full rounded-sm bg-library-leather text-white text-[15px] font-bold flex items-center justify-center gap-2.5 shadow-[0_6px_16px_rgba(93,64,55,0.25)] cursor-pointer hover:bg-library-leather/90 active:scale-[0.98] transition-all"
  >
    <Download size={18} />
    Download JPG
  </button>
);

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const { fitMode, onDownload, downloadName } = props;
  return (
    <aside
      aria-label="Settings"
      className="w-full lg:w-[420px] shrink-0 flex flex-col rounded-xl border border-library-line bg-library-paper"
    >
      <section className="p-5.5 pb-6 flex flex-col gap-3.5 border-b border-[#efe9d6]">
        <StepHeading n={1}>Choose your device</StepHeading>
        <DevicePicker {...props} />
      </section>

      <section className="p-5.5 pb-6 flex flex-col gap-3.5 border-b border-[#efe9d6]">
        <StepHeading n={2}>Frame the cover</StepHeading>
        <FitPicker {...props} />

        {/* Stretch and AI fill use the whole screen, so there is nothing to place. */}
        {(fitMode === "fit" || fitMode === "fill") && (
          <div className="flex flex-wrap gap-6 pt-1">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-library-muted">
                Position
              </span>
              <PositionPicker {...props} />
            </div>
            {fitMode === "fit" && <BackgroundPicker {...props} />}
          </div>
        )}
      </section>

      <section className="p-5.5 flex flex-col gap-3.5">
        <StepHeading n={3}>Download</StepHeading>
        <DownloadButton onDownload={onDownload} />
        <p className="text-xs text-library-muted text-center tabular-nums break-all">
          {downloadName}
        </p>
      </section>
    </aside>
  );
};
