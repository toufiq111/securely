import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Package, CheckCircle2, Eye, Shield, UserCircle, Copy, X, Mail } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'wouter';
import { useState, useEffect } from 'react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { Rfq, Category, Quotation, User, Invite } from '@shared/schema';

export default function BuyerDashboard() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [showNewRFQ, setShowNewRFQ] = useState(false);
  const [selectedRfq, setSelectedRfq] = useState<string | null>(null);
  const [awardingQuote, setAwardingQuote] = useState<{ rfqId: string; quotationId: string; sellerId: string; sellerName?: string; amount: string } | null>(null);

  useEffect(() => {
    refreshUser();
  }, []);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: rfqs, isLoading } = useQuery<Rfq[]>({
    queryKey: ['/api/rfqs', 'buyer', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/rfqs?buyerId=${user?.id}`);
      return await response.json();
    },
    enabled: !!user,
  });

  const { data: quotations } = useQuery<Quotation[]>({
    queryKey: ['/api/quotations', 'rfq', selectedRfq],
    queryFn: async () => {
      if (!selectedRfq) return [];
      const response = await fetch(`/api/quotations?rfqId=${selectedRfq}`);
      return await response.json();
    },
    enabled: !!selectedRfq,
  });

  const { data: sellers } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: invites } = useQuery<Invite[]>({
    queryKey: ['/api/invites', 'buyer', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/invites?buyerId=${user?.id}`);
      return await response.json();
    },
    enabled: !!user,
  });

  const createRfqMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/rfqs', data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rfqs', 'buyer', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/rfqs'] });
      setShowNewRFQ(false);
      toast({ title: 'RFQ Posted Successfully' });
    },
  });

  const awardQuotationMutation = useMutation({
    mutationFn: async ({ rfqId, quotationId, sellerId, amount }: any) => {
      // CRITICAL: Create escrow transaction FIRST to ensure funds are held before awarding
      await apiRequest('POST', '/api/escrow', {
        rfqId,
        buyerId: user?.id,
        sellerId,
        amount,
      });
      
      // Only update RFQ and quotation status after escrow is successfully created
      await apiRequest('PATCH', `/api/rfqs/${rfqId}/status`, { status: 'awarded', awardedSellerId: sellerId });
      await apiRequest('PATCH', `/api/quotations/${quotationId}/status`, { status: 'accepted' });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/rfqs', 'buyer', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/rfqs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/quotations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/escrow'] });
      toast({ 
        title: 'Quotation Awarded!',
        description: `৳ ${variables.amount} has been held securely in escrow until delivery confirmation.`
      });
    },
  });

  const cancelInviteMutation = useMutation({
    mutationFn: async (inviteId: string) => {
      await apiRequest('PATCH', `/api/invites/${inviteId}/status`, { status: 'cancelled' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/invites', 'buyer', user?.id] });
      toast({ title: 'Invite Cancelled' });
    },
  });

  const copyInviteLink = (inviteCode: string) => {
    const inviteLink = `${window.location.origin}/invite/${inviteCode}`;
    navigator.clipboard.writeText(inviteLink);
    toast({ 
      title: 'Invite Link Copied!',
      description: 'Share this link with your seller to start a secure payment.'
    });
  };

  const [rfqForm, setRfqForm] = useState({
    categoryId: '',
    title: '',
    description: '',
    quantity: '',
    budget: '',
    deliveryDate: '',
    quotationDeadline: '',
  });

  const stats = [
    { label: 'Total RFQs', subtitle: 'All your posted requirements', value: rfqs?.length || 0, icon: FileText },
    { label: 'Awarded Deals', subtitle: 'Projects funded via escrow', value: rfqs?.filter(r => r.status === 'awarded').length || 0, icon: Package },
    { label: 'Active RFQs', subtitle: 'Receiving quotes now', value: rfqs?.filter(r => r.status === 'open').length || 0, icon: CheckCircle2 },
  ];

  const handleSubmitRFQ = () => {
    if (!user) return;
    createRfqMutation.mutate({ ...rfqForm, buyerId: user.id });
  };

  const getSeller = (id?: string | null) => sellers?.find(s => s.id === id);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Buyer Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/buyer/profile">
                <Button variant="outline" data-testid="button-update-profile">
                  <UserCircle className="mr-2 h-4 w-4" />
                  Update Profile
                </Button>
              </Link>
              <Link href="/buyer/secure-payment">
                <Button variant="default" className="bg-secondary hover:bg-secondary/90" data-testid="button-start-secure-payment">
                  <Shield className="mr-2 h-4 w-4" />
                  Start Secure Payment
                </Button>
              </Link>
              <Dialog open={showNewRFQ} onOpenChange={setShowNewRFQ}>
                <DialogTrigger asChild>
                  <Button data-testid="button-post-rfq">
                    <FileText className="mr-2 h-4 w-4" />
                    Post New RFQ
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Post New Requirement (RFQ)</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={rfqForm.categoryId} onValueChange={(v) => setRfqForm({ ...rfqForm, categoryId: v })}>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Title</Label>
                      <Input value={rfqForm.title} onChange={(e) => setRfqForm({ ...rfqForm, title: e.target.value })} placeholder="E.g., Need 10 tons of cement" data-testid="input-title" />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea value={rfqForm.description} onChange={(e) => setRfqForm({ ...rfqForm, description: e.target.value })} rows={4} data-testid="input-description" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Quantity</Label>
                        <Input value={rfqForm.quantity} onChange={(e) => setRfqForm({ ...rfqForm, quantity: e.target.value })} placeholder="E.g., 10 tons" data-testid="input-quantity" />
                      </div>
                      <div>
                        <Label>Budget (Optional)</Label>
                        <Input value={rfqForm.budget} onChange={(e) => setRfqForm({ ...rfqForm, budget: e.target.value })} placeholder="E.g., ৳250,000" data-testid="input-budget" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Delivery Date</Label>
                        <Input type="date" value={rfqForm.deliveryDate} onChange={(e) => setRfqForm({ ...rfqForm, deliveryDate: e.target.value })} data-testid="input-delivery-date" />
                      </div>
                      <div>
                        <Label>Quotation Deadline</Label>
                        <Input type="date" value={rfqForm.quotationDeadline} onChange={(e) => setRfqForm({ ...rfqForm, quotationDeadline: e.target.value })} data-testid="input-quotation-deadline" />
                      </div>
                    </div>
                    <Button onClick={handleSubmitRFQ} className="w-full" disabled={createRfqMutation.isPending} data-testid="button-submit-rfq">
                      {createRfqMutation.isPending ? 'Posting...' : 'Post RFQ'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6" data-testid={`stat-${index}`}>
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="h-8 w-8 text-chart-1" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm font-medium">{stat.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                {index === 2 && rfqs && rfqs.length > 0 && (
                  <Progress value={(stat.value / rfqs.length) * 100} className="mt-3 h-2 bg-muted" data-testid="progress-active-rfqs" />
                )}
              </Card>
            ))}
          </div>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">My RFQs</h2>
            {isLoading ? (
              <p>Loading...</p>
            ) : rfqs && rfqs.length > 0 ? (
              <div className="space-y-4">
                {rfqs.map((rfq) => (
                  <Card key={rfq.id} className="p-4 hover-elevate" data-testid={`rfq-${rfq.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{rfq.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{rfq.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span>Quantity: {rfq.quantity}</span>
                          {rfq.budget && <span>Budget: {rfq.budget}</span>}
                          <span className={`px-2 py-1 rounded text-xs ${
                            rfq.status === 'open' ? 'bg-green-100 text-green-800' :
                            rfq.status === 'awarded' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {rfq.status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setSelectedRfq(rfq.id)} data-testid={`button-view-quotes-${rfq.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Quotes
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-1 font-medium">No RFQs posted yet</p>
                <p className="text-sm text-muted-foreground">Post a requirement to receive competitive quotes from verified sellers</p>
              </div>
            )}
          </Card>

          <Card className="p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Secure Payment Invites</h2>
              <Badge variant="secondary">
                {invites?.filter(i => i.status === 'pending').length || 0} Active
              </Badge>
            </div>
            {invites && invites.length > 0 ? (
              <div className="space-y-3">
                {invites.map((invite) => (
                  <Card key={invite.id} className="p-4 hover-elevate" data-testid={`invite-${invite.id}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{invite.dealTitle}</h3>
                          <Badge variant={
                            invite.status === 'pending' ? 'default' : 
                            invite.status === 'accepted' ? 'secondary' :
                            'outline'
                          } data-testid={`badge-invite-status-${invite.id}`}>
                            {invite.status.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {invite.receiverEmail ? `Receiver: ${invite.receiverEmail}` : `Code: ${invite.inviteCode}`}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="font-semibold text-chart-1">৳ {invite.amount}</span>
                          <span className="text-muted-foreground">
                            Expires: {invite.expiresAt ? new Date(invite.expiresAt).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {invite.status === 'pending' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => copyInviteLink(invite.inviteCode)}
                              data-testid={`button-copy-invite-${invite.id}`}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => cancelInviteMutation.mutate(invite.id)}
                              disabled={cancelInviteMutation.isPending}
                              data-testid={`button-cancel-invite-${invite.id}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {invite.status === 'accepted' && (
                          <Badge variant="secondary" className="gap-1 bg-chart-1/10 text-chart-1">
                            <Shield className="h-3 w-3" />
                            Escrow Active
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-4">
                  No secure payment invites yet. Start a new deal with trusted sellers.
                </p>
                <Link href="/buyer/secure-payment">
                  <Button variant="outline" data-testid="button-start-first-invite">
                    <Shield className="mr-2 h-4 w-4" />
                    Send First Invite
                  </Button>
                </Link>
              </div>
            )}
          </Card>

          {selectedRfq && quotations && (
            <Card className="p-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Quotations Received</h2>
              <div className="space-y-4">
                {quotations.map((quote) => {
                  const seller = getSeller(quote.sellerId);
                  return (
                    <Card key={quote.id} className="p-4 border-2 border-chart-1/30 hover-elevate" data-testid={`quotation-${quote.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{seller?.company}</h3>
                            {seller?.isVerified && (
                              <Badge variant="secondary" className="gap-1 bg-chart-1/10 text-chart-1 border-chart-1/30">
                                <Shield className="h-3 w-3" />
                                Verified
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{quote.note}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="font-semibold text-chart-1">Price: {quote.price}</span>
                            <span>Delivery: {quote.deliveryTime}</span>
                            <Badge variant={quote.status === 'accepted' ? 'default' : 'secondary'}>
                              {quote.status.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        {quote.status === 'pending' && (
                          <Button
                            onClick={() => setAwardingQuote({
                              rfqId: selectedRfq,
                              quotationId: quote.id,
                              sellerId: quote.sellerId,
                              sellerName: seller?.company,
                              amount: quote.price,
                            })}
                            disabled={awardQuotationMutation.isPending}
                            data-testid={`button-award-${quote.id}`}
                          >
                            Award Deal
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </Card>
          )}

          <AlertDialog open={!!awardingQuote} onOpenChange={(open) => !open && setAwardingQuote(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Award Quotation & Hold Escrow</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to award this seller <strong>{awardingQuote?.sellerName}</strong>?
                  <div className="mt-3 p-3 bg-primary/5 rounded border border-primary/20">
                    <p className="text-sm font-medium text-foreground">৳ {awardingQuote?.amount} will be held securely by Securely until delivery confirmation.</p>
                  </div>
                  The payment will be released to the seller once you confirm successful delivery.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-award">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    if (awardingQuote) {
                      awardQuotationMutation.mutate(awardingQuote);
                      setAwardingQuote(null);
                    }
                  }}
                  data-testid="button-confirm-award"
                >
                  Confirm Award
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
      <Footer />
    </div>
  );
}
