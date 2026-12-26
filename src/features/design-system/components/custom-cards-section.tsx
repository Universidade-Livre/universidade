"use client";

import { DesignSection } from "@/features/design-system/components/design-section";
import {
  CourseHeroIsometricArt,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Progress } from "@/shared/components/ui/progress";
import { StatCard } from "@/shared/components/ui/stat-card";
import { Surface } from "@/shared/components/ui/surface";
import { cn } from "@/shared/lib/utils";
import {
  ArrowRight,
  Binary,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Inbox,
  MessageSquare,
  Play,
} from "lucide-react";
import { useState } from "react";

const SUBJECT_SAMPLES = [
  {
    number: "01",
    name: "Circuitos Digitais",
    domain: "computacao" as const,
    motif: "logic-gates" as const,
    completed: 93,
    total: 93,
    percentage: 100,
    duration: "30h 33min",
    status: "completed" as const,
  },
  {
    number: "02",
    name: "Álgebra Linear I",
    domain: "matematica" as const,
    motif: "manifold-axes" as const,
    completed: 18,
    total: 42,
    percentage: 43,
    duration: "19h 10min",
    status: "in_progress" as const,
  },
  {
    number: "03",
    name: "Estruturas de Dados",
    domain: "computacao" as const,
    motif: "syntax-tree" as const,
    completed: 0,
    total: 54,
    percentage: 0,
    duration: "24h 05min",
    status: "not_started" as const,
  },
];

const RESOURCE_CARDS = [
  {
    icon: FlaskConical,
    title: "Laboratório prático",
    meta: "40 min · Python",
    description: "Roteiro guiado passo a passo para testar invariantes em ambiente local.",
    badge: "Prática",
  },
  {
    icon: HelpCircle,
    title: "Banco de questões",
    meta: "18 exercícios",
    description: "Questões comentadas para fixação antes de avançar para a próxima etapa.",
    badge: "Revisão",
  },
  {
    icon: FileText,
    title: "Documento em texto",
    meta: "Leitura · 12 min",
    description: "Resumo estruturado com definições, demonstrações e exemplos resolvidos.",
    badge: "Leitura",
  },
  {
    icon: MessageSquare,
    title: "Debate da disciplina",
    meta: "Comunidade",
    description: "Dúvidas abertas, resoluções colaborativas e referências extras.",
    badge: "Fórum",
  },
];

