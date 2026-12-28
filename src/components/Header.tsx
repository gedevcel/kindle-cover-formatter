import React, { useState } from "react";
import { CircleHelp } from "lucide-react";
import { InstructionsModal } from "./InstructionsModal";

export const Header: React.FC = () => {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <header className="relative flex flex-col gap-6 pb-6 border-b border-library-line">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-library-green">
          eCover - eBook Cover Formatter
        </h1>

        <button
          onClick={() => setShowInstructions(true)}
          className="hidden sm:flex items-center gap-2 px-5 py-3 bg-library-leather text-white rounded-sm font-bold text-sm transition-all shadow-md hover:bg-library-leather/90 active:scale-95 cursor-pointer shrink-0"
        >
          <CircleHelp size={18} aria-hidden="true" />
          Add covers to your device
        </button>
      </div>

      <div className="space-y-6 sm:space-y-2">
        <div className="max-w-3xl space-y-2">
          <p className="text-lg text-library-green/80 leading-relaxed italic font-serif">
            Format and optimize your images to fit perfectly the screen of your
            favorite eReader device.
          </p>
          <p className="text-sm text-library-green/40 font-sans">
            Check the instructions to see how to add your new covers to your
            electronic books.
          </p>
        </div>

        <button
          onClick={() => setShowInstructions(true)}
          className="flex sm:hidden items-center justify-center gap-2 px-5 py-3 bg-library-leather text-white rounded-sm font-bold text-sm transition-all shadow-md hover:bg-library-leather/90 active:scale-95 cursor-pointer w-full"
        >
          <CircleHelp size={18} aria-hidden="true" />
          Add covers to your device
        </button>
      </div>

      <InstructionsModal
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />
    </header>
  );
};
