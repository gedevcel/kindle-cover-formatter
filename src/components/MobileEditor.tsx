import React, { useState } from "react";
import { CircleHelp, RefreshCw, Trash2 } from "lucide-react";
import {
  BackgroundPicker,
  DevicePicker,
  DownloadButton,
  FitPicker,
  PositionPicker,
} from "./Sidebar";
import type { Resolution, SidebarProps } from "./Sidebar";
import { InstructionsModal } from "./InstructionsModal";
import { FIT_LABELS, alignmentName } from "../lib/fitLabels";

type MobileEditorProps = SidebarProps & {
  onImageUpload: (file: File) => void;
  onClear: () => void;
  /** The formatted cover, or the original while it is being formatted. */
  preview: string;
  fileName: string | null;
  originalRes: Resolution | null;
  deviceLabel: string;
  fitLabel: string;
};

type Tab = "device" | "fit" | "position";
const TABS: { id: Tab; label: string }[] = [
  { id: "device", label: "Device" },
  { id: "fit", label: "Fit" },
  { id: "position", label: "Position" },
];

/**
 * Height of the device's screen: what is left of the phone's height once the
 * top bar, the settings sheet and the device's bezel have their room, so the
 * preview stays in view while the settings change.
 */
const SCREEN_HEIGHT = "clamp(150px, 100dvh - 530px, 440px)";
const BEZEL = 12;
const CHIN = 34;

/** The editor on a phone: the preview stays on top, settings in tabs below. */
export const MobileEditor: React.FC<MobileEditorProps> = (props) => {
  const {
    onImageUpload,
    onClear,
    preview,
    fileName,
    originalRes,
    selectedRes,
    deviceLabel,
    fitLabel,
    fitMode,
    alignment,
    onDownload,
  } = props;
  const [tab, setTab] = useState<Tab>("device");
  const [showInstructions, setShowInstructions] = useState(false);

  const res =
    selectedRes.width > 0 && selectedRes.height > 0 ? selectedRes : null;
  const ratio = res
    ? res.width / res.height
    : originalRes
      ? originalRes.width / originalRes.height
      : 3 / 4;

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) onImageUpload(file);
    e.target.value = "";
  };

  const iconButton =
    "w-11 h-11 rounded-sm flex items-center justify-center cursor-pointer transition-colors active:bg-library-sepia";

  return (
    <div className="fixed inset-0 flex flex-col h-dvh bg-library-panel text-library-green">
      <header className="h-14 shrink-0 flex items-center justify-between gap-2 pl-4 pr-2 bg-library-cream border-b border-library-line">
        <div className="flex flex-col min-w-0">
          <h1 className="text-lg font-bold leading-tight">eCover</h1>
          <span className="text-xs text-library-muted truncate tabular-nums">
            {fileName}
            {originalRes && ` · ${originalRes.width} × ${originalRes.height}`}
          </span>
        </div>
        <div className="flex shrink-0">
          <button
            type="button"
            aria-label="How to add covers to your device"
            onClick={() => setShowInstructions(true)}
            className={iconButton}
          >
            <CircleHelp size={20} />
          </button>
          <label
            aria-label="Replace image"
            className={`${iconButton} relative focus-within:outline-2 focus-within:outline-library-leather`}
          >
            <RefreshCw size={20} />
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileInput}
            />
          </label>
          <button
            type="button"
            aria-label="Remove image"
            onClick={onClear}
            className={`${iconButton} text-[#8a2c22]`}
          >
            <Trash2 size={20} />
          </button>
        </div>
      </header>

      <section
        aria-label="Preview"
        className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 p-4"
      >
        <div
          className="relative box-border rounded-2xl bg-[#c9cbc0] shadow-[0_14px_30px_rgba(26,58,58,0.18),0_2px_5px_rgba(26,58,58,0.12)]"
          style={{
            width: `min(${SCREEN_HEIGHT} * ${ratio} + ${BEZEL * 2}px, 100%)`,
            padding: `${BEZEL}px ${BEZEL}px ${CHIN}px`,
          }}
        >
          <div
            className="w-full overflow-hidden rounded-[2px] bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]"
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
            className="absolute left-1/2 bottom-3.5 w-9 h-1 -ml-4.5 rounded-full bg-[#b5b8ab]"
          />
        </div>
        <p className="text-xs text-library-muted text-center tabular-nums">
          <strong className="text-library-green">{deviceLabel}</strong> ·{" "}
          {fitLabel}
          {res && ` · ${res.width} × ${res.height}`}
        </p>
      </section>

      <section
        aria-label="Settings"
        className="shrink-0 flex flex-col bg-library-paper rounded-t-[20px] shadow-[0_-8px_24px_rgba(26,58,58,0.10)]"
      >
        <div
          role="tablist"
          aria-label="Settings"
          className="grid grid-cols-3 gap-1 mx-4 mt-4 p-1 rounded-md bg-library-sepia"
        >
          {TABS.map((t) => {
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={selected}
                aria-controls="settings-panel"
                onClick={() => setTab(t.id)}
                className={`h-10 rounded-sm text-[13px] font-semibold cursor-pointer transition-colors ${
                  selected
                    ? "bg-library-paper text-library-green shadow-[0_1px_3px_rgba(26,58,58,0.18)]"
                    : "text-library-muted"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div
          id="settings-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="h-50 overflow-y-auto px-4 pt-3.5 pb-3 flex flex-col gap-2.5"
        >
          {tab === "device" && <DevicePicker {...props} layout="row" />}

          {tab === "fit" && (
            <>
              <FitPicker {...props} />
              {fitMode === "fit" && <BackgroundPicker {...props} inline />}
            </>
          )}

          {tab === "position" &&
            (fitMode === "fit" || fitMode === "fill" ? (
              <div className="flex items-center gap-4">
                <PositionPicker {...props} large />
                <div className="flex flex-col gap-1.5">
                  <strong className="text-sm">
                    {alignmentName(alignment)}
                  </strong>
                  <p className="text-xs leading-snug text-library-muted">
                    Choose where the cover sits on the screen when it doesn't
                    fill it all.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[13px] leading-normal text-library-muted">
                {FIT_LABELS[fitMode]} uses the whole screen, so there is nothing
                to position. Switch to Fit or Fill in the Fit tab to place the
                cover.
              </p>
            ))}
        </div>

        <div className="px-4 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#efe9d6]">
          <DownloadButton onDownload={onDownload} />
        </div>
      </section>

      <InstructionsModal
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />
    </div>
  );
};
