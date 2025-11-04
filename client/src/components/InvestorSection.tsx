import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Shield, Lock, TrendingUp, CheckCircle, Building2, DollarSign, Handshake } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function InvestorSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const metricsRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const metricsInView = useInView(metricsRef, { once: true, margin: "-100px" });

  return (
    <section className="py-20 bg-gradient-to-b from-background via-accent/5 to-background" ref={sectionRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
            Why Businesses Trust Securely
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            AI-powered verification, escrow protection, and real-time trust scoring — eliminating risk in every transaction
          </p>
        </motion.div>

        {/* 3-Step Process Flow */}
        <div className="relative mb-20">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-chart-2 via-primary to-chart-2 -translate-y-1/2 hidden lg:block opacity-20" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {/* Step 1: AI Verification */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="p-8 hover-elevate active-elevate-2 h-full bg-gradient-to-br from-chart-2/5 to-card" data-testid="card-ai-verification">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center mb-6 shadow-lg shadow-chart-2/30">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-xl font-bold">AI-Driven Seller Verification</h3>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={isInView ? { scale: 1 } : { scale: 0 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                  >
                    <CheckCircle className="w-5 h-5 text-chart-2" />
                  </motion.div>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Securely uses AI document scanning and KYC validation to verify every business before onboarding. 
                  It detects forged trade licenses, mismatched bank data, and duplicate NIDs — ensuring only legitimate sellers join.
                </p>
              </Card>
            </motion.div>

            {/* Step 2: Escrow Protection */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="p-8 hover-elevate active-elevate-2 h-full bg-gradient-to-br from-primary/5 to-card" data-testid="card-escrow-protection">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mb-6 shadow-lg shadow-primary/30">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3">Escrow-Backed Transactions</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Buyer payments are securely held in escrow until successful delivery. 
                  Once goods or services are verified, funds are auto-released — ensuring zero fraud and guaranteed trust.
                </p>
                
                {/* Payment Flow Animation */}
                <div className="flex items-center justify-between mt-6 text-xs text-muted-foreground" data-testid="payment-flow-animation">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-chart-2/20 flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-chart-2" />
                    </div>
                    <span>Buyer</span>
                  </div>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={isInView ? { x: 0, opacity: 1 } : { x: -20, opacity: 0 }}
                    transition={{ duration: 0.8, delay: 1, repeat: Infinity, repeatDelay: 3 }}
                    className="flex-1 h-0.5 bg-gradient-to-r from-chart-2 to-primary mx-2"
                  />
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-primary" />
                    </div>
                    <span>Escrow</span>
                  </div>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={isInView ? { x: 0, opacity: 1 } : { x: -20, opacity: 0 }}
                    transition={{ duration: 0.8, delay: 1.8, repeat: Infinity, repeatDelay: 3 }}
                    className="flex-1 h-0.5 bg-gradient-to-r from-primary to-chart-2 mx-2"
                  />
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-chart-2/20 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-chart-2" />
                    </div>
                    <span>Seller</span>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Step 3: AI Trust Scoring */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card className="p-8 hover-elevate active-elevate-2 h-full bg-gradient-to-br from-chart-2/5 via-primary/5 to-card" data-testid="card-trust-engine">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-2 to-primary flex items-center justify-center mb-6 shadow-lg shadow-chart-2/30">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3">AI Trust Engine</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Securely's AI models continuously track trade history, pricing consistency, and feedback to assign Trust Scores. 
                  High-trust sellers rank higher in the marketplace — rewarding honesty and performance.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Live Metrics Counter */}
        <div ref={metricsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <MetricCard
            icon={Building2}
            value={500}
            suffix="+"
            label="Verified Businesses"
            isInView={metricsInView}
            delay={0.2}
          />
          <MetricCard
            icon={DollarSign}
            prefix="৳"
            value={25}
            suffix=" Crore+"
            label="Payments Secured"
            isInView={metricsInView}
            delay={0.4}
          />
          <MetricCard
            icon={Handshake}
            value={1200}
            suffix="+"
            label="Successful Deals"
            isInView={metricsInView}
            delay={0.6}
          />
        </div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Card className="p-8 bg-gradient-to-br from-chart-2/5 to-primary/5" data-testid="comparison-table">
            <h3 className="text-2xl font-bold mb-8 text-center">The Securely Advantage</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-border">
                    <th className="text-left py-4 px-4 font-semibold">Feature</th>
                    <th className="text-center py-4 px-4 font-semibold">Traditional Market</th>
                    <th className="text-center py-4 px-4 font-semibold bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-t-lg">
                      Securely
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <ComparisonRow
                    feature="Payment Risk"
                    traditional="High"
                    securely="Zero (Escrow-backed)"
                    traditionalBad={true}
                  />
                  <ComparisonRow
                    feature="Verification"
                    traditional="Manual"
                    securely="AI-Driven"
                  />
                  <ComparisonRow
                    feature="Delivery Confidence"
                    traditional="Low"
                    securely="Tracked & Verified"
                    traditionalBad={true}
                  />
                  <ComparisonRow
                    feature="Trust Building"
                    traditional="Word-of-mouth"
                    securely="Data-backed Trust Score"
                  />
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        {/* Investor Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="mt-20"
        >
          <Card className="p-8 bg-gradient-to-br from-background to-accent/10 border-primary/20" data-testid="investor-section">
            <h3 className="text-2xl font-bold mb-2 text-center">{t.investor.title}</h3>
            <p className="text-lg text-muted-foreground text-center mb-8">{t.investor.subtitle}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-4 bg-background rounded-lg border border-border" data-testid="revenue-commission">
                <h4 className="font-semibold text-primary mb-2">{t.investor.revenue1Title}</h4>
                <p className="text-sm text-muted-foreground">{t.investor.revenue1Desc}</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border" data-testid="revenue-subscription">
                <h4 className="font-semibold text-primary mb-2">{t.investor.revenue2Title}</h4>
                <p className="text-sm text-muted-foreground">{t.investor.revenue2Desc}</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border" data-testid="revenue-licensing">
                <h4 className="font-semibold text-primary mb-2">{t.investor.revenue3Title}</h4>
                <p className="text-sm text-muted-foreground">{t.investor.revenue3Desc}</p>
              </div>
            </div>

            <div className="p-6 bg-primary/5 rounded-lg border border-primary/20" data-testid="market-opportunity">
              <h4 className="font-semibold text-lg mb-3">{t.investor.marketTitle}</h4>
              <p className="text-muted-foreground leading-relaxed mb-4">{t.investor.marketDesc}</p>
              <p className="text-sm font-medium text-primary italic">{t.investor.ctaText}</p>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

interface MetricCardProps {
  icon: any;
  prefix?: string;
  value: number;
  suffix?: string;
  label: string;
  isInView: boolean;
  delay: number;
}

function MetricCard({ icon: Icon, prefix = "", value, suffix = "", label, isInView, delay }: MetricCardProps) {
  const [count, setCount] = useState(value);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!isInView || hasAnimated) return;
    
    setHasAnimated(true);
    let start = 0;
    const end = value;
    const duration = 2000; // 2 seconds
    const increment = end / (duration / 16); // 60fps

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isInView, value, hasAnimated]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className="p-8 text-center bg-white border-border" data-testid={`metric-${label.toLowerCase().replace(/\s+/g, '-')}`}>
        <Icon className="w-12 h-12 mx-auto mb-4 text-primary" />
        <div className="text-4xl font-bold mb-2 text-primary">
          {prefix}{count}{suffix}
        </div>
        <div className="text-sm font-medium text-primary">{label}</div>
      </Card>
    </motion.div>
  );
}

interface ComparisonRowProps {
  feature: string;
  traditional: string;
  securely: string;
  traditionalBad?: boolean;
}

function ComparisonRow({ feature, traditional, securely, traditionalBad = false }: ComparisonRowProps) {
  return (
    <tr className="border-b border-border/50 hover:bg-accent/5 transition-colors">
      <td className="py-4 px-4 font-medium">{feature}</td>
      <td className={`text-center py-4 px-4 ${traditionalBad ? 'text-destructive' : 'text-muted-foreground'}`}>
        {traditional}
      </td>
      <td className="text-center py-4 px-4 bg-gradient-to-r from-primary/5 to-chart-2/5">
        <span className="font-semibold text-chart-2">{securely}</span>
      </td>
    </tr>
  );
}
