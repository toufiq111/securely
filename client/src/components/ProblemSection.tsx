import { useLanguage } from '@/contexts/LanguageContext';
import { Check } from 'lucide-react';

export default function ProblemSection() {
  const { t } = useLanguage();

  const painPoints = [
    t.problem.pain1,
    t.problem.pain2,
    t.problem.pain3,
    t.problem.pain4,
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center" data-testid="title-problem">
          {t.problem.title}
        </h2>
        <p className="text-lg text-muted-foreground mb-8 text-center" data-testid="text-problem-description">
          {t.problem.description}
        </p>
        
        <ul className="space-y-3 mb-8" data-testid="list-pain-points">
          {painPoints.map((point, index) => (
            <li key={index} className="flex items-start gap-3" data-testid={`pain-point-${index}`}>
              <div className="mt-1 rounded-full bg-destructive/10 p-1">
                <div className="h-2 w-2 rounded-full bg-destructive" />
              </div>
              <span className="text-muted-foreground">{point}</span>
            </li>
          ))}
        </ul>

        <p className="text-lg font-semibold text-center text-primary" data-testid="text-closing-line">
          {t.problem.closingLine}
        </p>
      </div>
    </section>
  );
}
