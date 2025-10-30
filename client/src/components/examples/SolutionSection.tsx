import SolutionSection from '../SolutionSection';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function SolutionSectionExample() {
  return (
    <LanguageProvider>
      <SolutionSection />
    </LanguageProvider>
  );
}
