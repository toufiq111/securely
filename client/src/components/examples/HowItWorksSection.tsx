import HowItWorksSection from '../HowItWorksSection';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function HowItWorksSectionExample() {
  return (
    <LanguageProvider>
      <HowItWorksSection />
    </LanguageProvider>
  );
}
