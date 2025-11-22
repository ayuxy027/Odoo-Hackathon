import { Navbar } from "@/components/common/Navbar";
import { HeroSection } from "@/components/common/HeroSection";

const Landing = () => {
  return (
    <section className="bg-[url(https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/hero/gradientBackground.png)] bg-cover bg-center min-h-screen flex flex-col">
      <div className="px-3 sm:px-10 pt-6">
        <Navbar />
      </div>
      <HeroSection />
    </section>
  );
};

export default Landing;
