import { ReactNode } from "react";
import { Navbar } from "@/common/Navbar";
import { Footer } from "@/components/common/Footer";

interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <section className="bg-[url(https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/hero/gradientBackground.png)] bg-cover bg-center min-h-screen flex flex-col">
      <div className="px-3 sm:px-10 pt-6">
        <Navbar />
      </div>
      <div className="flex-1 px-3 sm:px-10 py-8">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </div>
      <Footer />
    </section>
  );
}

