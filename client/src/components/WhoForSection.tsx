import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import { Card } from '@/components/ui/card';
import { Building2, Ship, Briefcase } from 'lucide-react';

export default function WhoForSection() {
  const { language } = useLanguage();
  const t = translations[language].whoFor;

  const cards = [
    {
      title: t.card1Title,
      description: t.card1Desc,
      icon: Building2,
    },
    {
      title: t.card2Title,
      description: t.card2Desc,
      icon: Ship,
    },
    {
      title: t.card3Title,
      description: t.card3Desc,
      icon: Briefcase,
    },
  ];

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12" data-testid="title-who-for">
          {t.title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Card key={index} className="p-8 hover-elevate" data-testid={`card-who-for-${index + 1}`}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="rounded-full bg-primary/10 p-4">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">{card.title}</h3>
                  <p className="text-muted-foreground">{card.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
