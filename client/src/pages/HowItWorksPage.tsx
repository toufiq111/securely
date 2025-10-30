import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HowItWorksSection from '@/components/HowItWorksSection';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HowItWorksPage() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <section className="py-16 bg-gradient-to-r from-primary/10 to-chart-2/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.howItWorks.title}</h1>
            <p className="text-lg text-muted-foreground">
              {t.solution.subtitle}
            </p>
          </div>
        </section>
        <HowItWorksSection />
      </main>
      <Footer />
    </div>
  );
}
