import sectionIllustrationImg from "@/assets/sectionIllustration.png";
import { HomeSection } from "@/features/home/components/home-section";
import { BookOpen, Compass, Layers } from "lucide-react";

const PILLARS = [
  {
    icon: Compass,
    title: "Curadoria aberta",
    description:
      "Disciplinas organizadas com aulas gratuitas bem avaliadas e bibliografia recomendada.",
  },
  {
    icon: Layers,
    title: "Etapas e pré-requisitos",
    description:
      "Visualize a ordem sugerida ou estude qualquer matéria diretamente no seu ritmo.",
  },
  {
    icon: BookOpen,
    title: "Acompanhamento real",
    description:
      "Marque aulas concluídas, salve anotações locais e sincronize ao entrar na conta.",
  },
] as const;

export const HomeFeaturesSection = () => {
  return (
    <HomeSection
      title="Customize sua trilha"
      description="Reunimos uma biblioteca estruturada de conteúdos gratuitos para você estudar com direção — sem perder a liberdade de escolher o próprio caminho."
      imageSrc={sectionIllustrationImg}
      imageAlt=""
      className="bg-card"
    >
    </HomeSection>
  );
};
