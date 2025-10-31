import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';
import { Search, Package2, Building2, Shirt, Truck, Globe, Megaphone } from 'lucide-react';
import type { Rfq } from '@shared/schema';

const categoryIcons: Record<string, React.ComponentType<any>> = {
  'Construction': Building2,
  'Trading': Package2,
  'Garments': Shirt,
  'Transport': Truck,
  'Export-Import': Globe,
  'Media': Megaphone,
};

export default function Marketplace() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: rfqs = [], isLoading } = useQuery<Rfq[]>({
    queryKey: ['/api/rfqs/marketplace'],
  });

  const { data: categories = [] } = useQuery<{ id: string; name: string }[]>({
    queryKey: ['/api/categories'],
  });

  // Create a map of categoryId to category name
  const categoryMap = categories.reduce((acc, cat) => {
    acc[cat.id] = cat.name;
    return acc;
  }, {} as Record<string, string>);

  const filteredRfqs = rfqs.filter((rfq) => {
    const rfqCategory = categoryMap[rfq.categoryId] || '';
    const matchesCategory = selectedCategory === 'All' || rfqCategory === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      rfq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfq.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && rfq.status === 'open';
  });

  const allCategories = ['All', ...categories.map(c => c.name)];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-background">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-chart-1/10">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-center">
              RFQ Marketplace
            </h1>
            <p className="text-lg text-muted-foreground text-center max-w-3xl mx-auto mb-8">
              Browse open requests from verified buyers across Bangladesh
            </p>

            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search RFQs by title or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12"
                  data-testid="input-search-rfq"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-2 mb-8 justify-center">
              {allCategories.map((category) => {
                const Icon = categoryIcons[category] || Package2;
                return (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className="gap-2"
                    data-testid={`button-category-${category.toLowerCase()}`}
                  >
                    {category !== 'All' && <Icon className="h-4 w-4" />}
                    {category}
                  </Button>
                );
              })}
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading RFQs...</p>
              </div>
            ) : filteredRfqs.length === 0 ? (
              <Card className="p-12 text-center">
                <Package2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No RFQs Found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? 'Try adjusting your search query' : 'No open RFQs in this category'}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredRfqs.map((rfq) => (
                  <Card
                    key={rfq.id}
                    className="border-2 border-chart-1/30 hover-elevate active-elevate-2 transition-shadow"
                    data-testid={`card-rfq-${rfq.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-xl">{rfq.title}</CardTitle>
                        <Badge className="bg-chart-1 text-white shrink-0" data-testid="badge-category">
                          {categoryMap[rfq.categoryId] || 'General'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                        <span>Budget: {rfq.budget}</span>
                        <span>•</span>
                        <span>Qty: {rfq.quantity}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-2">{rfq.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Deadline:</span> {new Date(rfq.quotationDeadline).toLocaleDateString()}
                        </div>
                        <Link href="/signup?role=seller">
                          <a>
                            <Button size="sm" data-testid="button-submit-bid">
                              Submit Bid
                            </Button>
                          </a>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
