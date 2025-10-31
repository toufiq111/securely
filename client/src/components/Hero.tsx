import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Lock, Handshake } from 'lucide-react';
import { useState, useEffect } from 'react';

import heroImage1 from '@assets/stock_images/bangladeshi_business_b5f55d09.jpg';
import heroImage2 from '@assets/stock_images/shipping_port_contai_64645a29.jpg';
import heroImage3 from '@assets/stock_images/construction_site_cr_36f517dd.jpg';
import securelyLogo from '@assets/c2dc975c-b901-4e77-8446-51520058c6c9_1761913011556.png';

const heroImages = [heroImage1, heroImage2, heroImage3];

export default function Hero() {
  const { t } = useLanguage();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden">
      {/* Cycling Background Images */}
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity ${
            index === currentImageIndex ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            backgroundImage: `linear-gradient(rgba(0, 50, 103, 0.88) 0%, rgba(0, 50, 103, 0.65) 40%, rgba(0, 149, 150, 0.4) 100%), url(${image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transitionDuration: '2000ms',
          }}
        />
      ))}

      {/* Fintech Digital Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Shield Icon - Top Right */}
        <div className="absolute top-[15%] right-[10%] opacity-10">
          <Shield className="w-32 h-32 text-white" strokeWidth={1.5} />
        </div>
        
        {/* Lock Icon - Bottom Left */}
        <div className="absolute bottom-[20%] left-[8%] opacity-10">
          <Lock className="w-28 h-28 text-white" strokeWidth={1.5} />
        </div>
        
        {/* Handshake Icon - Top Left */}
        <div className="absolute top-[25%] left-[12%] opacity-8">
          <Handshake className="w-24 h-24 text-accent" strokeWidth={1.5} />
        </div>

        {/* Taka Symbol - Bottom Right */}
        <div className="absolute bottom-[15%] right-[15%] opacity-10">
          <div className="text-white text-8xl font-bold font-[Poppins]">৳</div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* Logo with White Circular Background */}
        <div className="flex justify-center mb-8">
          <div 
            className="bg-white rounded-full p-6 sm:p-8 backdrop-blur-sm shadow-2xl border-4 border-white/20"
            data-testid="hero-logo-container"
          >
            <img 
              src={securelyLogo} 
              alt="Securely Logo" 
              className="w-[180px] sm:w-[220px] md:w-[280px] h-auto"
              data-testid="hero-logo"
            />
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 font-[Poppins] drop-shadow-lg">
          {t.hero.headline}
        </h1>

        {/* Subheadline */}
        <h2 className="text-lg sm:text-xl md:text-2xl text-white/95 mb-10 max-w-4xl mx-auto font-[Poppins] leading-relaxed drop-shadow-md">
          {t.hero.subheadline}
        </h2>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link href="/signup?role=buyer">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-white px-10 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all" 
              data-testid="button-post-requirement"
            >
              {t.hero.postRequirement}
            </Button>
          </Link>
          <Link href="/signup?role=seller">
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-accent/80 bg-accent/10 text-white hover:bg-accent/20 backdrop-blur-md px-10 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all"
              data-testid="button-become-seller"
            >
              {t.hero.becomeSeller}
            </Button>
          </Link>
        </div>

        {/* Trust Indicator */}
        <div className="border-t border-white/20 pt-6 max-w-2xl mx-auto">
          <p className="text-sm md:text-base text-white/90 font-medium drop-shadow-md flex items-center justify-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            <span>{t.hero.trustLine}</span>
          </p>
        </div>
      </div>

      {/* Subtle gradient overlay at bottom for transition */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/30 to-transparent pointer-events-none" />
    </section>
  );
}
