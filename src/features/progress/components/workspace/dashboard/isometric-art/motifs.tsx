import { normalizeArtKey } from "@/features/progress/components/workspace/dashboard/isometric-art/palettes";
import {
  IsoBlock,
  IsoCylinder,
} from "@/features/progress/components/workspace/dashboard/isometric-art/primitives";
import type { IsometricMotifDefinition } from "@/features/progress/components/workspace/dashboard/isometric-art/types";

/**
 * Single source of truth for all subject isometric artworks.
 * Order determines keyword-matching precedence in `pickMotifForSlug`.
 * To add or remove an artwork, edit only this registry.
 */
export const ISOMETRIC_MOTIFS = [
  {
    id: "vector-vault",
    label: "Banco de Dados & Cofre",
    description: "Cilindros de armazenamento com lupa de consulta.",
    defaultDomain: "computacao",
    keywords: ["banco-de-dados", "criptografia", "seguranca"],
    render: (p) => (
      <g>
        <IsoCylinder cx={108} cy={64} rx={26} ry={11} d={10} top="#cbd5e1" side={p.rightFill} stroke={p.stroke} />
        <IsoCylinder cx={108} cy={51} rx={26} ry={11} d={10} top="#cbd5e1" side={p.rightFill} stroke={p.stroke} />
        <IsoCylinder cx={108} cy={38} rx={26} ry={11} d={10} top={p.topFill} side={p.leftFill} stroke={p.stroke} />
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
    ),
  },
  {
    id: "wave-field",
    label: "Campo de Ondas",
    description: "Ondas ortogonais de eletromagnetismo e física ondulatória.",
    defaultDomain: "fisica",
    keywords: ["fisica-geral-ii", "fisica-geral-iii", "eletromagnet"],
    render: (p) => (
      <g>
        <line x1="60" y1="60" x2="162" y2="60" stroke={p.topFill} strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
        <path
          d="M 62 60 Q 75 24 88 60 T 114 60 T 140 60 T 160 60"
          fill={p.leftFill}
          fillOpacity="0.22"
          stroke={p.accentTop}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 62 60 Q 75 74 88 60 T 114 60 T 140 60 T 160 60"
          fill={p.accentSide}
          fillOpacity="0.18"
          stroke={p.topFill}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="75" cy="42" r="3.2" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.1" />
        <circle cx="101" cy="78" r="3.2" fill={p.topFill} stroke={p.stroke} strokeWidth="1.1" />
        <circle cx="127" cy="42" r="3.2" fill="#ffffff" stroke={p.stroke} strokeWidth="1.1" />
      </g>
    ),
  },
  {
    id: "atom-orbitals",
    label: "Átomo & Orbitais",
    description: "Núcleo isométrico com orbitais elípticos para física e quântica.",
    defaultDomain: "fisica",
    keywords: ["fisica", "quantica", "mecanica"],
    render: (p) => (
      <g>
        <g fill="none" stroke={p.topFill} strokeWidth="1.4" opacity="0.72">
          <ellipse cx="110" cy="56" rx="44" ry="15" transform="rotate(-24 110 56)" />
          <ellipse cx="110" cy="56" rx="44" ry="15" transform="rotate(24 110 56)" />
          <ellipse cx="110" cy="56" rx="44" ry="15" transform="rotate(90 110 56)" stroke={p.accentTop} opacity="0.6" />
        </g>
        <IsoBlock cx={110} cy={52} w={11} h={6} d={10} top={p.accentTop} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <circle cx="148" cy="40" r="3.8" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="72" cy="72" r="3.8" fill={p.topFill} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="110" cy="14" r="3.5" fill="#ffffff" stroke={p.stroke} strokeWidth="1.2" />
      </g>
    ),
  },
  {
    id: "automaton-states",
    label: "Autômato Finito",
    description: "Estados com transições e estado de aceitação duplo.",
    defaultDomain: "computacao",
    keywords: ["automatos", "linguagens-formais"],
    render: (p) => (
      <g>
        <g fill="none" stroke={p.topFill} strokeWidth="1.6" strokeLinecap="round">
          <path d="M 54 64 L 68 64" stroke={p.accentTop} strokeWidth="2" />
          <path d="M 86 58 Q 108 32 132 52" />
          <path d="M 132 66 Q 110 88 86 68" strokeDasharray="3 3" opacity="0.75" />
          <path d="M 104 34 C 98 16, 122 16, 116 34" stroke={p.accentTop} />
        </g>
        <IsoCylinder cx={82} cy={64} rx={14} ry={7} d={8} top={p.topFill} side={p.rightFill} stroke={p.stroke} />
        <IsoCylinder cx={110} cy={40} rx={14} ry={7} d={8} top="#ffffff" side={p.leftFill} stroke={p.stroke} />
        <IsoCylinder cx={139} cy={62} rx={15} ry={7.5} d={8} top={p.accentTop} side={p.accentSide} stroke={p.stroke} doubleRing />
      </g>
    ),
  },
  {
    id: "turing-tape",
    label: "Máquina de Turing",
    description: "Fita binária atravessando unidade de leitura e controle 3D.",
    defaultDomain: "computacao",
    keywords: ["teoria-da-computacao"],
    render: (p) => (
      <g>
        {/* Horizontal isometric tape strip with 5 cells */}
        <g stroke={p.stroke} strokeWidth="1.25" strokeLinejoin="round">
          <rect x="44" y="52" width="132" height="26" rx="4" fill="#0f172a" />
          {/* Tape cell dividers */}
          <line x1="70" y1="52" x2="70" y2="78" stroke={p.leftFill} strokeOpacity="0.4" />
          <line x1="96" y1="52" x2="96" y2="78" stroke={p.leftFill} strokeOpacity="0.4" />
          <line x1="124" y1="52" x2="124" y2="78" stroke={p.leftFill} strokeOpacity="0.4" />
          <line x1="150" y1="52" x2="150" y2="78" stroke={p.leftFill} strokeOpacity="0.4" />
          {/* Active center cell highlight */}
          <rect x="96" y="52" width="28" height="26" fill={p.accentSide} fillOpacity="0.28" stroke={p.accentTop} strokeWidth="1.5" />
        </g>
        {/* Binary symbols in cells (drawn with crisp SVG paths) */}
        <g fill="none" stroke={p.topFill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* 0 */}
          <rect x="53" y="60" width="8" height="10" rx="3.5" opacity="0.7" />
          {/* 1 */}
          <line x1="83" y1="60" x2="83" y2="70" opacity="0.85" />
          {/* Active 1 */}
          <line x1="110" y1="59" x2="110" y2="71" stroke={p.accentTop} strokeWidth="2.5" />
          {/* 0 */}
          <rect x="133" y="60" width="8" height="10" rx="3.5" opacity="0.85" />
          {/* 1 */}
          <line x1="163" y1="60" x2="163" y2="70" opacity="0.7" />
        </g>
        {/* Scanner beam */}
        <polygon points="103,44 117,44 122,52 98,52" fill={p.accentTop} fillOpacity="0.32" />
        {/* 3D Read/Write Control Head above active cell */}
        <IsoBlock cx={110} cy={30} w={20} h={9} d={11} top={p.accentTop} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <circle cx="110" cy="30" r="2.6" fill="#ffffff" />
      </g>
    ),
  },
  {
    id: "syntax-tree",
    label: "Árvore Sintática (AST)",
    description: "Estrutura hierárquica de nós para compiladores e parsers.",
    defaultDomain: "computacao",
    keywords: ["compiladores"],
    render: (p) => (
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
    ),
  },
  {
    id: "neural-layers",
    label: "Camadas Neurais",
    description: "Planos de neurônios conectados para Deep Learning e ML.",
    defaultDomain: "ia",
    keywords: [
      "deep-learning",
      "aprendizado-de-maquina",
      "machine-learning",
      "ciencia-de-dados",
    ],
    render: (p) => (
      <g>
        <g stroke={p.topFill} strokeWidth="1" opacity="0.55">
          <line x1="74" y1="44" x2="110" y2="34" />
          <line x1="74" y1="44" x2="110" y2="56" />
          <line x1="74" y1="68" x2="110" y2="56" />
          <line x1="74" y1="68" x2="110" y2="78" />
          <line x1="110" y1="34" x2="146" y2="46" />
          <line x1="110" y1="56" x2="146" y2="46" />
          <line x1="110" y1="56" x2="146" y2="68" />
          <line x1="110" y1="78" x2="146" y2="68" />
        </g>
        <polygon points="66,30 82,38 82,82 66,74" fill={p.leftFill} fillOpacity="0.22" stroke={p.leftFill} strokeWidth="1" />
        <polygon points="102,20 118,28 118,92 102,84" fill={p.accentSide} fillOpacity="0.2" stroke={p.accentTop} strokeWidth="1" />
        <polygon points="138,32 154,40 154,84 138,76" fill={p.leftFill} fillOpacity="0.22" stroke={p.leftFill} strokeWidth="1" />
        <circle cx="74" cy="44" r="4" fill={p.topFill} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="74" cy="68" r="4" fill={p.topFill} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="110" cy="34" r="4.5" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="110" cy="56" r="5" fill="#ffffff" stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="110" cy="78" r="4.5" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="146" cy="46" r="4.5" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.2" />
        <circle cx="146" cy="68" r="4.5" fill={p.topFill} stroke={p.stroke} strokeWidth="1.2" />
      </g>
    ),
  },
  {
    id: "tensor-cube",
    label: "Hipercubo Tensorial",
    description: "Tesserato 3D com núcleo suspenso para IA e Computação Gráfica.",
    defaultDomain: "ia",
    keywords: [
      "inteligencia-artificial",
      "llm",
      "rag",
      "agentes",
      "computacao-grafica",
      "processamento-digital-de-imagens",
    ],
    render: (p) => (
      <g>
        {/* Outer translucent isometric cube frame */}
        <polygon
          points="110,18 148,37 148,75 110,94 72,75 72,37"
          fill={p.leftFill}
          fillOpacity="0.14"
          stroke={p.topFill}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Outer back edges */}
        <g stroke={p.leftFill} strokeWidth="1.1" strokeDasharray="3 3" opacity="0.6">
          <line x1="110" y1="18" x2="110" y2="56" />
          <line x1="72" y1="75" x2="110" y2="56" />
          <line x1="148" y1="75" x2="110" y2="56" />
        </g>
        {/* Struts connecting outer vertices to inner core */}
        <g stroke={p.accentTop} strokeWidth="1.2" opacity="0.75">
          <line x1="110" y1="18" x2="110" y2="39" />
          <line x1="72" y1="37" x2="94" y2="48" />
          <line x1="148" y1="37" x2="126" y2="48" />
          <line x1="72" y1="75" x2="94" y2="66" />
          <line x1="148" y1="75" x2="126" y2="66" />
          <line x1="110" y1="94" x2="110" y2="75" />
        </g>
        {/* Glowing inner core cube */}
        <IsoBlock cx={110} cy={48} w={16} h={9} d={18} top={p.accentTop} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        {/* Outer front wireframe edges */}
        <g stroke={p.topFill} strokeWidth="1.4" opacity="0.85">
          <line x1="72" y1="37" x2="110" y2="56" />
          <line x1="148" y1="37" x2="110" y2="56" />
          <line x1="110" y1="56" x2="110" y2="94" />
        </g>
        {/* Vertex nodes */}
        <circle cx="110" cy="18" r="2.6" fill="#ffffff" />
        <circle cx="72" cy="37" r="2.4" fill={p.topFill} />
        <circle cx="148" cy="37" r="2.4" fill={p.topFill} />
        <circle cx="110" cy="94" r="2.6" fill={p.accentTop} />
      </g>
    ),
  },
  {
    id: "logic-gates",
    label: "Circuitos & Hardware",
    description: "Chip isométrico e trilhas para circuitos, arquitetura e embarcados.",
    defaultDomain: "computacao",
    keywords: ["circuitos", "arquitetura-de-computadores", "embarcados"],
    render: (p) => (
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
    ),
  },
  {
    id: "compute-stack",
    label: "Pilha de Sistemas",
    description: "Camadas empilhadas para SO, containers e APIs.",
    defaultDomain: "computacao",
    keywords: ["sistemas-operacionais", "docker", "apis"],
    render: (p) => (
      <g>
        <IsoBlock cx={110} cy={65} w={34} h={16} d={7} top="#bae6fd" left="#38bdf8" right="#0284c7" stroke={p.stroke} />
        <IsoBlock cx={110} cy={51} w={34} h={16} d={7} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={110} cy={37} w={34} h={16} d={7} top={p.accentTop} left={p.accentSide} right="#65a30d" stroke={p.stroke} />
      </g>
    ),
  },
  {
    id: "agent-network",
    label: "Rede & Grafos",
    description: "Nó central conectado a satélites para redes, distribuídos e grafos.",
    defaultDomain: "computacao",
    keywords: ["redes", "distribuidos", "grafos"],
    render: (p) => (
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
    ),
  },
  {
    id: "matrix-grid",
    label: "Matriz [A]",
    description: "Colchetes matriciais 3D com diagonal principal para Álgebra Linear.",
    defaultDomain: "matematica",
    keywords: [
      "algebra",
      "algebricas",
      "aneis",
      "corpos",
      "metodos-numericos",
      "programacao-linear",
      "programacao-matematica",
    ],
    render: (p) => (
      <g>
        {/* Subtle backing plate */}
        <rect
          x="64"
          y="22"
          width="92"
          height="68"
          rx="8"
          fill="#0f172a"
          fillOpacity="0.55"
          stroke={p.leftFill}
          strokeOpacity="0.25"
        />
        {/* 3D Left and Right Matrix Brackets [ ] */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Extrusion shadow */}
          <path d="M 80 30 L 70 30 L 70 82 L 80 82" transform="translate(3, 3)" stroke={p.rightFill} strokeWidth="4" />
          <path d="M 140 30 L 150 30 L 150 82 L 140 82" transform="translate(3, 3)" stroke={p.rightFill} strokeWidth="4" />
          {/* Front bright brackets */}
          <path d="M 80 30 L 70 30 L 70 82 L 80 82" stroke={p.topFill} strokeWidth="3.5" />
          <path d="M 140 30 L 150 30 L 150 82 L 140 82" stroke={p.topFill} strokeWidth="3.5" />
        </g>
        {/* Main diagonal connector line */}
        <line
          x1="90"
          y1="38"
          x2="130"
          y2="74"
          stroke={p.accentTop}
          strokeWidth="1.4"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        {/* Clean 3x3 matrix entries (main diagonal highlighted in accent) */}
        {[
          { x: 90, y: 38, diag: true },
          { x: 110, y: 38, diag: false },
          { x: 130, y: 38, diag: false },
          { x: 90, y: 56, diag: false },
          { x: 110, y: 56, diag: true },
          { x: 130, y: 56, diag: false },
          { x: 90, y: 74, diag: false },
          { x: 110, y: 74, diag: false },
          { x: 130, y: 74, diag: true },
        ].map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x - 6}
            y={cell.y - 6}
            width="12"
            height="12"
            rx="3"
            fill={cell.diag ? p.accentTop : p.leftFill}
            fillOpacity={cell.diag ? 1 : 0.45}
            stroke={p.stroke}
            strokeWidth="1.2"
          />
        ))}
      </g>
    ),
  },
  {
    id: "function-graph",
    label: "Funções f(x)",
    description: "Curva contínua sobre plano cartesiano isométrico para Cálculo I e EDO.",
    defaultDomain: "matematica",
    exactSlugs: ["calculo-i"],
    keywords: [
      "calculo-i-matematica",
      "ingredientes-basicos-para-o-calculo",
      "analise-na-reta",
      "equacoes-diferenciais-ordinarias",
    ],
    render: (p) => (
      <g>
        <IsoBlock cx={110} cy={64} w={46} h={23} d={6} top="#0f172a" left={p.rightFill} right={p.stroke} stroke={p.stroke} />
        <g stroke={p.topFill} strokeWidth="1.3" opacity="0.7">
          <line x1="76" y1="74" x2="144" y2="46" />
          <line x1="88" y1="48" x2="132" y2="76" />
        </g>
        <g stroke={p.leftFill} strokeWidth="1.1" strokeDasharray="2.5 2.5" opacity="0.75">
          <line x1="88" y1="44" x2="88" y2="66" />
          <line x1="112" y1="30" x2="112" y2="58" />
          <line x1="136" y1="40" x2="136" y2="52" />
        </g>
        <path
          d="M 74 62 C 88 30, 106 24, 120 42 C 130 54, 140 32, 148 26 L 148 46 L 74 72 Z"
          fill={p.leftFill}
          fillOpacity="0.22"
        />
        <path
          d="M 74 62 C 88 30, 106 24, 120 42 C 130 54, 140 32, 148 26"
          fill="none"
          stroke={p.accentTop}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="98" cy="33" r="3.4" fill="#ffffff" stroke={p.stroke} strokeWidth="1.1" />
        <circle cx="122" cy="44" r="3.4" fill={p.accentTop} stroke={p.stroke} strokeWidth="1.1" />
        <circle cx="148" cy="26" r="3.4" fill={p.topFill} stroke={p.stroke} strokeWidth="1.1" />
      </g>
    ),
  },
  {
    id: "riemann-bars",
    label: "Integral de Riemann",
    description: "Colunas prismáticas sob curva contínua para Cálculo II/III/IV e EDP.",
    defaultDomain: "matematica",
    keywords: ["calculo", "analise-complexa", "equacoes-diferenciais"],
    render: (p) => (
      <g>
        <polygon
          points="64,76 112,52 158,74 110,98"
          fill={p.leftFill}
          fillOpacity="0.16"
          stroke={p.leftFill}
          strokeWidth="1"
        />
        <IsoBlock cx={84} cy={62} w={11} h={5.5} d={16} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={102} cy={50} w={11} h={5.5} d={26} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={120} cy={41} w={11} h={5.5} d={34} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={138} cy={55} w={11} h={5.5} d={22} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <path
          d="M 74 62 Q 102 32 120 34 T 150 54"
          fill="none"
          stroke={p.accentTop}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="120" cy="34" r="3" fill="#ffffff" />
      </g>
    ),
  },
  {
    id: "manifold-axes",
    label: "Eixos 3D & Manifold",
    description: "Sistema de coordenadas 3D com superfície e vetor para Geometria e Topologia.",
    defaultDomain: "matematica",
    keywords: ["geometria", "topologia"],
    render: (p) => (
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
    ),
  },
  {
    id: "sigma-summation",
    label: "Somatório Σ",
    description: "Símbolo Σ extrudado em 3D para Discreta, Probabilidade e Conjuntos.",
    defaultDomain: "matematica",
    keywords: [
      "matematica-discreta",
      "probabilidade",
      "estatistica",
      "teoria-dos-numeros",
      "teoria-dos-conjuntos",
      "historia-da-matematica",
      "metodologia",
    ],
    render: (p) => (
      <g>
        <IsoBlock cx={110} cy={76} w={42} h={19} d={6} top="#0f172a" left={p.rightFill} right={p.stroke} stroke={p.stroke} />
        <g stroke={p.stroke} strokeWidth="1.25" strokeLinejoin="round">
          <path
            d="M 88 26 L 138 26 L 138 35 L 106 35 L 122 53 L 106 71 L 138 71 L 138 80 L 88 80 L 88 71 L 108 53 L 88 35 Z"
            transform="translate(5, 4)"
            fill={p.rightFill}
          />
          <path
            d="M 88 26 L 138 26 L 138 35 L 106 35 L 122 53 L 106 71 L 138 71 L 138 80 L 88 80 L 88 71 L 108 53 L 88 35 Z"
            fill={p.topFill}
          />
        </g>
        <IsoBlock cx={148} cy={30} w={7} h={3.8} d={6} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={72} cy={70} w={7} h={3.8} d={6} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
      </g>
    ),
  },
  {
    id: "linked-pipeline",
    label: "Pipeline & Ponteiros",
    description: "Blocos encadeados para Estruturas de Dados e Análise de Algoritmos.",
    defaultDomain: "computacao",
    keywords: ["estruturas-de-dados", "analise-de-algoritmos"],
    render: (p) => (
      <g>
        <g stroke={p.accentTop} strokeWidth="2" strokeLinecap="round">
          <line x1="80" y1="66" x2="110" y2="51" />
          <line x1="110" y1="51" x2="140" y2="36" />
        </g>
        <IsoBlock cx={76} cy={66} w={13} h={7} d={12} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={110} cy={49} w={15} h={8} d={14} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={144} cy={34} w={13} h={7} d={12} top="#ffffff" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <circle cx="94" cy="59" r="2.8" fill={p.accentTop} />
        <circle cx="127" cy="42" r="2.8" fill={p.accentTop} />
      </g>
    ),
  },
  {
    id: "code-matrices",
    label: "Camadas de Código",
    description: "Placas empilhadas para paradigmas funcional e lógico.",
    defaultDomain: "computacao",
    keywords: ["haskell", "programacao-logica"],
    render: (p) => (
      <g>
        <IsoBlock cx={110} cy={64} w={36} h={18} d={5} top={p.topFill} left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={110} cy={53} w={36} h={18} d={5} top="#f8fafc" left={p.leftFill} right={p.rightFill} stroke={p.stroke} />
        <IsoBlock cx={110} cy={42} w={36} h={18} d={5} top="#ffffff" left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
        <line x1="97" y1="40" x2="113" y2="32" stroke={p.rightFill} strokeWidth="2" strokeLinecap="round" />
        <line x1="103" y1="45" x2="122" y2="36" stroke={p.leftFill} strokeWidth="2" strokeLinecap="round" />
        <line x1="108" y1="50" x2="125" y2="42" stroke={p.accentSide} strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: "terminal-window",
    label: "Janela de Código",
    description: "Editor isométrico com sintaxe e cursor para Programação e Engenharia.",
    defaultDomain: "computacao",
    keywords: ["programacao", "python", "engenharia-de-software", "git"],
    render: (p) => (
      <g>
        <IsoBlock cx={110} cy={62} w={42} h={21} d={7} top="#0f172a" left={p.rightFill} right={p.stroke} stroke={p.stroke} />
        <polygon points="110,41 152,62 142,67 100,46" fill={p.leftFill} fillOpacity="0.3" />
        <circle cx="109" cy="46" r="1.8" fill={p.accentTop} />
        <circle cx="115" cy="49" r="1.8" fill={p.leftFill} />
        <circle cx="121" cy="52" r="1.8" fill={p.topFill} />
        <g strokeWidth="2.2" strokeLinecap="round">
          <line x1="90" y1="57" x2="108" y2="66" stroke={p.accentTop} />
          <line x1="84" y1="62" x2="114" y2="77" stroke={p.topFill} />
          <line x1="96" y1="60" x2="122" y2="73" stroke={p.leftFill} />
          <line x1="112" y1="59" x2="130" y2="68" stroke={p.accentSide} />
        </g>
        <IsoBlock cx={138} cy={40} w={8} h={4.5} d={8} top={p.accentTop} left={p.accentSide} right={p.rightFill} stroke={p.stroke} />
      </g>
    ),
  },
] as const satisfies readonly IsometricMotifDefinition[];

export type IsometricMotif = (typeof ISOMETRIC_MOTIFS)[number]["id"];

export const ISOMETRIC_MOTIF_MAP: ReadonlyMap<
  IsometricMotif,
  (typeof ISOMETRIC_MOTIFS)[number]
> = new Map(ISOMETRIC_MOTIFS.map((item) => [item.id, item]));

const hashString = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const pickMotifForSlug = (slug: string): IsometricMotif => {
  const normalized = normalizeArtKey(slug);

  for (const motif of ISOMETRIC_MOTIFS) {
    const exactSlugs: readonly string[] | undefined =
      "exactSlugs" in motif ? motif.exactSlugs : undefined;

    if (exactSlugs?.includes(normalized)) {
      return motif.id;
    }
    if (motif.keywords.some((keyword) => normalized.includes(keyword))) {
      return motif.id;
    }
  }

  return (
    ISOMETRIC_MOTIFS[hashString(slug) % ISOMETRIC_MOTIFS.length]?.id ??
    "tensor-cube"
  );
};
