import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export default function CTASection() {
  const { t } = useLanguage();

  return (
    <section className="py-24 bg-primary text-primary-foreground">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.cta.title}</h2>
        <p className="text-lg mb-8 opacity-90">{t.cta.subtitle}</p>
        <Link href="/signup">
          <a>
            <Button
              size="lg"
              variant="outline"
              className="bg-white text-primary hover:bg-white/90 border-0 px-8"
              data-testid="button-cta-signup"
            >
              {t.cta.button}
            </Button>
          </a>
        </Link>
      </div>
    </section>
  );
}
