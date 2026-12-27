import type { Alignment, FitMode } from "../components/Sidebar";

export const FIT_LABELS: Record<FitMode, string> = {
  fit: "Fit",
  fill: "Fill",
  stretch: "Stretch",
  ai: "AI fill",
};

const ROW_NAMES = { t: "Top", m: "Middle", b: "Bottom" } as const;
const COL_NAMES = { l: "left", c: "centre", r: "right" } as const;
export const alignmentName = (pos: Alignment) =>
  pos === "mc"
    ? "Centre"
    : `${ROW_NAMES[pos[0] as keyof typeof ROW_NAMES]} ${COL_NAMES[pos[1] as keyof typeof COL_NAMES]}`;
