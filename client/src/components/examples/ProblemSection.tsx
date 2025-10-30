import ProblemSection from '../ProblemSection';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function ProblemSectionExample() {
  return (
    <LanguageProvider>
      <ProblemSection />
    </LanguageProvider>
  );
}
