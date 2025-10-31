import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { insertQuotationSchema, type Rfq } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface QuotationDialogProps {
  rfq: Rfq;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuotationDialog({ rfq, open, onOpenChange }: QuotationDialogProps) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const quotationFormSchema = insertQuotationSchema.extend({
    price: z.string().min(1, { message: t.quotation.priceRequired }),
    deliveryTime: z.string().min(1, { message: t.quotation.deliveryTimeRequired }),
  });

  const form = useForm<z.infer<typeof quotationFormSchema>>({
    resolver: zodResolver(quotationFormSchema),
    defaultValues: {
      rfqId: rfq.id,
      sellerId: user?.id || '',
      price: '',
      deliveryTime: '',
      note: '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        rfqId: rfq.id,
        sellerId: user?.id || '',
        price: '',
        deliveryTime: '',
        note: '',
      });
    }
  }, [rfq.id, user?.id, open, form]);

  const createQuotationMutation = useMutation({
    mutationFn: async (data: z.infer<typeof quotationFormSchema>) => {
      const response = await fetch('/api/quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to create quotation');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t.quotation.quotationSubmitted,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/quotations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/rfqs'] });
      form.reset();
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: t.quotation.quotationError,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: z.infer<typeof quotationFormSchema>) => {
    if (!user || user.role !== 'seller') {
      toast({
        title: t.quotation.loginToSubmit,
        variant: 'destructive',
      });
      return;
    }
    
    if (!data.sellerId) {
      toast({
        title: t.quotation.loginToSubmit,
        variant: 'destructive',
      });
      return;
    }
    
    createQuotationMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]" data-testid="dialog-submit-quotation">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">{t.quotation.submitQuotation}</DialogTitle>
          <DialogDescription data-testid="text-rfq-title">
            {rfq.title}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel data-testid="label-price">{t.quotation.price}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t.quotation.pricePlaceholder}
                      data-testid="input-price"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deliveryTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel data-testid="label-delivery-time">{t.quotation.deliveryTime}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t.quotation.deliveryTimePlaceholder}
                      data-testid="input-delivery-time"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel data-testid="label-notes">{t.quotation.notes}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value || ''}
                      placeholder={t.quotation.notesPlaceholder}
                      className="resize-none"
                      rows={3}
                      data-testid="input-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                {t.quotation.cancel}
              </Button>
              <Button
                type="submit"
                disabled={createQuotationMutation.isPending}
                data-testid="button-submit-quotation"
              >
                {createQuotationMutation.isPending ? '...' : t.quotation.submitButton}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
