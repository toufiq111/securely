import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Lock, Handshake } from 'lucide-react';
import { useState, useEffect } from 'react';

import portImage from '@assets/stock_images/shipping_port_contai_3d5c926f.jpg';
import constructionImage from '@assets/stock_images/construction_site_cr_6f81f0d2.jpg';
import garmentImage from '@assets/stock_images/textile_factory_garm_4b61d751.jpg';
import businessImage from '@assets/stock_images/business_professiona_809a9e64.jpg';
import logisticsImage from '@assets/stock_images/highway_trucks_logis_a5676db5.jpg';
import securelyLogo from '@assets/c2dc975c-b901-4e77-8446-51520058c6c9_1761913011556.png';

const heroImages = [portImage, constructionImage, garmentImage, businessImage, logisticsImage];

export default function Hero() {
  const { t } = useLanguage();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  useEffect(() => {
    // Cycling animation (only on desktop)
    if (isMobile) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 7000);

    return () => {
      clearInterval(interval);
    };
  }, [isMobile]);

  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden">
      {/* Cycling Background Images with Blur Transition */}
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
            filter: index === currentImageIndex ? 'blur(0px)' : 'blur(2px)',
            transitionProperty: 'opacity, filter',
          }}
        />
      ))}

      {/* Moving Teal Gradient Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 149, 150, 0.3) 0%, transparent 50%, rgba(0, 50, 103, 0.3) 100%)',
          animation: 'gradientShift 15s ease-in-out infinite',
        }}
      />

      {/* Animated Fintech Digital Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Shield Icon - Floating Animation */}
        <div 
          className="absolute opacity-[0.08]"
          style={{
            top: '15%',
            right: '10%',
            animation: 'float 8s ease-in-out infinite',
          }}
        >
          <Shield className="w-32 h-32 text-white" strokeWidth={1.5} />
        </div>
        
        {/* Lock Icon - Floating Animation (delayed) */}
        <div 
          className="absolute opacity-[0.10]"
          style={{
            bottom: '20%',
            left: '8%',
            animation: 'float 10s ease-in-out infinite 2s',
          }}
        >
          <Lock className="w-28 h-28 text-white" strokeWidth={1.5} />
        </div>
        
        {/* Handshake Icon - Floating Animation (delayed) */}
        <div 
          className="absolute opacity-[0.08]"
          style={{
            top: '25%',
            left: '12%',
            animation: 'float 9s ease-in-out infinite 4s',
          }}
        >
          <Handshake className="w-24 h-24 text-accent" strokeWidth={1.5} />
        </div>

        {/* Taka Symbol - Floating Animation */}
        <div 
          className="absolute opacity-[0.12]"
          style={{
            bottom: '15%',
            right: '15%',
            animation: 'float 11s ease-in-out infinite 1s',
          }}
        >
          <div className="text-white text-8xl font-bold font-[Poppins]">৳</div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* Logo with Premium Glow Effect */}
        <div className="flex justify-center mb-8">
          <div 
            className="bg-white/90 rounded-full p-5 sm:p-7 backdrop-blur-md"
            style={{
              boxShadow: '0 0 60px rgba(0, 149, 150, 0.4), 0 0 100px rgba(0, 149, 150, 0.2), 0 10px 30px rgba(0, 0, 0, 0.3)',
            }}
            data-testid="hero-logo-container"
          >
            <img 
              src={securelyLogo} 
              alt="Securely Logo" 
              className="w-[160px] sm:w-[200px] md:w-[240px] h-auto"
              data-testid="hero-logo"
            />
          </div>
        </div>

        {/* Headline - English large, Bangla smaller below */}
        <div className="mb-6">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-2 font-[Poppins] drop-shadow-lg" data-testid="hero-headline">
            {t.hero.headline}
          </h1>
          <p className="text-xl sm:text-2xl md:text-3xl text-white/80 font-[Poppins] drop-shadow-md" data-testid="hero-headline-bangla">
            {t.hero.headlineBangla}
          </p>
        </div>

        {/* Subheadline */}
        <h2 className="text-lg sm:text-xl md:text-2xl text-white/95 mb-10 max-w-4xl mx-auto font-[Poppins] leading-relaxed drop-shadow-md" data-testid="hero-subheadline">
          {t.hero.subheadline}
        </h2>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <Link href="/signup">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-white px-10 py-6 text-lg font-semibold shadow-xl transition-all hover:scale-105 hover:shadow-2xl" 
              data-testid="button-primary-cta"
            >
              {t.hero.primaryCTA}
            </Button>
          </Link>
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              const element = document.getElementById('how-it-works');
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="border-2 border-white/80 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md px-10 py-6 text-lg font-semibold shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
            data-testid="button-secondary-cta"
          >
            {t.hero.secondaryCTA}
          </Button>
        </div>

        {/* Micro text below buttons */}
        <div className="mb-8">
          <p className="text-sm md:text-base text-white/90 font-medium drop-shadow-md" data-testid="hero-micro-text">
            {t.hero.trustLine}
          </p>
        </div>
      </div>

      {/* Subtle gradient overlay at bottom for transition */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/30 to-transparent pointer-events-none" />

      {/* CSS Animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: translateY(-20px) translateX(10px);
          }
          50% {
            transform: translateY(-10px) translateX(-10px);
          }
          75% {
            transform: translateY(-25px) translateX(5px);
          }
        }

        @keyframes gradientShift {
          0%, 100% {
            transform: translateX(0%) translateY(0%);
          }
          50% {
            transform: translateX(10%) translateY(10%);
          }
        }
      `}</style>
    </section>
  );
}
