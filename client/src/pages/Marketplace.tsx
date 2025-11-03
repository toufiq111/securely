import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { Search, Package2, Building2, Shirt, Truck, Globe, Megaphone, CheckCircle2, MapPin, Calendar, CreditCard, Sparkles, Clock, MessageSquare, Gift, ShieldCheck } from 'lucide-react';
import type { Rfq, Supplier, Category, Quotation } from '@shared/schema';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import { useAuth } from '@/contexts/AuthContext';
import { QuotationDialog } from '@/components/QuotationDialog';
import { SampleRequestModals } from '@/components/SampleRequestModals';

const categoryIcons: Record<string, React.ComponentType<any>> = {
  'Construction': Building2,
  'Trading': Package2,
  'Garments': Shirt,
  'Transport': Truck,
  'Export-Import': Globe,
  'Media': Megaphone,
};

export default function Marketplace() {
  const { language } = useLanguage();
  const t = translations[language];
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [supplierSearch, setSupplierSearch] = useState('');
  const [quotationDialogOpen, setQuotationDialogOpen] = useState(false);
  const [selectedRfq, setSelectedRfq] = useState<Rfq | null>(null);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [sampleType, setSampleType] = useState<'free' | 'paid' | null>(null);
  const [sampleRfqId, setSampleRfqId] = useState<string>('');

  const { data: rfqs = [], isLoading } = useQuery<Rfq[]>({
    queryKey: ['/api/rfqs/marketplace'],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: suppliers = [] } = useQuery<Supplier[]>({
    queryKey: ['/api/suppliers'],
  });

  const { data: allQuotations = [] } = useQuery<Quotation[]>({
    queryKey: ['/api/quotations'],
  });

  // Create a map of categoryId to category name
  const categoryMap = categories.reduce((acc, cat) => {
    acc[cat.id] = cat.name;
    return acc;
  }, {} as Record<string, string>);

  const filteredRfqs = rfqs.filter((rfq) => {
    const category = categories.find(c => c.id === rfq.categoryId);
    const rfqCategoryName = category ? (language === 'bn' ? category.namebn : category.name) : '';
    const matchesCategory = selectedCategory === '' || rfqCategoryName === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      rfq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfq.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && rfq.status === 'open';
  });

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch = supplierSearch === '' ||
      supplier.companyName.toLowerCase().includes(supplierSearch.toLowerCase()) ||
      supplier.products.toLowerCase().includes(supplierSearch.toLowerCase());
    return matchesSearch;
  });

  const allCategories = ['', ...categories.map(c => language === 'bn' ? c.namebn : c.name)];
  const categoryLabels = [t.allCategories, ...categories.map(c => language === 'bn' ? c.namebn : c.name)];

  const getRfqQuotationCount = (rfqId: string) => {
    return allQuotations.filter(q => q.rfqId === rfqId).length;
  };

  const hasUserSubmittedQuotation = (rfqId: string) => {
    if (!user) return false;
    return allQuotations.some(q => q.rfqId === rfqId && q.sellerId === user.id);
  };

  const handleSubmitBid = (rfq: Rfq) => {
    if (!user || user.role !== 'seller') {
      window.location.href = '/signup?role=seller';
      return;
    }
    setSelectedRfq(rfq);
    setQuotationDialogOpen(true);
  };

  const handleRequestSample = (rfqId: string, type: 'free' | 'paid') => {
    if (!user || user.role !== 'buyer') {
      window.location.href = '/signup?role=buyer';
      return;
    }
    setSampleRfqId(rfqId);
    setSampleType(type);
    setSampleModalOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-background">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-chart-1/10">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-center">
              {t.marketplaceTitle}
            </h1>
            <p className="text-lg text-muted-foreground text-center max-w-3xl mx-auto mb-8">
              {t.marketplaceSubtitle}
            </p>

            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder={t.searchRfqPlaceholder}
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
            <Tabs defaultValue="rfqs" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
                <TabsTrigger value="rfqs" data-testid="tab-rfqs">{t.browseRfqs}</TabsTrigger>
                <TabsTrigger value="suppliers" data-testid="tab-suppliers">{t.verifiedSuppliers}</TabsTrigger>
              </TabsList>

              <TabsContent value="rfqs">
                <div className="flex flex-wrap gap-2 mb-8 justify-center">
              {allCategories.map((category, index) => {
                const label = categoryLabels[index];
                const Icon = categoryIcons[label] || Package2;
                return (
                  <Button
                    key={index}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className="gap-2"
                    data-testid={`button-category-${label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {category !== '' && <Icon className="h-4 w-4" />}
                    {label}
                  </Button>
                );
              })}
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">{t.loadingRfqs}</p>
              </div>
            ) : filteredRfqs.length === 0 ? (
              <Card className="p-12 text-center">
                <Package2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">{t.noRfqsFound}</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? t.tryAdjustingSearch : t.noOpenRfqs}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredRfqs.map((rfq) => {
                  const now = new Date();
                  const createdAt = new Date(rfq.createdAt);
                  const deadline = new Date(rfq.quotationDeadline);
                  const daysOld = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
                  const daysToDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                  const isNew = daysOld <= 2;
                  const isClosingSoon = daysToDeadline > 0 && daysToDeadline <= 3;
                  const quotationCount = getRfqQuotationCount(rfq.id);
                  const alreadySubmitted = hasUserSubmittedQuotation(rfq.id);
                  
                  return (
                  <Card
                    key={rfq.id}
                    className="border-2 border-chart-1/30 hover-elevate active-elevate-2 transition-shadow"
                    data-testid={`card-rfq-${rfq.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-xl">{rfq.title}</CardTitle>
                        <div className="flex flex-col gap-1 items-end">
                          <Badge className="bg-chart-1 text-white shrink-0" data-testid="badge-category">
                            {(() => {
                              const category = categories.find(c => c.id === rfq.categoryId);
                              return category ? (language === 'bn' ? category.namebn : category.name) : t.generalCategory;
                            })()}
                          </Badge>
                          {isNew && (
                            <Badge variant="default" className="flex items-center gap-1" data-testid="badge-new">
                              <Sparkles className="h-3 w-3" />
                              {t.newLabel}
                            </Badge>
                          )}
                          {isClosingSoon && (
                            <Badge variant="destructive" className="flex items-center gap-1" data-testid="badge-closing-soon">
                              <Clock className="h-3 w-3" />
                              {t.closingSoon}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                        <span>{t.budget}: {rfq.budget}</span>
                        <span>•</span>
                        <span>{t.qty}: {rfq.quantity}</span>
                        {quotationCount > 0 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {quotationCount}
                            </span>
                          </>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-2">{rfq.description}</p>
                      <div className="space-y-2 mb-4">
                        {rfq.deliveryLocation && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{rfq.deliveryLocation}</span>
                          </div>
                        )}
                        {rfq.paymentTerms && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CreditCard className="h-4 w-4" />
                            <span>{t.paymentLabel}: {rfq.paymentTerms}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>{t.deadline}: {deadline.toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {user?.role === 'seller' && (
                          <Button 
                            size="sm" 
                            className="w-full" 
                            data-testid="button-submit-bid"
                            onClick={() => handleSubmitBid(rfq)}
                            disabled={alreadySubmitted}
                            variant={alreadySubmitted ? "outline" : "default"}
                          >
                            {alreadySubmitted ? (
                              <span className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4" />
                                {t.alreadySubmitted}
                              </span>
                            ) : (
                              t.submitBid
                            )}
                          </Button>
                        )}
                        {user?.role === 'buyer' && (
                          <div className="grid grid-cols-2 gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex items-center gap-1"
                              data-testid="button-request-free-sample"
                              onClick={() => handleRequestSample(rfq.id, 'free')}
                            >
                              <Gift className="h-4 w-4" />
                              Free Sample
                            </Button>
                            <Button 
                              size="sm" 
                              variant="default"
                              className="flex items-center gap-1"
                              data-testid="button-request-paid-sample"
                              onClick={() => handleRequestSample(rfq.id, 'paid')}
                            >
                              <ShieldCheck className="h-4 w-4" />
                              Paid Sample
                            </Button>
                          </div>
                        )}
                        {!user && (
                          <Button 
                            size="sm" 
                            className="w-full" 
                            data-testid="button-submit-bid"
                            onClick={() => handleSubmitBid(rfq)}
                          >
                            {t.submitBid}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  );
                })}
              </div>
            )}
              </TabsContent>

              <TabsContent value="suppliers">
                <div className="mb-6">
                  <div className="relative max-w-xl mx-auto">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={t.searchSuppliersPlaceholder}
                      value={supplierSearch}
                      onChange={(e) => setSupplierSearch(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-suppliers-marketplace"
                    />
                  </div>
                </div>
                {filteredSuppliers.length === 0 ? (
                  <Card className="p-12 text-center">
                    <Package2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">{t.noSuppliersFoundInMarketplace}</h3>
                    <p className="text-muted-foreground">{t.tryAdjustingSearch}</p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSuppliers.map((supplier) => {
                      const category = categories.find((c) => c.id === supplier.categoryId);
                      return (
                        <Card key={supplier.id} className="hover-elevate" data-testid={`card-supplier-${supplier.id}`}>
                          <CardHeader>
                            <div className="flex items-start justify-between mb-2">
                              <CardTitle className="text-lg">{supplier.companyName}</CardTitle>
                              {supplier.isVerified && (
                                <Badge variant="default" className="flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {t.verified}
                                </Badge>
                              )}
                            </div>
                            {category && (
                              <Badge variant="secondary">
                                {language === "bn" ? category.namebn : category.name}
                              </Badge>
                            )}
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4 flex-shrink-0" />
                              <span>{supplier.location}</span>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">{t.products}</p>
                              <p className="text-sm">{supplier.products}</p>
                            </div>
                            <Button className="w-full" variant="outline" data-testid={`button-contact-supplier-${supplier.id}`}>
                              {t.contactSupplier}
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </main>
      <Footer />
      {selectedRfq && (
        <QuotationDialog
          rfq={selectedRfq}
          open={quotationDialogOpen}
          onOpenChange={setQuotationDialogOpen}
        />
      )}
      <SampleRequestModals
        rfqId={sampleRfqId}
        open={sampleModalOpen}
        onClose={() => {
          setSampleModalOpen(false);
          setSampleType(null);
        }}
        type={sampleType}
      />
    </div>
  );
}
