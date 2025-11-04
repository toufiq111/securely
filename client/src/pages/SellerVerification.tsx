import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Upload, FileCheck, Clock, CheckCircle2, XCircle } from 'lucide-react';
import type { User } from '@shared/schema';

const verificationSchema = z.object({
  tradeLicenseUrl: z.string().min(1, 'Trade license is required'),
  tinBinUrl: z.string().min(1, 'TIN/BIN certificate is required'),
  nidUrl: z.string().min(1, 'NID is required'),
  businessProofUrl: z.string().min(1, 'Business proof is required'),
  businessAddress: z.string().min(1, 'Business address is required'),
  companyLogoUrl: z.string().optional(),
});

export default function SellerVerification() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      tradeLicenseUrl: '',
      tinBinUrl: '',
      nidUrl: '',
      businessProofUrl: '',
      businessAddress: '',
      companyLogoUrl: '',
    },
  });

  const { data: currentUser } = useQuery<User>({
    queryKey: ['/api/users', user?.id],
    enabled: !!user?.id,
  });

  const submitVerificationMutation = useMutation({
    mutationFn: async (data: z.infer<typeof verificationSchema>) => {
      const response = await fetch('/api/verification/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          userId: user?.id,
          ...data,
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to submit verification');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t.verification.submitSuccess,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id] });
      form.reset();
    },
    onError: () => {
      toast({
        title: t.verification.submitError,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: z.infer<typeof verificationSchema>) => {
    submitVerificationMutation.mutate(data);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="default" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {t.verification.statusPending}
          </Badge>
        );
      case 'verified':
        return (
          <Badge variant="default" className="bg-chart-1 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {t.verification.statusVerified}
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            {t.verification.statusRejected}
          </Badge>
        );
      default:
        return null;
    }
  };

  const verificationStatus = currentUser?.verificationStatus || 'unsubmitted';
  const isSubmitted = verificationStatus !== 'unsubmitted';

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4" data-testid="title-seller-verification">
              {t.verification.pageTitle}
            </h1>
            <p className="text-lg text-muted-foreground">
              {t.verification.pageDescription}
            </p>
          </div>

          {!isSubmitted && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 text-center">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold text-primary mb-2">1</div>
                <h3 className="font-semibold mb-2">Upload Documents</h3>
                <p className="text-sm text-muted-foreground">
                  Submit trade license, NID, TIN/BIN certificate, and business proof
                </p>
              </Card>

              <Card className="p-6 text-center">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold text-primary mb-2">2</div>
                <h3 className="font-semibold mb-2">Admin Review</h3>
                <p className="text-sm text-muted-foreground">
                  Our team verifies authenticity within 2-3 business days
                </p>
              </Card>

              <Card className="p-6 text-center">
                <div className="bg-chart-1/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-6 w-6 text-chart-1" />
                </div>
                <div className="text-2xl font-bold text-chart-1 mb-2">3</div>
                <h3 className="font-semibold mb-2">Get Verified Badge</h3>
                <p className="text-sm text-muted-foreground">
                  Rank higher, win more bids, access escrow-backed deals
                </p>
              </Card>
            </div>
          )}

          {isSubmitted && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {t.verification.currentStatus}
                  {getStatusBadge(verificationStatus)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {verificationStatus === 'pending' && t.verification.pendingMessage}
                  {verificationStatus === 'verified' && t.verification.verifiedMessage}
                  {verificationStatus === 'rejected' && t.verification.rejectedMessage}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t.verification.formTitle}</CardTitle>
              <CardDescription>{t.verification.formDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="tradeLicenseUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-trade-license">
                          {t.verification.tradeLicense}
                        </FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <Input
                              {...field}
                              placeholder={t.verification.tradeLicensePlaceholder}
                              data-testid="input-trade-license"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                              data-testid="button-upload-trade-license"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tinBinUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-tin-bin">
                          {t.verification.tinBin}
                        </FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <Input
                              {...field}
                              placeholder={t.verification.tinBinPlaceholder}
                              data-testid="input-tin-bin"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                              data-testid="button-upload-tin-bin"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nidUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-nid">
                          {t.verification.nid}
                        </FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <Input
                              {...field}
                              placeholder={t.verification.nidPlaceholder}
                              data-testid="input-nid"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                              data-testid="button-upload-nid"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessProofUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-business-proof">
                          {t.verification.businessProof}
                        </FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <Input
                              {...field}
                              placeholder={t.verification.businessProofPlaceholder}
                              data-testid="input-business-proof"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                              data-testid="button-upload-business-proof"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-business-address">
                          {t.verification.businessAddress}
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={t.verification.businessAddressPlaceholder}
                            data-testid="input-business-address"
                            disabled={isSubmitted && verificationStatus === 'pending'}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="companyLogoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-company-logo">
                          {t.verification.companyLogo}
                        </FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <Input
                              {...field}
                              placeholder={t.verification.companyLogoPlaceholder}
                              data-testid="input-company-logo"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isSubmitted && verificationStatus === 'pending'}
                              data-testid="button-upload-company-logo"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-2">
                    <Button
                      type="submit"
                      disabled={submitVerificationMutation.isPending || (isSubmitted && verificationStatus === 'pending')}
                      data-testid="button-submit-verification"
                    >
                      {submitVerificationMutation.isPending
                        ? '...'
                        : isSubmitted && verificationStatus === 'pending'
                        ? t.verification.resubmit
                        : t.verification.submitButton}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>{t.verification.requirementsTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <FileCheck className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                  <span>{t.verification.requirement1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileCheck className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                  <span>{t.verification.requirement2}</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileCheck className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                  <span>{t.verification.requirement3}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
