import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import { Card } from '@/components/ui/card';
import { ShieldCheck, Users, FileText, HelpCircle, DollarSign } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function WhySecurely() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-background">
        {/* Hero Section */}
        <section className="py-16 bg-muted/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="title-why-securely">
              {t.whySecurely.title}
            </h1>
            <p className="text-xl text-muted-foreground" data-testid="text-why-subtitle">
              {t.whySecurely.subtitle}
            </p>
          </div>
        </section>

        {/* Built For Section */}
        <section className="py-16 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center" data-testid="title-built-for">
              {t.builtFor.title}
            </h2>
            <p className="text-lg text-muted-foreground mb-4" data-testid="text-built-for-p1">
              {t.builtFor.p1}
            </p>
            <p className="text-lg font-semibold mb-3" data-testid="text-built-for-p2">
              {t.builtFor.p2}
            </p>
            <ul className="list-disc list-inside space-y-2 mb-6 text-muted-foreground" data-testid="list-industries">
              {t.builtFor.industries.map((industry: string, index: number) => (
                <li key={index} className="ml-4">{industry}</li>
              ))}
            </ul>
            <p className="text-lg text-muted-foreground italic" data-testid="text-built-for-p3">
              {t.builtFor.p3}
            </p>
          </div>
        </section>

        {/* Protection Section */}
        <section className="py-16 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center" data-testid="title-protection">
              {t.protection.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* For Buyers */}
              <Card className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <ShieldCheck className="h-8 w-8 text-chart-1" />
                  <h3 className="text-2xl font-bold" data-testid="title-for-buyers">{t.protection.buyersTitle}</h3>
                </div>
                <ul className="space-y-4" data-testid="list-buyers-points">
                  {t.protection.buyersPoints.map((point: string, index: number) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="mt-1 rounded-full bg-chart-1/10 p-1">
                        <div className="h-2 w-2 rounded-full bg-chart-1" />
                      </div>
                      <span className="text-muted-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* For Sellers */}
              <Card className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Users className="h-8 w-8 text-primary" />
                  <h3 className="text-2xl font-bold" data-testid="title-for-sellers">{t.protection.sellersTitle}</h3>
                </div>
                <ul className="space-y-4" data-testid="list-sellers-points">
                  {t.protection.sellersPoints.map((point: string, index: number) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="mt-1 rounded-full bg-primary/10 p-1">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                      </div>
                      <span className="text-muted-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </section>

        {/* Disputes Section */}
        <section className="py-16 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center" data-testid="title-disputes">
              {t.disputes.title}
            </h2>
            <h3 className="text-xl font-semibold text-center text-primary mb-6" data-testid="subtitle-disputes">
              {t.disputes.subtitle}
            </h3>
            <p className="text-lg text-muted-foreground mb-6" data-testid="text-disputes-description">
              {t.disputes.description}
            </p>
            <p className="text-lg font-semibold mb-4" data-testid="text-with-securely">
              {t.disputes.withSecurely}
            </p>
            <ul className="space-y-3 mb-6" data-testid="list-dispute-points">
              {t.disputes.points.map((point: string, index: number) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="mt-1 rounded-full bg-chart-1/10 p-1">
                    <div className="h-2 w-2 rounded-full bg-chart-1" />
                  </div>
                  <span className="text-muted-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center" data-testid="title-pricing">
              {t.pricing.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1 */}
              <Card className="p-8 text-center hover-elevate">
                <DollarSign className="h-12 w-12 text-chart-1 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2" data-testid="title-pricing-card1">{t.pricing.card1Title}</h3>
                <div className="text-3xl font-bold text-chart-1 mb-4">{t.pricing.card1Desc}</div>
                <p className="text-sm text-muted-foreground">{t.pricing.card1Sub}</p>
              </Card>

              {/* Card 2 */}
              <Card className="p-8 text-center hover-elevate">
                <ShieldCheck className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2" data-testid="title-pricing-card2">{t.pricing.card2Title}</h3>
                <div className="text-3xl font-bold text-primary mb-4">{t.pricing.card2Desc}</div>
                <p className="text-sm text-muted-foreground">{t.pricing.card2Sub}</p>
              </Card>

              {/* Card 3 */}
              <Card className="p-8 text-center hover-elevate">
                <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2" data-testid="title-pricing-card3">{t.pricing.card3Title}</h3>
                <div className="text-3xl font-bold text-primary mb-4">{t.pricing.card3Desc}</div>
                <p className="text-sm text-muted-foreground">{t.pricing.card3Sub}</p>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center gap-3 mb-12">
              <HelpCircle className="h-8 w-8 text-primary" />
              <h2 className="text-3xl md:text-4xl font-bold" data-testid="title-faq">
                {t.whyFaq.title}
              </h2>
            </div>
            <Accordion type="single" collapsible className="w-full space-y-4">
              <AccordionItem value="q1" data-testid="faq-item-1">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q1}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a1}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q2" data-testid="faq-item-2">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q2}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a2}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q3" data-testid="faq-item-3">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q3}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a3}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q4" data-testid="faq-item-4">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q4}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a4}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q5" data-testid="faq-item-5">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q5}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a5}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q6" data-testid="faq-item-6">
                <AccordionTrigger className="text-left font-semibold">{t.whyFaq.q6}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{t.whyFaq.a6}</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
