import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, DollarSign, TrendingUp, Users, Shield, Globe, Building2 } from 'lucide-react';

export default function WhySecurely() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Why Securely</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Revolutionizing B2B payments in Bangladesh through trust, transparency, and technology
            </p>
          </div>

          {/* Problem Section */}
          <Card className="p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <h2 className="text-3xl font-bold">The Problem</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg text-destructive">Delayed Payments</h3>
                <p className="text-muted-foreground">
                  B2B payments in Bangladesh are delayed by 1-12 months on average, crippling cash flow for suppliers and small businesses.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-lg text-destructive">Disputes & Fraud</h3>
                <p className="text-muted-foreground">
                  Lack of formal contracts and verification leads to frequent disputes, payment defaults, and fraud in supplier relationships.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-lg text-destructive">Cash Culture</h3>
                <p className="text-muted-foreground">
                  Over 70% of B2B transactions still rely on cash or informal agreements, limiting business growth and financial inclusion.
                </p>
              </div>
            </div>
          </Card>

          {/* Solution Section */}
          <Card className="p-8 mb-8 border-2 border-chart-1/30">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="h-8 w-8 text-chart-1" />
              <h2 className="text-3xl font-bold">Our Solution</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-6 w-6 text-chart-1 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Digital Contracts + Verified RFQs</h3>
                    <p className="text-muted-foreground">
                      Every transaction begins with a formal RFQ and verified quotations, creating a digital paper trail that protects both parties.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <DollarSign className="h-6 w-6 text-chart-1 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Escrow Simulation</h3>
                    <p className="text-muted-foreground">
                      Our platform simulates escrow-like workflows, ensuring payment assurance once deals are awarded to sellers.
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Users className="h-6 w-6 text-chart-1 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">AI-Powered KYC Verification</h3>
                    <p className="text-muted-foreground">
                      Our AI system uses OCR and pattern recognition to verify every seller's KYC documents (Trade License, TIN/BIN, NID). The platform detects fake IDs, mismatched data, and automates risk scoring to ensure every seller is genuine. Verified badges create a premium marketplace for reliable suppliers.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="h-6 w-6 text-chart-1 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Dispute Resolution Workflow</h3>
                    <p className="text-muted-foreground">
                      Built-in arbitration and dispute handling mechanisms ensure fair outcomes when conflicts arise.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Business Model */}
          <Card className="p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <DollarSign className="h-8 w-8 text-primary" />
              <h2 className="text-3xl font-bold">Business Model</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-muted/50 rounded-lg">
                <div className="text-4xl font-bold text-chart-1 mb-2">0.8% - 2%</div>
                <h3 className="font-semibold mb-2">Transaction Commission</h3>
                <p className="text-sm text-muted-foreground">
                  We charge a small percentage on each secured transaction, scaled by deal size and risk level.
                </p>
              </div>
              <div className="text-center p-6 bg-muted/50 rounded-lg">
                <div className="text-4xl font-bold text-chart-1 mb-2">৳5K - ৳50K</div>
                <h3 className="font-semibold mb-2">Seller Verification Subscription</h3>
                <p className="text-sm text-muted-foreground">
                  Monthly/annual fees for verified seller badges and enhanced marketplace visibility.
                </p>
              </div>
              <div className="text-center p-6 bg-muted/50 rounded-lg">
                <div className="text-4xl font-bold text-chart-1 mb-2">Arbitration</div>
                <h3 className="font-semibold mb-2">Dispute Resolution Fees</h3>
                <p className="text-sm text-muted-foreground">
                  Professional arbitration services for complex disputes, ensuring fair outcomes.
                </p>
              </div>
            </div>
          </Card>

          {/* Traction */}
          <Card className="p-8 mb-8 bg-chart-1/5">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="h-8 w-8 text-chart-1" />
              <h2 className="text-3xl font-bold">Traction</h2>
            </div>
            <div className="space-y-4">
              <p className="text-lg">
                <strong className="text-chart-1">Platform Ready for Pilot:</strong> Fully functional MVP with comprehensive RFQ marketplace, verified seller system, and award workflows.
              </p>
              <p className="text-lg">
                <strong className="text-chart-1">Target Industries:</strong> Construction, garments & textiles, media & advertising, trading & distribution, transport & logistics, and export/import sectors.
              </p>
              <p className="text-lg">
                <strong className="text-chart-1">Early Pipeline:</strong> In discussions with 50+ construction suppliers in Dhaka, 20+ garment exporters in Narayanganj, and media production houses in Chattogram.
              </p>
            </div>
          </Card>

          {/* Future Vision */}
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="h-8 w-8 text-primary" />
              <h2 className="text-3xl font-bold">Future Vision</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-1" />
                  International Trade Assurance
                </h3>
                <p className="text-muted-foreground pl-7">
                  Expand to cross-border B2B transactions with LC integration, helping Bangladeshi exporters and importers trade safely with global partners.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-1" />
                  Bank & MFS Partnerships
                </h3>
                <p className="text-muted-foreground pl-7">
                  Integration with major banks and mobile financial services (bKash, Nagad, Rocket) for seamless payment flows and working capital financing.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-1" />
                  Supply Chain Financing
                </h3>
                <p className="text-muted-foreground pl-7">
                  Partner with financial institutions to offer invoice financing and supply chain credit to verified sellers based on transaction history.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-1" />
                  AI-Powered Matching
                </h3>
                <p className="text-muted-foreground pl-7">
                  Machine learning algorithms to match RFQs with the most suitable verified suppliers based on pricing, delivery history, and quality ratings.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
