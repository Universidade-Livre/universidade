import { HomeCommunitySection } from "@/features/home/components/home-community-section";
import { HomeFeaturesSection } from "@/features/home/components/home-features-section";
import HomeHero from "@/features/home/components/home-hero";
import HomeProgress from "@/features/home/components/home-progress";
import { HomeTracksSection } from "@/features/home/components/home-tracks-section";

export const HomePage = () => {
  return (
    <div className="flex min-h-full flex-col bg-transparent text-foreground">
      <HomeHero />
      <HomeProgress />
      <HomeFeaturesSection />
      <HomeTracksSection />
      <HomeCommunitySection />
    </div>
  );
};

export default HomePage;
