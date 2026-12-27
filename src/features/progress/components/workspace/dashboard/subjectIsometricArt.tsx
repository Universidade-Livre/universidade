import {
  ISOMETRIC_MOTIF_MAP,
  ISOMETRIC_MOTIFS,
  pickMotifForSlug,
  type IsometricMotif,
} from "@/features/progress/components/workspace/dashboard/isometric-art/motifs";
import {
  DOMAIN_PALETTES,
  inferDomainForSubject,
  ISOMETRIC_DOMAINS,
} from "@/features/progress/components/workspace/dashboard/isometric-art/palettes";
import {
  IsoBlock,
  IsoGridBackdrop,
} from "@/features/progress/components/workspace/dashboard/isometric-art/primitives";
import type { IsometricDomain } from "@/features/progress/components/workspace/dashboard/isometric-art/types";
import type { Subject } from "@/shared/types/course/subject.interface";
import { cn } from "@/shared/lib/utils";
import { memo } from "react";

export {
  inferDomainForSubject,
  ISOMETRIC_DOMAINS,
  ISOMETRIC_MOTIFS,
  pickMotifForSlug,
};
export type { IsometricDomain };

export const getSubjectArtwork = (
  subject: Pick<Subject, "slug" | "name" | "category">,
): { motif: IsometricMotif; domain: IsometricDomain } => ({
  motif: pickMotifForSlug(subject.slug),
  domain: inferDomainForSubject(subject.slug, subject.name, subject.category),
});

interface SubjectIsometricArtProps {
  motif: IsometricMotif;
  domain: IsometricDomain;
  className?: string;
}

export const SubjectIsometricArt = memo(
  ({ motif, domain, className }: SubjectIsometricArtProps) => {
    const palette = DOMAIN_PALETTES[domain];
    const definition = ISOMETRIC_MOTIF_MAP.get(motif);

    return (
      <div
        style={{ backgroundColor: palette.bg }}
        className={cn("relative overflow-hidden select-none", className)}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 220 112"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <IsoGridBackdrop palette={palette} />
          {definition ? definition.render(palette) : null}
        </svg>
      </div>
    );
  },
);

interface CourseHeroIsometricArtProps {
  domain: IsometricDomain;
  className?: string;
}

export const CourseHeroIsometricArt = memo(
  ({ domain, className }: CourseHeroIsometricArtProps) => {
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
            <radialGradient
              id={`hero-glow-${domain}`}
              cx="58%"
              cy="50%"
              r="52%"
            >
              <stop
                offset="0%"
                stopColor={palette.leftFill}
                stopOpacity="0.28"
              />
              <stop offset="100%" stopColor="#090b10" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="420" height="210" fill={`url(#hero-glow-${domain})`} />

          <g
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.9"
            strokeDasharray="2 3"
          >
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

          <polygon
            points="248,58 276,72 248,86 220,72"
            fill="none"
            stroke="#365314"
            strokeWidth="1.1"
          />
          <line
            x1="234"
            y1="65"
            x2="262"
            y2="79"
            stroke="#365314"
            strokeWidth="1"
          />
          <line
            x1="262"
            y1="65"
            x2="234"
            y2="79"
            stroke="#365314"
            strokeWidth="1"
          />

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
