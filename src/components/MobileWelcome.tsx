import React, { useState } from "react";
import { CircleHelp, Upload } from "lucide-react";
import { InstructionsModal } from "./InstructionsModal";

const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Choose your device",
    body: "Kindle, Kobo, Boox, Xteink or a custom size",
  },
  { title: "Frame the cover", body: "Fit, fill, stretch or extend it with AI" },
  {
    title: "Download and add it",
    body: (
      <>
        Set it as the book's cover in{" "}
        <a
          href="https://calibre-ebook.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-library-leather underline"
        >
          Calibre
        </a>
      </>
    ),
  },
];

/** The phone screen before a cover is uploaded. */
export const MobileWelcome: React.FC<{
  onImageUpload: (file: File) => void;
}> = ({ onImageUpload }) => {
  const [showInstructions, setShowInstructions] = useState(false);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) onImageUpload(file);
    e.target.value = "";
  };

  return (
    <div className="min-h-dvh flex flex-col bg-library-cream text-library-green">
      <header className="h-14 shrink-0 flex items-center justify-between pl-4 pr-2 border-b border-library-line">
        <div className="flex flex-col">
          <span className="font-serif text-lg font-bold leading-tight">
            eCover
          </span>
          <span className="text-xs text-library-muted">
            eBook Cover Formatter
          </span>
        </div>
        <button
          type="button"
          aria-label="How to add covers to your device"
          onClick={() => setShowInstructions(true)}
          className="w-11 h-11 rounded-sm flex items-center justify-center cursor-pointer active:bg-library-sepia"
        >
          <CircleHelp size={20} />
        </button>
      </header>

      <main className="flex-1 flex flex-col gap-5 px-4 pt-6 pb-5">
        <h1 className="font-serif italic font-normal text-[21px] leading-normal text-[#2f4d4d]">
          Format and optimize your images to fit perfectly the screen of your
          favorite eReader device.
        </h1>

        <section
          aria-label="Upload"
          className="rounded-2xl border-2 border-dashed border-[#b9b29a] bg-library-panel px-4 pt-6 pb-5 flex flex-col items-center gap-3.5 text-center"
        >
          <div className="w-15 h-15 rounded-2xl bg-library-paper border border-library-line text-library-leather flex items-center justify-center">
            <Upload size={28} />
          </div>
          <label className="relative w-full h-13 rounded-sm bg-library-green text-library-cream text-[15px] font-bold flex items-center justify-center cursor-pointer active:bg-library-green/90 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-library-leather">
            Choose a cover image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileInput}
            />
          </label>
          <p className="text-xs text-library-muted">
            From your photos or files · JPG, PNG or WebP · up to 10 MB
          </p>
        </section>

        <section aria-label="How it works" className="flex flex-col gap-2.5">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-library-leather">
            How it works
          </h2>
          <ol className="flex flex-col rounded-xl border border-library-line bg-library-paper divide-y divide-[#efe9d6]">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3 items-center px-3.5 py-3">
                <span className="w-7 h-7 shrink-0 rounded-lg bg-library-green text-library-cream text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-px">
                  <strong className="text-sm">{step.title}</strong>
                  <span className="text-xs text-library-muted">{step.body}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="shrink-0 px-4 pt-3 pb-5 text-center text-xs text-[#5f7373]">
        © {new Date().getFullYear()} · Coded by{" "}
        <a
          href="https://gerarddoncel.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-library-leather underline"
        >
          Gerard Doncel
        </a>
      </footer>

      <InstructionsModal
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />
    </div>
  );
};
