import React from "react";

/** Outline of an e-reader, in units of a 48x56 viewBox. */
export type DeviceShape = {
  body: { width: number; height: number; radius: number };
  /** Bezel thickness on each side of the screen. */
  bezel: { top: number; right: number; bottom: number; left: number };
  /** Draws the physical page buttons below the screen. */
  buttons?: "bottom";
};

const VIEW_WIDTH = 48;
const VIEW_HEIGHT = 56;

export const DeviceSketch: React.FC<{ shape: DeviceShape }> = ({ shape }) => {
  const { body, bezel, buttons } = shape;
  const x = (VIEW_WIDTH - body.width) / 2;
  const y = VIEW_HEIGHT - body.height - 1;
  const screen = {
    x: x + bezel.left,
    y: y + bezel.top,
    width: body.width - bezel.left - bezel.right,
    height: body.height - bezel.top - bezel.bottom,
  };
  const chinY = y + body.height - bezel.bottom / 2;
  const centerX = x + body.width / 2;

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className="w-12 h-14"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect
        x={x}
        y={y}
        width={body.width}
        height={body.height}
        rx={body.radius}
      />
      <rect
        {...screen}
        rx={0.75}
        strokeWidth={1}
        fill="currentColor"
        fillOpacity={0.08}
      />
      {buttons === "bottom" && (
        <path
          d={`M${centerX - 7} ${chinY}h5M${centerX + 2} ${chinY}h5`}
        />
      )}
    </svg>
  );
};
