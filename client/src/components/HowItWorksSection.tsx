import { useLanguage } from '@/contexts/LanguageContext';
import { FileText, Users, Lock, Truck, CheckCircle } from 'lucide-react';

export default function HowItWorksSection() {
  const { t } = useLanguage();

  const steps = [
    {
      icon: FileText,
      title: t.howItWorks.step1,
      description: t.howItWorks.step1Desc,
    },
    {
      icon: Users,
      title: t.howItWorks.step2,
      description: t.howItWorks.step2Desc,
    },
    {
      icon: Lock,
      title: t.howItWorks.step3,
      description: t.howItWorks.step3Desc,
    },
    {
      icon: Truck,
      title: t.howItWorks.step4,
      description: t.howItWorks.step4Desc,
    },
    {
      icon: CheckCircle,
      title: t.howItWorks.step5,
      description: t.howItWorks.step5Desc,
    },
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.howItWorks.title}</h2>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-border -translate-y-1/2" style={{ top: '80px' }} />

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative" data-testid={`step-${index + 1}`}>
                <div className="bg-background border-2 rounded-lg p-6 text-center hover-elevate active-elevate-2 relative z-10">
                  <div className="bg-primary text-primary-foreground w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                    {index + 1}
                  </div>
                  <step.icon className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2 text-sm">{step.title}</h3>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
