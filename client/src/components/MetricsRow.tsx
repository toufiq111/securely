import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, TrendingUp, CheckCircle } from 'lucide-react';

export default function MetricsRow() {
  const { t } = useLanguage();

  const metrics = [
    { 
      icon: Shield, 
      text: t.hero.trustStats.businesses,
      testId: 'metric-businesses'
    },
    { 
      icon: TrendingUp, 
      text: t.hero.trustStats.secured,
      testId: 'metric-secured'
    },
    { 
      icon: CheckCircle, 
      text: t.hero.trustStats.deals,
      testId: 'metric-deals'
    },
  ];

  return (
    <section className="py-12 bg-background">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {metrics.map((metric, index) => (
            <div
              key={index}
              className="bg-[#009596] rounded-lg p-8 text-center shadow-lg hover-elevate transition-all"
              data-testid={metric.testId}
            >
              <metric.icon className="h-12 w-12 text-white mx-auto mb-4" />
              <p className="text-white text-xl md:text-2xl font-bold font-[Poppins]">
                {metric.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
