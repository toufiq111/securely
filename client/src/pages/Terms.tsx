import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';

export default function Terms() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <section className="py-16 bg-gradient-to-r from-primary/10 to-chart-2/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.footer.terms}</h1>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="p-8 prose prose-sm max-w-none">
              <h2>1. Agreement to Terms</h2>
              <p>
                By accessing Securely, you agree to be bound by these Terms and Conditions and
                all applicable laws and regulations.
              </p>

              <h2>2. User Responsibilities</h2>
              <p>
                Users must provide accurate information during registration. Buyers and sellers
                are responsible for their transactions and communications on the platform.
              </p>

              <h2>3. Escrow Services</h2>
              <p>
                Securely holds funds in escrow until delivery is confirmed by the buyer. Once
                confirmed, funds are released to the seller within 1-2 business days.
              </p>

              <h2>4. Commission and Fees</h2>
              <p>
                Securely charges a commission of 0.8%-2% on successful transactions. Premium
                verification badges cost ৳999/month. All fees are clearly disclosed before
                transaction completion.
              </p>

              <h2>5. Dispute Resolution</h2>
              <p>
                In case of disputes, both parties must submit evidence. Our mediation team will
                review and make a final decision within 7 business days.
              </p>

              <h2>6. Refund Policy</h2>
              <p>
                Refunds are processed if sellers fail to deliver as agreed or if products do not
                match specifications. Buyers must provide proof within 48 hours of delivery.
              </p>

              <h2>7. Data Security</h2>
              <p>
                We implement industry-standard security measures to protect user data. All
                financial information is encrypted and securely stored.
              </p>

              <h2>8. Termination</h2>
              <p>
                Securely reserves the right to suspend or terminate accounts that violate these
                terms or engage in fraudulent activities.
              </p>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
