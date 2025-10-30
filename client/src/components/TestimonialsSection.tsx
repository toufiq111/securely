import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Quote } from 'lucide-react';
import testimonial1 from '@assets/generated_images/Female_business_testimonial_photo_a41ce6b9.png';
import testimonial2 from '@assets/generated_images/Male_business_testimonial_photo_6fb79194.png';

export default function TestimonialsSection() {
  const { t } = useLanguage();

  const testimonials = [
    {
      quote: t.testimonials.testimonial1,
      name: t.testimonials.name1,
      role: t.testimonials.role1,
      image: testimonial1,
    },
    {
      quote: t.testimonials.testimonial2,
      name: t.testimonials.name2,
      role: t.testimonials.role2,
      image: testimonial2,
    },
    {
      quote: t.testimonials.testimonial3,
      name: t.testimonials.name3,
      role: t.testimonials.role3,
      image: testimonial1,
    },
  ];

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.testimonials.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="p-6 hover-elevate active-elevate-2"
              data-testid={`testimonial-${index}`}
            >
              <Quote className="h-8 w-8 text-primary mb-4" />
              <p className="text-muted-foreground mb-6 italic">{testimonial.quote}</p>
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarImage src={testimonial.image} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
