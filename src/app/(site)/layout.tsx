import { AppProviders } from "@/components/providers/AppProviders";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileDock } from "@/components/layout/MobileDock";
import { Assistant } from "@/components/chatbot/Assistant";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <a href="#conteudo" className="sr-only-focusable fixed left-4 top-4 z-[80] rounded-full bg-noite px-5 py-3 text-branco">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <MobileDock />
      <Assistant />
    </AppProviders>
  );
}
