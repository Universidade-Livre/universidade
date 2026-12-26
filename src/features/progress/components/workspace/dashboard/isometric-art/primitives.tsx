import type { IsometricPalette } from "@/features/progress/components/workspace/dashboard/isometric-art/types";
import { memo } from "react";

interface IsoBlockProps {
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  d?: number;
  top: string;
  left: string;
  right: string;
  stroke: string;
}

export const IsoBlock = memo(
  ({
    cx,
    cy,
    w = 18,
    h = 10,
    d = 16,
    top,
    left,
    right,
    stroke,
  }: IsoBlockProps) => {
    const topPoints = `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`;
    const leftPoints = `${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + d} ${cx - w},${cy + d}`;
    const rightPoints = `${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + d} ${cx + w},${cy + d}`;

    return (
      <g stroke={stroke} strokeWidth="1.25" strokeLinejoin="round">
        <polygon points={leftPoints} fill={left} />
        <polygon points={rightPoints} fill={right} />
        <polygon points={topPoints} fill={top} />
      </g>
    );
  },
);

interface IsoCylinderProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  d: number;
  top: string;
  side: string;
  stroke: string;
  doubleRing?: boolean;
}

export const IsoCylinder = memo(
  ({
    cx,
    cy,
    rx,
    ry,
    d,
    top,
    side,
    stroke,
    doubleRing = false,
  }: IsoCylinderProps) => (
    <g stroke={stroke} strokeWidth="1.25">
      <path
        d={`M ${cx - rx} ${cy} L ${cx - rx} ${cy + d} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy + d} L ${cx + rx} ${cy} Z`}
        fill={side}
      />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={top} />
      {doubleRing ? (
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx * 0.66}
          ry={ry * 0.64}
          fill="none"
          stroke={stroke}
          strokeWidth="1.2"
        />
      ) : null}
    </g>
  ),
);

export const IsoGridBackdrop = memo(
  ({ palette }: { palette: IsometricPalette }) => (
    <>
      <g stroke={palette.gridStroke} strokeWidth="0.85">
        <line x1="0" y1="90" x2="180" y2="0" />
        <line x1="0" y1="112" x2="220" y2="2" />
        <line x1="40" y1="112" x2="220" y2="22" />
        <line x1="90" y1="112" x2="220" y2="47" />
        <line x1="40" y1="0" x2="220" y2="90" />
        <line x1="0" y1="2" x2="220" y2="112" />
        <line x1="0" y1="24" x2="176" y2="112" />
        <line x1="0" y1="48" x2="128" y2="112" />
      </g>

      <g stroke={palette.topFill} strokeOpacity="0.32" strokeWidth="1">
        <path d="M36 26 h6 M39 23 v6" />
        <path d="M182 30 h6 M185 27 v6" />
        <path d="M174 86 h6 M177 83 v6" />
        <path d="M46 88 h6 M49 85 v6" />
      </g>
    </>
  ),
);
