import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, CheckCircle2, Package } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/lib/translations";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { Category, Supplier } from "@shared/schema";

export default function SupplierDirectory() {
  const { language } = useLanguage();
  const t = translations[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: suppliers = [], isLoading: suppliersLoading } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch = supplier.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.products.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || supplier.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (categoriesLoading || suppliersLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="heading-supplier-directory">
              {t.supplierDirectory}
            </h1>
            <p className="text-muted-foreground" data-testid="text-supplier-directory-description">
              {t.supplierDirectoryDescription}
            </p>
          </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={t.searchSuppliers}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-suppliers"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-64" data-testid="select-category-filter">
            <SelectValue placeholder={t.filterByCategory} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.marketplace.allCategories}</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {language === "bn" ? cat.namebn : cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredSuppliers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground" data-testid="text-no-suppliers">
              {t.noSuppliersFound}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((supplier) => {
            const category = categories.find((c) => c.id === supplier.categoryId);
            return (
              <Card key={supplier.id} className="hover-elevate" data-testid={`card-supplier-${supplier.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg" data-testid={`text-company-name-${supplier.id}`}>
                      {supplier.companyName}
                    </CardTitle>
                    {supplier.isVerified && (
                      <Badge variant="default" className="flex items-center gap-1" data-testid={`badge-verified-${supplier.id}`}>
                        <CheckCircle2 className="h-3 w-3" />
                        {t.verified}
                      </Badge>
                    )}
                  </div>
                  {category && (
                    <Badge variant="secondary" data-testid={`badge-category-${supplier.id}`}>
                      {language === "bn" ? category.namebn : category.name}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span data-testid={`text-location-${supplier.id}`}>{supplier.location}</span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t.products}</p>
                    <p className="text-sm" data-testid={`text-products-${supplier.id}`}>
                      {supplier.products}
                    </p>
                  </div>
                  <Button className="w-full" variant="outline" data-testid={`button-contact-${supplier.id}`}>
                    {t.contactSupplier}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
