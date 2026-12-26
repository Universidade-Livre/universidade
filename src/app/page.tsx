import sectionIllustrationImg from "@/assets/sectionIllustration.png";
import sectionIllustrationAltImg from "@/assets/sectionIllustrationAlt.png";
import HomeHero from "@/features/home/components/home-hero";
import HomeProgress from "@/features/home/components/home-progress";
import { HomeSection } from "@/features/home/components/home-section";
import { Button } from "@/shared/components/ui/button";
import { ArrowRight, MessagesSquare, Send } from "lucide-react";

export const HomePage = () => {
  return (
    <div className="min-h-full h-full bg-transparent text-foreground font-sans">
      <HomeHero />
      <HomeProgress />
      <HomeSection
        title="Customize sua trilha"
        description="Nós organizamos uma completa biblioteca de conteúdos bem avaliados, para então você escolher o jeito que mais combina com seu estilo de aprendizado."
        imageSrc={sectionIllustrationImg}
        imageAlt=""
        className="bg-card"
      />

      <HomeSection
        title="Nossa comunidade pronta para ajudar"
        description="Una-se a outros estudantes e compartilhe suas dúvidas e conhecimentos no nosso Discord ou Telegram."
        imageSrc={sectionIllustrationAltImg}
        imageAlt=""
        imageReverse
        className="bg-muted"
      >
        <div className="mt-6 mb-6 flex flex-wrap items-center gap-3 sm:mb-0">
          <Button
            asChild
            size="lg"
            variant="default"
            className="h-12"
          >
            <a
              href="https://discord.com/invite/eXUBTY6HAu"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <MessagesSquare className="w-4 h-4" />
              <span>Entrar no Discord</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12"
          >
            <a
              href="https://t.me/universidadebrasileiralivre"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Entrar no Telegram</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </Button>
        </div>
      </HomeSection>
    </div>
  );
};

export default HomePage;
