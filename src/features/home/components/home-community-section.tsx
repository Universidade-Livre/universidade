import sectionIllustrationAltImg from "@/assets/sectionIllustrationAlt.png";
import { HomeSection } from "@/features/home/components/home-section";
import { Button } from "@/shared/components/ui/button";
import { ArrowRight, MessagesSquare, Send } from "lucide-react";

const DISCORD_URL = "https://discord.com/invite/eXUBTY6HAu";
const TELEGRAM_URL = "https://t.me/universidadebrasileiralivre";

export const HomeCommunitySection = () => {
  return (
    <HomeSection
      title="Nossa comunidade pronta para ajudar"
      description="Una-se a outros estudantes para tirar dúvidas, compartilhar anotações e acompanhar novidades do currículo no Discord ou Telegram."
      imageSrc={sectionIllustrationAltImg}
      imageAlt=""
      imageReverse
      className="bg-sidebar"
    >
      <div className="mt-4 flex flex-wrap items-center gap-3 pt-2">
        <Button asChild size="lg" variant="secondary" className="h-12 px-6">
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
            <MessagesSquare className="h-4 w-4" />
            <span>Entrar no Discord</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>

        <Button asChild size="lg" variant="outline" className="h-12 px-6">
          <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            <Send className="h-4 w-4" />
            <span>Entrar no Telegram</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </HomeSection>
  );
};
