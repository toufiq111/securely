import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';

export default function Privacy() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <section className="py-16 bg-gradient-to-r from-primary/10 to-chart-2/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.footer.privacy}</h1>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="p-8 prose prose-sm max-w-none">
              <h2>1. Information We Collect</h2>
              <p>
                We collect personal information including name, email, company details, phone
                number, and business documentation (NID, trade license) for verification
                purposes.
              </p>

              <h2>2. How We Use Your Information</h2>
              <p>
                Your information is used to facilitate transactions, verify identities, prevent
                fraud, and improve our services. We do not sell your personal data to third
                parties.
              </p>

              <h2>3. Data Security</h2>
              <p>
                We implement SSL encryption, secure databases, and regular security audits to
                protect your data. All payment information is encrypted and handled securely.
              </p>

              <h2>4. Data Sharing</h2>
              <p>
                We share minimal necessary information between buyers and sellers to facilitate
                transactions. We may share data with law enforcement if required by law.
              </p>

              <h2>5. Cookies and Tracking</h2>
              <p>
                We use cookies to improve user experience and track platform usage. You can
                disable cookies in your browser settings, though some features may be limited.
              </p>

              <h2>6. Your Rights</h2>
              <p>
                You have the right to access, correct, or delete your personal data. Contact us
                at support@securelybd.com to exercise these rights.
              </p>

              <h2>7. Data Retention</h2>
              <p>
                We retain your data for as long as your account is active. After account
                deletion, we keep transaction records for 7 years as required by Bangladeshi law.
              </p>

              <h2>8. Changes to Privacy Policy</h2>
              <p>
                We may update this policy periodically. Users will be notified of significant
                changes via email.
              </p>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
