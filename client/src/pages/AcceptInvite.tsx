import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, CheckCircle, Calendar, FileText, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { Invite } from '@shared/schema';

export default function AcceptInvite() {
  const { code } = useParams<{ code: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [sellerEmail, setSellerEmail] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [sellerCompany, setSellerCompany] = useState('');

  useEffect(() => {
    if (user) {
      setSellerEmail(user.email || '');
      setSellerName(user.name || '');
      setSellerCompany(user.company || '');
    }
  }, [user]);

  const { data: invite, isLoading, error } = useQuery<Invite>({
    queryKey: ['/api/invites', 'code', code],
    queryFn: async () => {
      const response = await fetch(`/api/invites?inviteCode=${code}`);
      if (!response.ok) throw new Error('Invite not found');
      const data = await response.json();
      return data[0]; // API returns array, we need first item
    },
    enabled: !!code,
  });

  const acceptInviteMutation = useMutation({
    mutationFn: async () => {
      if (!invite) throw new Error('No invite data');
      
      // Accept invite with seller details
      await apiRequest('POST', `/api/invites/${invite.id}/accept`, {
        sellerEmail: sellerEmail || user?.email,
        sellerName: sellerName || user?.name,
        sellerCompany: sellerCompany || user?.company,
      });
    },
    onSuccess: () => {
      toast({
        title: 'Invite Accepted!',
        description: 'Contract generated and escrow transaction created. Redirecting to dashboard...',
      });
      setTimeout(() => {
        navigate('/seller/dashboard');
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept invite',
        variant: 'destructive',
      });
    },
  });

  const handleAccept = () => {
    if (!sellerEmail || !sellerName || !sellerCompany) {
      toast({
        title: 'Missing Information',
        description: 'Please provide your email, name, and company name',
        variant: 'destructive',
      });
      return;
    }
    acceptInviteMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading invite details...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !invite) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center bg-muted/30">
          <Card className="max-w-md p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-2xl font-bold mb-2">Invite Not Found</h2>
            <p className="text-muted-foreground mb-6">
              This invite link is invalid or has expired. Please contact the buyer for assistance.
            </p>
            <Button onClick={() => navigate('/')} data-testid="button-go-home">
              Go to Homepage
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const isExpired = new Date(invite.expiresAt!) < new Date();
  const isAlreadyAccepted = invite.status === 'accepted';
  const isCancelled = invite.status === 'cancelled';

  if (isExpired || isAlreadyAccepted || isCancelled) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center bg-muted/30">
          <Card className="max-w-md p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-2xl font-bold mb-2">
              {isExpired ? 'Invite Expired' : isAlreadyAccepted ? 'Already Accepted' : 'Invite Cancelled'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {isExpired 
                ? 'This invite has expired. Please contact the buyer to send a new invite.'
                : isAlreadyAccepted
                ? 'This invite has already been accepted. Check your dashboard for contract details.'
                : 'This invite has been cancelled by the buyer.'}
            </p>
            <Button onClick={() => navigate(user ? '/seller/dashboard' : '/')} data-testid="button-go-dashboard">
              {user ? 'Go to Dashboard' : 'Go to Homepage'}
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-chart-1/10 mb-4">
              <Shield className="h-8 w-8 text-chart-1" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Secure Payment Invite</h1>
            <p className="text-muted-foreground">
              Review the deal details and accept to start the escrow-protected transaction
            </p>
          </div>

          <Card className="p-6 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">{invite.dealTitle}</h2>
                <p className="text-sm text-muted-foreground">
                  Invite Code: {invite.inviteCode}
                </p>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                ৳ {invite.amount}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2 mt-1">
                    <Calendar className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Delivery Date</p>
                    <p className="text-sm text-muted-foreground">
                      {invite.deliveryDate 
                        ? new Date(invite.deliveryDate!).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })
                        : 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-chart-1/10 p-2 mt-1">
                    <Shield className="h-4 w-4 text-chart-1" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Payment Security</p>
                    <p className="text-sm text-muted-foreground">
                      Funds held in escrow until delivery confirmed
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-secondary/10 p-2 mt-1">
                    <FileText className="h-4 w-4 text-secondary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Digital Contract</p>
                    <p className="text-sm text-muted-foreground">
                      Bilingual contract auto-generated on acceptance
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-destructive/10 p-2 mt-1">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Expires On</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(invite.expiresAt!).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {invite.paymentCondition && (
              <div className="bg-muted/50 p-4 rounded-lg mb-6">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Payment Conditions
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {invite.paymentCondition}
                </p>
              </div>
            )}

            {invite.notes && (
              <div className="bg-muted/50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Additional Notes
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {invite.notes}
                </p>
              </div>
            )}
          </Card>

          <Card className="p-6 mb-6">
            <h3 className="text-xl font-bold mb-4">Seller Information</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {user 
                ? 'Please verify your details before accepting this invite.'
                : 'Please provide your details to accept this invite.'}
            </p>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={sellerEmail}
                  onChange={(e) => setSellerEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  data-testid="input-seller-email"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Your Name</Label>
                  <Input
                    id="name"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="John Doe"
                    data-testid="input-seller-name"
                  />
                </div>
                <div>
                  <Label htmlFor="company">Company Name</Label>
                  <Input
                    id="company"
                    value={sellerCompany}
                    onChange={(e) => setSellerCompany(e.target.value)}
                    placeholder="ABC Trading Ltd."
                    data-testid="input-seller-company"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-chart-1/30">
            <div className="flex items-start gap-4 mb-6">
              <div className="rounded-full bg-chart-1/10 p-3">
                <CheckCircle className="h-6 w-6 text-chart-1" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">What Happens Next?</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-chart-1 mt-0.5">✓</span>
                    Digital contract generated in English and Bangla
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-chart-1 mt-0.5">✓</span>
                    Payment of ৳{invite.amount} held securely in escrow
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-chart-1 mt-0.5">✓</span>
                    You deliver the product/service by the agreed date
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-chart-1 mt-0.5">✓</span>
                    Buyer confirms delivery and funds are released to you
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAccept}
                disabled={acceptInviteMutation.isPending || !sellerEmail || !sellerName || !sellerCompany}
                data-testid="button-accept-invite"
              >
                {acceptInviteMutation.isPending ? 'Processing...' : 'Accept Invite & Start Deal'}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/')}
                data-testid="button-decline-invite"
              >
                Decline
              </Button>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
