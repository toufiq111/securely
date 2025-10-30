import TestimonialsSection from '../TestimonialsSection';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function TestimonialsSectionExample() {
  return (
    <LanguageProvider>
      <TestimonialsSection />
    </LanguageProvider>
  );
}
