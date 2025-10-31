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
          backgroundImage: `linear-gradient(rgba(0, 50, 103, 0.75), rgba(0, 149, 150, 0.65)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 font-[Poppins]">
          Where Every Payment Feels Safe
        </h1>
        <h2 className="text-xl md:text-2xl text-white/95 mb-8 max-w-4xl mx-auto font-[Poppins] leading-relaxed">
          Bangladesh's B2B payment assurance platform for construction, trading, media, garments, logistics, and export/import
        </h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Link href="/signup?role=buyer">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8" data-testid="button-post-requirement">
              Post Requirement
            </Button>
          </Link>
          <Link href="/signup?role=seller">
            <Button
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8"
              data-testid="button-become-seller"
            >
              Become a Verified Seller
            </Button>
          </Link>
        </div>

        <p className="text-sm text-white/80 mb-12 font-medium">
          Trusted by suppliers in Dhaka, Chattogram & Narayanganj
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { icon: Shield, text: '500+ Verified Businesses' },
            { icon: TrendingUp, text: '৳25Cr+ Secured' },
            { icon: CheckCircle, text: '1,200+ Deals Completed' },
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
