import sectionIllustrationImg from "@/assets/sectionIllustration.png";
import { HomeSection } from "@/features/home/components/home-section";

export const HomeFeaturesSection = () => {
  return (
    <HomeSection
      title="Customize sua trilha"
      description="Reunimos uma biblioteca estruturada de conteúdos gratuitos para você estudar com direção — sem perder a liberdade de escolher o próprio caminho."
      imageSrc={sectionIllustrationImg}
      imageAlt=""
      className="bg-card"
    />
  );
};
