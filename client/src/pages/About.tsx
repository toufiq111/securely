import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Target, Eye, Award } from 'lucide-react';

export default function About() {
  const { t } = useLanguage();

  const values = [
    {
      icon: Award,
      title: t.about.value1,
      description: t.about.value1Desc,
    },
    {
      icon: Eye,
      title: t.about.value2,
      description: t.about.value2Desc,
    },
    {
      icon: Target,
      title: t.about.value3,
      description: t.about.value3Desc,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <section className="py-16 bg-gradient-to-r from-primary/10 to-chart-2/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">{t.about.title}</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Securely empowers Bangladeshi businesses with trust-first transactions. 
              We connect verified buyers and sellers with confidence, speed, and transparency.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4 text-primary">{t.about.mission}</h2>
                <p className="text-muted-foreground">{t.about.missionText}</p>
              </Card>
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4 text-primary">{t.about.vision}</h2>
                <p className="text-muted-foreground">{t.about.visionText}</p>
              </Card>
            </div>

            <div className="mb-16">
              <h2 className="text-3xl font-bold mb-8 text-center">{t.about.values}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {values.map((value, index) => (
                  <Card key={index} className="p-6 text-center hover-elevate active-elevate-2" data-testid={`value-${index}`}>
                    <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <value.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                    <p className="text-muted-foreground text-sm">{value.description}</p>
                  </Card>
                ))}
              </div>
            </div>

            <Card className="p-8 bg-muted/30">
              <h2 className="text-2xl font-bold mb-4">{t.about.story}</h2>
              <p className="text-muted-foreground mb-6">{t.about.storyText}</p>
              <Link href="/signup">
                <a>
                  <Button data-testid="button-join-cta">{t.about.joinCta}</Button>
                </a>
              </Link>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
