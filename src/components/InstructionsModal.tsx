import React, { useEffect } from "react";
import { X, ExternalLink, Book, CheckCircle2 } from "lucide-react";

/** How to use the tool and how to put the cover on an e-reader. */
export const InstructionsModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (open) {
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "unset";
      document.body.style.paddingRight = "0px";
    }
    return () => {
      document.body.style.overflow = "unset";
      document.body.style.paddingRight = "0px";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="absolute inset-0 bg-library-green/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => onClose()}
      />
      <div className="relative w-full max-w-2xl max-h-full flex flex-col bg-library-cream border border-library-green/10 rounded-sm shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300">
        <div className="bg-library-sepia shrink-0 pl-4 pr-2 py-1.5 sm:px-8 sm:py-6 flex items-center justify-between border-b border-library-green/5">
          <div className="flex items-center gap-3">
            <Book className="text-library-leather" size={24} />
            <h2 className="text-xl font-black font-serif text-library-green">
              Quick Guide
            </h2>
          </div>
          <button
            onClick={() => onClose()}
            aria-label="Close"
            className="p-2.5 sm:p-2 hover:bg-library-leather/10 rounded-sm text-library-green/40 hover:text-library-leather transition-all cursor-pointer"
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-4 py-3.5 sm:px-8 sm:py-8 overflow-y-auto min-h-0 sm:max-h-[75vh]">
          <div className="space-y-3.5 sm:space-y-8">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-library-leather/60 mb-2.5 sm:mb-4 sm:px-1">
                How to use this tool
              </h3>
              <div className="grid gap-2 sm:gap-3">
                {[
                  "Upload your book cover image (JPG, PNG).",
                  "Select your e-reader model from the list or set a custom size.",
                  "Adjust the 'Fit Mode' and 'Alignment' to get the perfect framing.",
                  "Download the formatted JPG image.",
                ].map((step, i) => (
                  <div
                    key={i}
                    className="flex gap-2.5 sm:gap-4 sm:p-4 sm:bg-white/40 rounded-sm sm:border border-library-green/5"
                  >
                    <span className="shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-sm bg-library-green text-library-cream text-[10px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="text-[13px] sm:text-sm font-medium leading-snug sm:leading-relaxed text-library-green/80">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-library-leather/5 p-3 sm:p-6 rounded-sm border border-library-leather/10">
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <CheckCircle2 size={20} className="shrink-0 text-library-leather" />
                <h3 className="text-md font-semibold text-library-green">
                  Applying to your E-Reader
                </h3>
              </div>
              <div className="space-y-2 sm:space-y-4 text-[13px] sm:text-sm leading-snug sm:leading-relaxed text-library-green/70">
                <p>
                  To ensure your covers show up correctly on your device, we
                  highly recommend using
                  <strong className="text-library-green"> Calibre</strong>.
                </p>
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <a
                    href="https://calibre-ebook.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-library-leather font-bold hover:underline"
                  >
                    1. Download Calibre <ExternalLink size={14} />
                  </a>
                  <p>
                    2. Add your downloaded image to the{" "}
                    <strong>Metadata</strong> of your book.
                  </p>
                  <p>
                    3. Right-click the book &gt; Edit Metadata &gt; Change
                    Cover.
                  </p>
                  <p>4. Send the updated book to your device.</p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="shrink-0 hidden sm:flex bg-white/40 px-8 py-5 justify-end gap-3 border-t border-library-green/5">
          <button
            onClick={() => onClose()}
            className="px-6 py-2 bg-library-leather text-white rounded-sm font-bold text-sm shadow-lg hover:bg-library-leather/90 active:scale-95 transition-all cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