export const CustomCardsSection = () => {
  const [lessonDone, setLessonDone] = useState(false);

  return (
    <DesignSection
      id="cards"
      title="Cards Customizados da UBL"
      description="Proposta de anatomia canônica para os principais cards da plataforma — mantendo densidade equilibrada, contraste claro e os ícones/ilustrações isométricas oficiais."
    >
      {/* 1. Course Track Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          1. Course Track Card (trilhas oficiais)
        </h3>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card">
            <div className="relative h-28 overflow-hidden">
              <CourseHeroIsometricArt
                domain="computacao"
                className="h-full w-full"
              />
              <div className="absolute inset-0 bg-linear-to-r from-card via-card/85 to-transparent" />
              <div className="relative z-10 flex h-full items-center gap-3.5 px-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background text-ubl-green">
                  <Binary className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold tracking-tight text-foreground">
                    Ciência da Computação
                  </h4>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    7 etapas · 35 disciplinas · 1.240 aulas
                  </p>
                </div>
              </div>
            </div>
            <div className="h-0.5 w-full bg-ubl-green" />
            <div className="flex flex-1 flex-col justify-between gap-5 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Da arquitetura de computadores e algoritmos até sistemas distribuídos, compiladores e engenharia de software.
              </p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="text-muted-foreground">
                      124 de 1.240 aulas concluídas
                    </span>
                    <span className="font-medium text-foreground">10%</span>
                  </div>
                  <Progress value={10} className="h-1.5" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <GitBranch className="h-3.5 w-3.5 text-ubl-green" />
                    Ver grade
                  </span>
                  <Button size="sm" variant="brand">
                    <span>Continuar trilha</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card">
            <div className="relative h-28 overflow-hidden">
              <CourseHeroIsometricArt
                domain="matematica"
                className="h-full w-full"
              />
              <div className="absolute inset-0 bg-linear-to-r from-card via-card/85 to-transparent" />
              <div className="relative z-10 flex h-full items-center gap-3.5 px-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background text-ubl-blue-text">
                  <Calculator className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold tracking-tight text-foreground">
                    Matemática
                  </h4>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    6 etapas · 28 disciplinas · 980 aulas
                  </p>
                </div>
              </div>
            </div>
            <div className="h-0.5 w-full bg-ubl-blue" />
            <div className="flex flex-1 flex-col justify-between gap-5 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Fundamentos de lógica, cálculo, álgebra linear e probabilidade para base teórica sólida.
              </p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="text-muted-foreground">
                      Nenhuma aula concluída ainda
                    </span>
                    <span className="font-medium text-foreground">0%</span>
                  </div>
                  <Progress value={0} className="h-1.5" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <GitBranch className="h-3.5 w-3.5 text-ubl-blue-text" />
                    Ver grade
                  </span>
                  <Button size="sm" variant="brand-blue">
                    <span>Acessar trilha</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* 2. Subject Progress Tiles */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          2. Subject Progress Tile (3 estados com SubjectIsometricArt)
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SUBJECT_SAMPLES.map((item) => (
            <article
              key={item.number}
              className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card transition-colors hover:border-border-strong"
            >
              <div className="relative h-28 w-full">
                <SubjectIsometricArt
                  motif={item.motif}
                  domain={item.domain}
                  className="h-full w-full"
                />
                <span className="absolute left-3 top-3 inline-flex h-6 min-w-7 items-center justify-center rounded-md bg-background px-1.5 text-xs font-semibold tabular-nums text-foreground">
                  {item.number}
                </span>
                <div className="absolute right-3 top-3 rounded-md bg-background px-2.5 py-1">
                  <StatusDot
                    tone={
                      item.status === "completed"
                        ? "success"
                        : item.status === "in_progress"
                          ? "info"
                          : "neutral"
                    }
                  >
                    {item.status === "completed"
                      ? "Concluída"
                      : item.status === "in_progress"
                        ? "Em andamento"
                        : "Não iniciada"}
                  </StatusDot>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div className="space-y-1.5">
                  <h4 className="text-base font-semibold leading-snug text-foreground">
                    {item.name}
                  </h4>
                  <p className="flex items-center gap-3 text-xs tabular-nums text-muted-foreground">
                    <span>{`${item.total} aulas`}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3 w-3" />
                      {item.duration}
                    </span>
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-muted-foreground">
                      {`${item.completed} / ${item.total}`}
                    </span>
                    <span className="font-medium text-foreground">
                      {`${item.percentage}%`}
                    </span>
                  </div>
                  <Progress value={item.percentage} className="h-1.5" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 3. Metric / Stat Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          3. Metric / Stat Card (compacto, tabular-nums)
        </h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Disciplinas concluídas"
            value="6 / 35"
            hint="Etapa 1 completa"
            tone="success"
          />
          <StatCard
            label="Aulas assistidas"
            value="124"
            hint="de 1.240 no currículo"
          />
          <StatCard
            label="Carga estudada"
            value="42h 15m"
            hint="média de 4h/semana"
            tone="info"
          />
          <StatCard
            label="Livros indicados"
            value="38"
            hint="bibliografia aberta"
          />
        </div>
      </div>

      {/* 4. Lesson Row & Completion Button */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          4. Ação de aula (padrão oficial do botão concluir)
        </h3>
        <Surface
          border="subtle"
          padding="sm"
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold tabular-nums text-foreground">
              04
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Minimização de funções booleanas
              </p>
              <p className="flex items-center gap-2 text-xs tabular-nums text-muted-foreground">
                <Play className="h-3 w-3" />
                <span>Vídeo · 22 min</span>
                <BookOpen className="ml-1 h-3 w-3" />
                <span>Cap. 3 recomendado</span>
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant={lessonDone ? "success-subtle" : "default"}
            onClick={() => setLessonDone((prev) => !prev)}
            className={cn(
              !lessonDone &&
                "bg-muted-foreground font-semibold text-background hover:bg-muted-foreground/90",
            )}
          >
            {lessonDone ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Aula concluída</span>
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                <span>Marcar como concluída</span>
              </>
            )}
          </Button>
        </Surface>
      </div>

      {/* 5. Future Resource Cards + Empty State */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            5. Resource Cards (labs, questões, documentos, comunidade)
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RESOURCE_CARDS.map((res) => {
              const Icon = res.icon;
              return (
                <Surface
                  key={res.title}
                  border="none"
                  padding="sm"
                  interactive
                  className="flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary text-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <Badge variant="secondary">{res.badge}</Badge>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">
                      {res.title}
                    </h4>
                    <p className="text-[11px] tabular-nums text-muted-foreground">
                      {res.meta}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {res.description}
                  </p>
                </Surface>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            6. Empty State
          </h3>
          <EmptyState
            className="flex-1"
            icon={<Inbox />}
            title="Nenhuma disciplina encontrada"
            description="Nenhum item corresponde ao filtro atual. Limpe a busca para visualizar toda a grade."
            action={
              <Button size="sm" variant="outline">
                Limpar filtros
              </Button>
            }
          />
        </div>
      </div>
    </DesignSection>
  );
};
