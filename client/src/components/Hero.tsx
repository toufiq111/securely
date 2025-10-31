import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import heroImage from '@assets/generated_images/Business_handshake_hero_image_342d68f5.png';
import securelyLogo from '@assets/c2dc975c-b901-4e77-8446-51520058c6c9_1761913011556.png';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-[80vh] flex items-center">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 50, 103, 0.85) 0%, rgba(0, 50, 103, 0.5) 50%, transparent 100%), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="flex justify-center mb-8">
          <div 
            className="bg-white/85 rounded-full p-8 backdrop-blur-sm shadow-lg"
            data-testid="hero-logo-container"
          >
            <img 
              src={securelyLogo} 
              alt="Securely Logo" 
              className="w-[200px] sm:w-[220px] md:w-[250px] h-auto"
              data-testid="hero-logo"
            />
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 font-[Poppins]">
          {t.hero.headline}
        </h1>
        <h2 className="text-xl md:text-2xl text-white/95 mb-8 max-w-4xl mx-auto font-[Poppins] leading-relaxed">
          {t.hero.subheadline}
        </h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Link href="/signup?role=buyer">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8" data-testid="button-post-requirement">
              {t.hero.postRequirement}
            </Button>
          </Link>
          <Link href="/signup?role=seller">
            <Button
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8"
              data-testid="button-become-seller"
            >
              {t.hero.becomeSeller}
            </Button>
          </Link>
        </div>

        <p className="text-sm text-white/80 font-medium">
          {t.hero.trustLine}
        </p>
      </div>
    </section>
  );
}
