import { useLanguage } from '@/contexts/LanguageContext';
import { AlertCircle, Clock, Shield, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function ProblemSection() {
  const { t } = useLanguage();

  const painPoints = [
    { icon: Clock, label: t.problem.pain1 },
    { icon: AlertCircle, label: t.problem.pain2 },
    { icon: Users, label: t.problem.pain3 },
    { icon: Shield, label: t.problem.pain4 },
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">{t.problem.title}</h2>
            <div className="flex items-baseline space-x-4 mb-4">
              <span className="text-8xl font-bold text-primary">{t.problem.stat}</span>
              <p className="text-xl text-muted-foreground max-w-xs">
                {t.problem.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {painPoints.map((point, index) => (
              <Card
                key={index}
                className="p-6 text-center hover-elevate active-elevate-2"
                data-testid={`pain-point-${index}`}
              >
                <point.icon className="h-8 w-8 text-destructive mx-auto mb-3" />
                <p className="font-semibold text-sm">{point.label}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
