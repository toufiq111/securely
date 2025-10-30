import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, BadgeCheck, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import solutionImage from '@assets/generated_images/Secure_payment_flow_illustration_1ac7d1a5.png';

export default function SolutionSection() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Shield,
      title: t.solution.feature1Title,
      description: t.solution.feature1Desc,
    },
    {
      icon: BadgeCheck,
      title: t.solution.feature2Title,
      description: t.solution.feature2Desc,
    },
    {
      icon: BarChart3,
      title: t.solution.feature3Title,
      description: t.solution.feature3Desc,
    },
  ];

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.solution.title}</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t.solution.subtitle}
          </p>
        </div>

        <div className="mb-16">
          <img
            src={solutionImage}
            alt="Solution illustration"
            className="w-full max-w-3xl mx-auto rounded-lg shadow-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="p-6 text-center hover-elevate active-elevate-2"
              data-testid={`feature-${index}`}
            >
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
