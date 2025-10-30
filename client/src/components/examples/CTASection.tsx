import CTASection from '../CTASection';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function CTASectionExample() {
  return (
    <LanguageProvider>
      <CTASection />
    </LanguageProvider>
  );
}
