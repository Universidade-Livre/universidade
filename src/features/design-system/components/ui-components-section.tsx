"use client";

import { DesignSection } from "@/features/design-system/components/design-section";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/shared/components/ui/avatar";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { Progress } from "@/shared/components/ui/progress";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Separator } from "@/shared/components/ui/separator";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Info,
  Loader2,
  Play,
  Search,
} from "lucide-react";
import { useState } from "react";

const PreviewBox = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-3 rounded-xl border border-border bg-card p-5">
    <h3 className="text-sm font-semibold text-foreground">{title}</h3>
    {children}
  </div>
);

export const UiComponentsSection = () => {
  const [checkedA, setCheckedA] = useState(true);
  const [checkedB, setCheckedB] = useState(false);

  return (
    <DesignSection
      id="componentes"
      title="Componentes Base (src/shared/components/ui)"
      description="Todos os primitivos reais do projeto renderizados com as variantes atuais. Novos fluxos devem sempre reutilizar ou estender estes componentes."
    >
      <PreviewBox title="Button — Variantes, tamanhos e estados">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button>Padrão</Button>
            <Button variant="brand">Marca Verde</Button>
            <Button variant="brand-blue">Marca Azul</Button>
            <Button variant="success-subtle">Concluída</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="outline">Contorno</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destrutivo</Button>
            <Button variant="link">Link</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="xs">Extra pequeno</Button>
            <Button size="sm">Pequeno</Button>
            <Button size="default">Padrão</Button>
            <Button size="lg">Grande</Button>
            <Button size="icon" aria-label="Reproduzir">
              <Play className="h-4 w-4" />
            </Button>
            <Button size="icon-sm" variant="outline" aria-label="Buscar">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="brand">
              <span>Continuar trilha</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="brand-blue">Explorar Matemática</Button>
            <Button disabled>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Salvando…</span>
            </Button>
            <Button variant="outline" disabled>
              Desabilitado
            </Button>
          </div>
        </div>
      </PreviewBox>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PreviewBox title="StatusDot (minimalista) & Badge (sutil)">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-[11px] text-muted-foreground">
                Minimalista — padrão para listas e cards (bolinha + texto neutro)
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <StatusDot tone="success">Concluída</StatusDot>
                <StatusDot tone="info">Em andamento</StatusDot>
                <StatusDot tone="neutral">Não iniciada</StatusDot>
                <StatusDot tone="warning">Beta</StatusDot>
                <StatusDot tone="destructive">Erro</StatusDot>
              </div>
            </div>
            <Separator className="data-[orientation=horizontal]:h-px" />
            <div className="space-y-2">
              <p className="text-[11px] text-muted-foreground">
                Badge sutil — quando precisar de caixa (rounded-md, sem borda colorida)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>Padrão</Badge>
                <Badge variant="secondary">Secundário</Badge>
                <Badge variant="outline">Contorno</Badge>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Concluída
                </Badge>
                <Badge variant="info">Em andamento</Badge>
                <Badge variant="warning">Beta</Badge>
                <Badge variant="destructive">Erro</Badge>
                <Badge variant="ghost">Ghost</Badge>
              </div>
            </div>
          </div>
        </PreviewBox>

        <PreviewBox title="Avatar & AvatarGroup">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar>
              <AvatarFallback>JS</AvatarFallback>
            </Avatar>
            <Avatar className="size-10">
              <AvatarFallback className="bg-ubl-green/20 text-ubl-green">
                CC
              </AvatarFallback>
            </Avatar>
            <Avatar className="size-10">
              <AvatarFallback className="bg-ubl-blue/20 text-ubl-blue-text">
                MA
              </AvatarFallback>
            </Avatar>
            <AvatarGroup>
              <Avatar>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>BR</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>CM</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>+12</AvatarGroupCount>
            </AvatarGroup>
          </div>
        </PreviewBox>
      </div>

      <PreviewBox title="Formulários (Input, PasswordInput, Select, Label, Checkbox)">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="design-email">E-mail</Label>
            <Input
              id="design-email"
              type="email"
              placeholder="estudante@universidade.org"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="design-password">Senha</Label>
            <PasswordInput id="design-password" placeholder="Digite sua senha" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="design-course">Curso principal</Label>
            <Select defaultValue="cc">
              <SelectTrigger id="design-course" className="w-full">
                <SelectValue placeholder="Selecione um curso" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cc">Ciência da Computação</SelectItem>
                <SelectItem value="mat">Matemática</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 pt-1">
            <Label>Progresso de exemplo</Label>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="design-lesson-1"
                  checked={checkedA}
                  onCheckedChange={(v) => setCheckedA(v === true)}
                  className="data-[state=checked]:border-ubl-green data-[state=checked]:bg-ubl-green data-[state=checked]:text-background"
                />
                <Label
                  htmlFor="design-lesson-1"
                  className="cursor-pointer text-sm font-normal text-foreground"
                >
                  Aula 01 — Portas lógicas e álgebra booleana
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="design-lesson-2"
                  checked={checkedB}
                  onCheckedChange={(v) => setCheckedB(v === true)}
                  className="data-[state=checked]:border-ubl-green data-[state=checked]:bg-ubl-green data-[state=checked]:text-background"
                />
                <Label
                  htmlFor="design-lesson-2"
                  className="cursor-pointer text-sm font-normal text-foreground"
                >
                  Aula 02 — Mapas de Karnaugh
                </Label>
              </div>
            </div>
          </div>
        </div>
      </PreviewBox>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PreviewBox title="Progress & Skeleton">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="text-muted-foreground">Etapa 1</span>
                <span className="font-medium text-foreground">64%</span>
              </div>
              <Progress value={64} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="text-muted-foreground">Concluída</span>
                <span className="font-medium text-ubl-green">100%</span>
              </div>
              <Progress value={100} />
            </div>
            <Separator className="data-[orientation=horizontal]:h-px" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
            </div>
          </div>
        </PreviewBox>

        <PreviewBox title="Breadcrumb & Overlays (Dialog, Dropdown, Tooltip)">
          <div className="space-y-5">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#layout">Meu Curso</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#cards">
                    Ciência da Computação
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Circuitos Digitais</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex flex-wrap items-center gap-2.5">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Abrir Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirmar ação</DialogTitle>
                    <DialogDescription>
                      Exemplo de modal padrão com hierarquia clara de título, texto de apoio e ações.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" size="sm">
                        Cancelar
                      </Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button size="sm">Confirmar</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <span>Menu</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Filtros</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Todas as disciplinas</DropdownMenuItem>
                  <DropdownMenuItem>Em andamento</DropdownMenuItem>
                  <DropdownMenuItem>Concluídas</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="secondary" size="sm">
                      Tooltip (hover)
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Dica curta de contexto para a ação
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </PreviewBox>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PreviewBox title="Alert">
          <div className="space-y-3">
            <Alert>
              <Info className="h-4 w-4 text-ubl-blue-text" />
              <AlertTitle>Sincronização local</AlertTitle>
              <AlertDescription>
                Seu progresso fica salvo no navegador e pode ser vinculado à sua conta.
              </AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Não foi possível carregar o vídeo</AlertTitle>
              <AlertDescription>
                Verifique se há bloqueadores ativos ou abra a aula diretamente no YouTube.
              </AlertDescription>
            </Alert>
          </div>
        </PreviewBox>

        <PreviewBox title="Card padrão & ScrollArea">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card variant="default" className="py-4">
              <CardHeader className="px-4">
                <CardTitle className="text-sm">Card default</CardTitle>
                <CardDescription className="text-xs">
                  border-border-subtle + bg-card
                </CardDescription>
                <CardAction>
                  <Badge variant="secondary">v1</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="px-4 text-xs text-muted-foreground">
                Variantes: default, flat, muted, outlined e dashed.
              </CardContent>
              <CardFooter className="px-4">
                <Button size="xs" variant="outline">
                  Ação
                </Button>
              </CardFooter>
            </Card>

            <ScrollArea className="h-40 rounded-lg bg-background p-3">
              <ul className="space-y-1.5 text-xs">
                {Array.from({ length: 10 }, (_, idx) => (
                  <li
                    key={idx}
                    className="rounded-md bg-card px-2.5 py-1.5 text-muted-foreground tabular-nums"
                  >
                    {`Aula ${String(idx + 1).padStart(2, "0")} — Conteúdo de exemplo`}
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </PreviewBox>
      </div>
    </DesignSection>
  );
};
