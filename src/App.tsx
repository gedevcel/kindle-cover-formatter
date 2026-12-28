import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { DropZone } from "./components/DropZone";
import { Sidebar } from "./components/Sidebar";
import { FIT_LABELS } from "./lib/fitLabels";
import { HowItWorks } from "./components/HowItWorks";
import { MobileEditor } from "./components/MobileEditor";
import { MobileWelcome } from "./components/MobileWelcome";
import { useIsMobile } from "./lib/useIsMobile";
import type { FitMode, Resolution, Alignment } from "./components/Sidebar";
import { aiFill, hasGapToFill } from "./lib/aiFill";
import { aiUsesLeft, recordAiUse } from "./lib/aiUsage";

const App: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processedPreview, setProcessedPreview] = useState<string | null>(null);
  const [originalRes, setOriginalRes] = useState<Resolution | null>(null);
  const [resolution, setResolution] = useState<Resolution>({
    width: 0,
    height: 0,
    label: "Original",
  });
  const [fitMode, setFitMode] = useState<FitMode>("fit");
  const [alignment, setAlignment] = useState<Alignment>("mc");
  const [bgColor, setBgColor] = useState("#ffffff");
  // Paid results, kept per size so they are never bought twice.
  const [aiFills, setAiFills] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLeft, setAiLeft] = useState(aiUsesLeft);
  // Changes with every image, to discard results that arrive too late.
  const imageId = useRef(0);
  const isMobile = useIsMobile();

  const aiKey = `${resolution.width}x${resolution.height}`;
  const aiResult = fitMode === "ai" ? aiFills[aiKey] : undefined;
  const finalImage = aiResult ?? processedPreview;

  const resetAi = () => {
    imageId.current += 1;
    setAiFills({});
    setAiLoading(false);
    setAiError(null);
  };

  const handleAiFill = async (regenerate = false) => {
    if (!preview || aiLoading) return;
    setAiError(null);
    if (aiFills[aiKey] && !regenerate) {
      setFitMode("ai");
      return;
    }
    const left = aiUsesLeft();
    setAiLeft(left);
    if (left <= 0) return;

    const id = imageId.current;
    setAiLoading(true);
    try {
      const result = await aiFill(preview, resolution);
      recordAiUse();
      setAiLeft(aiUsesLeft());
      if (id !== imageId.current) return;
      setAiFills((fills) => ({ ...fills, [aiKey]: result }));
      setFitMode("ai");
    } catch (error) {
      if (id !== imageId.current) return;
      setAiError(error instanceof Error ? error.message : "AI fill failed.");
    } finally {
      if (id === imageId.current) setAiLoading(false);
    }
  };

  const handleImageUpload = (file: File) => {
    resetAi();
    setImage(file);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPreview(dataUrl);

      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        const res = { width: img.width, height: img.height, label: "Original" };
        setOriginalRes(res);
        setResolution(res);
      };
    };
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    resetAi();
    setImage(null);
    setFileName(null);
    setPreview(null);
    setProcessedPreview(null);
    setOriginalRes(null);
    setResolution({ width: 0, height: 0, label: "Original" });
    setFitMode("fit");
    setAlignment("mc");
    setBgColor("#ffffff");
  };

  useEffect(() => {
    if (!preview) {
      setProcessedPreview(null);
      return;
    }

    if (resolution.width <= 0 || resolution.height <= 0) {
      setProcessedPreview(null);
      return;
    }

    const img = new Image();
    img.src = preview;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = resolution.width;
      canvas.height = resolution.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Draw background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const ratio = img.width / img.height;
      const targetRatio = resolution.width / resolution.height;

      let drawW, drawH;

      if (fitMode === "stretch") {
        drawW = resolution.width;
        drawH = resolution.height;
      } else if (fitMode === "fill") {
        if (ratio > targetRatio) {
          drawH = resolution.height;
          drawW = drawH * ratio;
        } else {
          drawW = resolution.width;
          drawH = drawW / ratio;
        }
      } else {
        // fit
        if (ratio > targetRatio) {
          drawW = resolution.width;
          drawH = drawW / ratio;
        } else {
          drawH = resolution.height;
          drawW = drawH * ratio;
        }
      }

      // Calculate position based on alignment
      const alignX = alignment.endsWith("l")
        ? 0
        : alignment.endsWith("r")
          ? resolution.width - drawW
          : (resolution.width - drawW) / 2;
      const alignY = alignment.startsWith("t")
        ? 0
        : alignment.startsWith("b")
          ? resolution.height - drawH
          : (resolution.height - drawH) / 2;

      ctx.drawImage(img, alignX, alignY, drawW, drawH);
      setProcessedPreview(canvas.toDataURL("image/jpeg", 0.8));
    };
  }, [preview, resolution, fitMode, alignment, bgColor]);

  const downloadName = `cover-${resolution.label.replace(/\s/g, "")}.jpg`;

  const processAndDownload = () => {
    if (!finalImage) return;
    const link = document.createElement("a");
    link.download = downloadName;
    link.href = finalImage;
    link.click();
  };

  const deviceLabel =
    resolution.label === "Original"
      ? "original size"
      : resolution.label === "Custom"
        ? "custom size"
        : resolution.label;

  const fitLabel =
    fitMode === "ai" && !aiResult
      ? "AI fill not generated yet"
      : FIT_LABELS[fitMode];

  const settings = {
    selectedRes: resolution,
    onResChange: setResolution,
    originalRes,
    fitMode,
    onFitModeChange: setFitMode,
    onAiFill: handleAiFill,
    aiLoading,
    aiError,
    aiLeft,
    aiHasGap: !!originalRes && hasGapToFill(originalRes, resolution),
    aiHasResult: !!aiFills[aiKey],
    alignment,
    onAlignmentChange: setAlignment,
    bgColor,
    onBgColorChange: setBgColor,
    onDownload: processAndDownload,
    downloadName: `${downloadName} · ${resolution.width} × ${resolution.height} px`,
  };

  // On a phone the editor takes the whole screen, so the preview stays in
  // view while the settings change.
  if (isMobile && image && (finalImage || preview)) {
    return (
      <MobileEditor
        {...settings}
        onImageUpload={handleImageUpload}
        onClear={handleClear}
        preview={(finalImage || preview)!}
        fileName={fileName}
        deviceLabel={deviceLabel}
        fitLabel={fitLabel}
      />
    );
  }

  if (isMobile && !image) {
    return <MobileWelcome onImageUpload={handleImageUpload} />;
  }

  return (
    <div className="min-h-screen bg-library-cream selection:bg-library-leather/20 text-library-green font-sans antialiased">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-7">
        <Header />

        <main className="flex flex-col lg:flex-row gap-7 items-stretch lg:items-start">
          <div className="flex-1 w-full min-w-0 lg:sticky lg:top-8">
            <DropZone
              onImageUpload={handleImageUpload}
              preview={finalImage || preview}
              original={preview}
              onClear={handleClear}
              fileName={fileName}
              originalRes={originalRes}
              targetRes={resolution}
              deviceLabel={deviceLabel}
              fitLabel={fitLabel}
            />
          </div>

          {image ? <Sidebar {...settings} /> : <HowItWorks />}
        </main>
        <footer className="mt-8 pt-5 border-t border-library-line text-center text-xs text-[#5f7373]">
          <p>
            © {new Date().getFullYear()} · Coded by{" "}
            <a
              href="https://gerarddoncel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-library-leather hover:text-library-green transition-colors underline"
            >
              Gerard Doncel
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
