import React from "react";

const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Choose your device",
    body: "Kindle, Kobo, Boox, Xteink and more, or enter a custom size.",
  },
  {
    title: "Frame the cover",
    body: "Fit, fill or stretch it, set its position, or extend it with AI.",
  },
  {
    title: "Download and add it",
    body: (
      <>
        Save the JPG, then set it as the book's cover in{" "}
        <a
          href="https://calibre-ebook.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-library-leather font-semibold underline hover:text-library-green"
        >
          Calibre
        </a>
        .
      </>
    ),
  },
];

/** Shown in place of the settings until a cover is uploaded. */
export const HowItWorks: React.FC = () => (
  <aside className="w-full lg:w-[420px] shrink-0 flex flex-col gap-4 rounded-xl border border-library-line bg-library-paper p-6">
    <h2 className="text-lg font-semibold">How it works</h2>
    <ol className="flex flex-col gap-2.5">
      {STEPS.map((step, i) => (
        <li
          key={step.title}
          className="flex gap-3.5 items-start p-3.5 rounded-lg bg-library-panel"
        >
          <span className="text-xs font-bold text-library-leather pt-0.5 tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1">
            <strong className="text-sm">{step.title}</strong>
            <span className="text-[13px] leading-snug text-library-muted">
              {step.body}
            </span>
          </div>
        </li>
      ))}
    </ol>
  </aside>
);
