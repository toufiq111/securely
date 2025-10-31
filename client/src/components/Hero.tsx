import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, TrendingUp, CheckCircle } from 'lucide-react';
import heroImage from '@assets/generated_images/Business_handshake_hero_image_342d68f5.png';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-[80vh] flex items-center">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 50, 103, 0.85), rgba(0, 149, 150, 0.75)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="mb-8">
          <img src="/logo.png" alt="Securely" className="h-32 w-auto mx-auto mb-4 drop-shadow-2xl" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 font-[Poppins]">
          {t.hero.headline}
        </h1>
        <p className="text-2xl md:text-3xl text-white mb-8 max-w-3xl mx-auto font-[Poppins] font-semibold">
          Where Every Payment Feels Safe
        </p>
        <p className="text-lg md:text-xl text-white/90 mb-8 max-w-3xl mx-auto">
          {t.hero.subheadline}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link href="/signup?role=buyer">
            <a>
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8" data-testid="button-post-requirement">
                {t.hero.postRequirement}
              </Button>
            </a>
          </Link>
          <Link href="/signup?role=seller">
            <a>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8"
                data-testid="button-become-seller"
              >
                {t.hero.becomeSeller}
              </Button>
            </a>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { icon: Shield, text: t.hero.trustStats.businesses },
            { icon: TrendingUp, text: t.hero.trustStats.secured },
            { icon: CheckCircle, text: t.hero.trustStats.deals },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20"
              data-testid={`stat-${index}`}
            >
              <stat.icon className="h-6 w-6 text-white mx-auto mb-2" />
              <p className="text-white font-semibold">{stat.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
