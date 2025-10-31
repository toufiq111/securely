import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import type { Category } from '@shared/schema';
import { Building2, Store, Megaphone, Shirt, Truck, Ship } from 'lucide-react';

const iconMap: Record<string, any> = {
  Building2,
  Store,
  Megaphone,
  Shirt,
  Truck,
  Ship,
};

export default function Industries() {
  const { language } = useLanguage();

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <section className="py-16 bg-gradient-to-r from-primary/10 to-chart-1/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Industries We Serve
            </h1>
            <p className="text-lg text-muted-foreground">
              Connecting verified buyers and sellers across Bangladesh's key industries
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="p-8 animate-pulse">
                    <div className="h-16 w-16 bg-muted rounded-full mx-auto mb-4" />
                    <div className="h-6 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded" />
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {categories?.map((category) => {
                  const Icon = iconMap[category.icon] || Building2;
                  return (
                    <Card
                      key={category.id}
                      className="p-8 text-center hover-elevate active-elevate-2 cursor-pointer"
                      data-testid={`category-${category.id}`}
                    >
                      <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold mb-2">
                        {language === 'en' ? category.name : category.namebn}
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        Verified sellers and secure transactions
                      </p>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="mt-16 text-center">
              <Card className="p-8 bg-muted/30 max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">Revenue Model</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                  <div>
                    <h3 className="font-semibold mb-2">Transaction Commission</h3>
                    <p className="text-muted-foreground text-sm">
                      0.8% - 2% on successful deals. First 3 transactions free for both buyers and sellers.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Verified Seller Badge</h3>
                    <p className="text-muted-foreground text-sm">
                      ৳999/month premium verification with enhanced visibility and trust badge.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
