import { cn } from "@/shared/lib/utils";
import { memo } from "react";

type IsometricMotif =
  | "tensor-cube"
  | "compute-stack"
  | "code-matrices"
  | "vector-vault"
  | "agent-network"
  | "logic-gates"
  | "manifold-axes"
  | "syntax-tree";

type IsometricDomain = "computacao" | "matematica" | "ia";

const MOTIF_CYCLE: readonly IsometricMotif[] = [
  "tensor-cube",
  "code-matrices",
  "vector-vault",
  "agent-network",
  "compute-stack",
  "logic-gates",
  "manifold-axes",
  "syntax-tree",
] as const;

const hashString = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const pickMotifForSlug = (slug: string): IsometricMotif =>
  MOTIF_CYCLE[hashString(slug) % MOTIF_CYCLE.length] ?? "tensor-cube";

export const inferDomainForSubject = (
  slug: string,
  name: string,
  category?: string | null,
): IsometricDomain => {
  const normalized = `${slug} ${name} ${category ?? ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (
    normalized.includes("inteligencia artificial") ||
    normalized.includes("deep learning") ||
    normalized.includes("llm") ||
    normalized.includes("rag") ||
    normalized.includes("agentes")
  ) {
    return "ia";
  }

  if (
    category?.toLowerCase().includes("matem") ||
    normalized.includes("calculo") ||
    normalized.includes("algebra") ||
    normalized.includes("geometria") ||
    normalized.includes("probabilidade") ||
    normalized.includes("estatistica") ||
    normalized.includes("topologia") ||
    normalized.includes("equacoes") ||
    normalized.includes("aneis") ||
    normalized.includes("corpos") ||
    normalized.includes("conjuntos") ||
    normalized.includes("analise")
  ) {
    return "matematica";
  }

  return "computacao";
};

interface Palette {
    bgClass: string;
    gridStroke: string;
    topFill: string;
    leftFill: string;
    rightFill: string;
    accentTop: string;
    accentSide: string;
    stroke: string;
}

const DOMAIN_PALETTES: Record<"computacao" | "matematica" | "ia", Palette> = {
    ia: {
        bgClass: "bg-[#19162b]",
        gridStroke: "rgba(196, 181, 253, 0.14)",
        topFill: "#ddd6fe",
        leftFill: "#8b5cf6",
        rightFill: "#6d28d9",
        accentTop: "#d9f99d",
        accentSide: "#a3e635",
        stroke: "#1e1b4b",
    },
    computacao: {
        bgClass: "bg-[#10231f]",
        gridStroke: "rgba(110, 231, 183, 0.14)",
        topFill: "#d1fae5",
        leftFill: "#34d399",
        rightFill: "#059669",
        accentTop: "#bae6fd",
        accentSide: "#38bdf8",
        stroke: "#062c22",
    },
    matematica: {
        bgClass: "bg-[#111e30]",
        gridStroke: "rgba(147, 197, 253, 0.14)",
        topFill: "#e0f2fe",
        leftFill: "#38bdf8",
        rightFill: "#0284c7",
        accentTop: "#fde68a",
        accentSide: "#f59e0b",
        stroke: "#0c2340",
    },
};

const IsoBlock = ({
    cx,
    cy,
    w = 18,
    h = 10,
    d = 16,
    top,
    left,
    right,
    stroke,
}: {
    cx: number;
    cy: number;
    w?: number;
    h?: number;
    d?: number;
    top: string;
    left: string;
    right: string;
    stroke: string;
}) => {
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
};

const renderMotif = (motif: IsometricMotif, p: Palette) => {
    switch (motif) {
        case "tensor-cube":
            return (
                <g>
                    <polygon
                        points="110,88 156,64 110,40 64,64"
                        fill={p.leftFill}
                        fillOpacity="0.22"
                        stroke={p.leftFill}
                        strokeWidth="1"
                    />
                    <IsoBlock cx={110} cy={52} w={15} h={8} d={14} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={94} cy={60} w={15} h={8} d={14} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={126} cy={60} w={15} h={8} d={14} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={68} w={15} h={8} d={14} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={37} w={15} h={8} d={13} top="#ffffff" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                </g>
            );

        case "code-matrices":
            return (
                <g>
                    <IsoBlock cx={110} cy={64} w={36} h={18} d={5} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={53} w={36} h={18} d={5} top="#f8fafc" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={42} w={36} h={18} d={5} top="#ffffff" left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
                    <line x1="97" y1="40" x2="113" y2="32" stroke={p.rightFill} strokeWidth="2" strokeLinecap="round" />
                    <line x1="103" y1="45" x2="122" y2="36" stroke={p.leftFill} strokeWidth="2" strokeLinecap="round" />
                    <line x1="108" y1="50" x2="125" y2="42" stroke={p.accentSide} strokeWidth="2" strokeLinecap="round" />
                </g>
            );

        case "vector-vault":
            return (
                <g>
                    {[64, 51, 38].map((cy, idx) => (
                        <g key={cy} stroke={p.stroke} strokeWidth="1.25">
                            <path
                                d={`M 82 ${cy} L 82 ${cy + 10} A 26 11 0 0 0 134 ${cy + 10} L 134 ${cy} Z`}
                                fill={idx === 2 ? p.leftFill : p.rightFill}
                            />
                            <ellipse
                                cx="108"
                                cy={cy}
                                rx="26"
                                ry="11"
                                fill={idx === 2 ? p.topFill : "#cbd5e1"}
                            />
                        </g>
                    ))}
                    <circle
                        cx="132"
                        cy="58"
                        r="13"
                        fill="#0f172a"
                        fillOpacity="0.65"
                        stroke={p.accentTop}
                        strokeWidth="2.5"
                    />
                    <circle cx="132" cy="58" r="8" fill={p.accentSide} fillOpacity="0.25" />
                    <line x1="142" y1="67" x2="152" y2="76" stroke={p.accentTop} strokeWidth="3" strokeLinecap="round" />
                </g>
            );

        case "agent-network":
            return (
                <g>
                    <g stroke={p.accentTop} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.8">
                        <line x1="110" y1="56" x2="72" y2="40" />
                        <line x1="110" y1="56" x2="148" y2="40" />
                        <line x1="110" y1="56" x2="74" y2="76" />
                        <line x1="110" y1="56" x2="146" y2="76" />
                    </g>
                    <IsoBlock cx={72} cy={36} w={10} h={5.5} d={9} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={148} cy={36} w={10} h={5.5} d={9} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={48} w={17} h={9.5} d={16} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={74} cy={71} w={10} h={5.5} d={9} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={146} cy={71} w={10} h={5.5} d={9} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                </g>
            );

        case "compute-stack":
            return (
                <g>
                    <IsoBlock cx={110} cy={65} w={34} h={16} d={7} top="#bae6fd" left="#38bdf8" right="#0284c7" stroke={p.stroke} />
                    <IsoBlock cx={110} cy={51} w={34} h={16} d={7} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={37} w={34} h={16} d={7} top={p.accentTop} left={p.accentSide} right="#65a30d" stroke={p.stroke} />
                </g>
            );

        case "logic-gates":
            return (
                <g>
                    <IsoBlock cx={110} cy={56} w={38} h={19} d={6} top="#1e293b" left={p.rightFill} right={p.stroke} stroke={p.stroke} />
                    <IsoBlock cx={110} cy={48} w={18} h={9} d={7} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
                    <g stroke={p.topFill} strokeWidth="1.5" strokeLinecap="round">
                        <line x1="82" y1="54" x2="94" y2="48" />
                        <line x1="88" y1="59" x2="100" y2="53" />
                        <line x1="120" y1="53" x2="134" y2="60" />
                        <line x1="126" y1="48" x2="138" y2="55" />
                    </g>
                </g>
            );

        case "manifold-axes":
            return (
                <g>
                    <g stroke={p.topFill} strokeWidth="1.4" opacity="0.75">
                        <line x1="110" y1="62" x2="110" y2="22" />
                        <line x1="110" y1="62" x2="152" y2="82" />
                        <line x1="110" y1="62" x2="68" y2="82" />
                    </g>
                    <path
                        d="M 76 66 Q 110 30 144 64 Q 114 82 76 66 Z"
                        fill={p.leftFill}
                        fillOpacity="0.45"
                        stroke={p.accentTop}
                        strokeWidth="1.6"
                    />
                    <line x1="110" y1="62" x2="134" y2="36" stroke={p.accentTop} strokeWidth="2.2" />
                    <circle cx="134" cy="36" r="3.5" fill={p.accentTop} />
                    <circle cx="110" cy="62" r="3" fill="#ffffff" />
                </g>
            );

        case "syntax-tree":
            return (
                <g>
                    <g stroke={p.topFill} strokeWidth="1.5" opacity="0.8">
                        <line x1="110" y1="38" x2="84" y2="58" />
                        <line x1="110" y1="38" x2="136" y2="58" />
                        <line x1="84" y1="58" x2="70" y2="76" />
                        <line x1="84" y1="58" x2="98" y2="76" />
                    </g>
                    <IsoBlock cx={110} cy={30} w={14} h={7} d={9} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={84} cy={52} w={12} h={6} d={8} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={136} cy={52} w={12} h={6} d={8} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={70} cy={70} w={9} h={5} d={7} top="#ffffff" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                    <IsoBlock cx={98} cy={70} w={9} h={5} d={7} top="#ffffff" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
                </g>
            );
    }
};

interface SubjectIsometricArtProps {
    motif: IsometricMotif;
    domain: "computacao" | "matematica" | "ia";
    className?: string;
}

export const SubjectIsometricArt = memo(
    ({
        motif,
        domain,
        className,
    }: SubjectIsometricArtProps) => {
        const palette = DOMAIN_PALETTES[domain];

        return (
            <div
                className={cn(
                    "relative overflow-hidden select-none",
                    palette.bgClass,
                    className,
                )}
                aria-hidden="true"
            >
                <svg
                    viewBox="0 0 220 112"
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                >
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

                    {renderMotif(motif, palette)}
                </svg>
            </div>
        );
    },
);

export const CourseHeroIsometricArt = memo(
    ({
        domain,
        className,
    }: {
        domain: "computacao" | "matematica" | "ia";
        className?: string;
    }) => {
        const palette = DOMAIN_PALETTES[domain];

        return (
            <div
                className={cn(
                    "pointer-events-none relative overflow-hidden select-none",
                    className,
                )}
                aria-hidden="true"
            >
                <svg
                    viewBox="0 0 420 210"
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                >
                    <defs>
                        <radialGradient id={`hero-glow-${domain}`} cx="58%" cy="50%" r="52%">
                            <stop offset="0%" stopColor={palette.leftFill} stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#090b10" stopOpacity="0" />
                        </radialGradient>
                    </defs>

                    <rect width="420" height="210" fill={`url(#hero-glow-${domain})`} />

                    <g stroke="rgba(255,255,255,0.08)" strokeWidth="0.9" strokeDasharray="2 3">
                        <line x1="40" y1="185" x2="380" y2="15" />
                        <line x1="95" y1="205" x2="415" y2="45" />
                        <line x1="5" y1="155" x2="315" y2="0" />
                        <line x1="90" y1="5" x2="410" y2="165" />
                        <line x1="35" y1="30" x2="375" y2="200" />
                        <line x1="5" y1="68" x2="290" y2="210" />
                    </g>

                    <g stroke="rgba(255,255,255,0.35)" strokeWidth="1.2">
                        <path d="M126 142 h7 M129.5 138.5 v7" />
                        <path d="M342 54 h7 M345.5 50.5 v7" />
                        <path d="M276 178 h7 M279.5 174.5 v7" />
                    </g>

                    {/* Bottom compute blade */}
                    <IsoBlock
                        cx={248}
                        cy={124}
                        w={64}
                        h={30}
                        d={14}
                        top="#93c5fd"
                        left="#3b82f6"
                        right="#1d4ed8"
                        stroke="#090d16"
                    />
                    {/* Middle compute blade */}
                    <IsoBlock
                        cx={248}
                        cy={98}
                        w={64}
                        h={30}
                        d={14}
                        top={palette.topFill}
                        left={palette.leftFill}
                        right={palette.rightFill}
                        stroke="#090d16"
                    />
                    {/* Top signal-lime compute blade */}
                    <IsoBlock
                        cx={248}
                        cy={72}
                        w={64}
                        h={30}
                        d={14}
                        top="#d9f99d"
                        left="#a3e635"
                        right="#65a30d"
                        stroke="#090d16"
                    />

                    {/* Tensor grid cells on top blade */}
                    <polygon
                        points="248,58 276,72 248,86 220,72"
                        fill="none"
                        stroke="#365314"
                        strokeWidth="1.1"
                    />
                    <line x1="234" y1="65" x2="262" y2="79" stroke="#365314" strokeWidth="1" />
                    <line x1="262" y1="65" x2="234" y2="79" stroke="#365314" strokeWidth="1" />

                    {/* Satellite floating cubes */}
                    <IsoBlock
                        cx={146}
                        cy={92}
                        w={16}
                        h={8}
                        d={15}
                        top={palette.topFill}
                        left={palette.leftFill}
                        right={palette.rightFill}
                        stroke="#090d16"
                    />
                    <IsoBlock
                        cx={348}
                        cy={86}
                        w={14}
                        h={7}
                        d={13}
                        top="#e2e8f0"
                        left="#94a3b8"
                        right="#475569"
                        stroke="#090d16"
                    />
                    <IsoBlock
                        cx={332}
                        cy={146}
                        w={17}
                        h={8.5}
                        d={16}
                        top="#d9f99d"
                        left="#a3e635"
                        right="#4d7c0f"
                        stroke="#090d16"
                    />
                </svg>
            </div>
        );
    },
);

export default SubjectIsometricArt;

