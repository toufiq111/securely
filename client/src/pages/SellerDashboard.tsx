import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Package, Star, Shield, Send, AlertCircle, UserCircle, Mail, Check } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { Rfq, Category, Quotation, User, Invite } from '@shared/schema';

export default function SellerDashboard() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [selectedRfq, setSelectedRfq] = useState<string | null>(null);

  useEffect(() => {
    refreshUser();
  }, []);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: allRfqs } = useQuery<Rfq[]>({
    queryKey: ['/api/rfqs'],
  });

  const { data: myQuotations } = useQuery<Quotation[]>({
    queryKey: ['/api/quotations', 'seller', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/quotations?sellerId=${user?.id}`);
      return await response.json();
    },
    enabled: !!user,
  });

  const { data: buyers } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: invites } = useQuery<Invite[]>({
    queryKey: ['/api/invites', 'seller', user?.email],
    queryFn: async () => {
      const response = await fetch(`/api/invites?sellerEmail=${user?.email}`);
      return await response.json();
    },
    enabled: !!user?.email,
  });

  const submitQuotationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/quotations', data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quotations', 'seller', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/quotations'] });
      setSelectedRfq(null);
      toast({ title: 'Quotation Submitted Successfully!' });
    },
  });

  const [quotationForm, setQuotationForm] = useState({
    price: '',
    deliveryTime: '',
    note: '',
  });

  const openRfqs = allRfqs?.filter(r => r.status === 'open') || [];
  const acceptedQuotations = myQuotations?.filter(q => q.status === 'accepted') || [];
  const pendingQuotations = myQuotations?.filter(q => q.status === 'pending') || [];

  const stats = [
    { label: 'Total Bids', value: myQuotations?.length || 0, icon: FileText },
    { label: 'Accepted Deals', value: acceptedQuotations.length, icon: Package },
    { label: 'Rating', value: user?.isVerified ? '4.8' : 'N/A', icon: Star },
  ];

  const handleSubmitQuotation = () => {
    if (!user || !selectedRfq) return;
    submitQuotationMutation.mutate({
      ...quotationForm,
      rfqId: selectedRfq,
      sellerId: user.id,
    });
  };

  const getBuyer = (id?: string | null) => buyers?.find(b => b.id === id);
  const getCategory = (id?: string | null) => categories?.find(c => c.id === id);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold">Seller Dashboard</h1>
                {user?.isVerified && (
                  <Badge variant="secondary" className="gap-1 bg-chart-1/10 text-chart-1 border-chart-1/30" data-testid="verified-badge">
                    <Shield className="h-4 w-4" />
                    Verified Seller
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">Welcome back, {user?.company}</p>
            </div>
            <Link href="/seller/profile">
              <Button variant="outline" data-testid="button-update-profile">
                <UserCircle className="mr-2 h-4 w-4" />
                Update Profile
              </Button>
            </Link>
          </div>

          {user?.verificationStatus === 'unsubmitted' && (
            <Card className="p-6 mb-6 border-l-4 border-l-chart-2" data-testid="verification-banner">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-chart-2/10 p-3">
                  <AlertCircle className="h-6 w-6 text-chart-2" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">Get Verified to Win More Bids</h3>
                  <p className="text-muted-foreground mb-2">
                    Submit your trade license, NID, and TIN/BIN to become a verified seller.
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Verified sellers rank higher, receive a trust badge, and qualify for escrow-backed deals worth ৳999/month.
                  </p>
                  <Link href="/seller/verification">
                    <Button data-testid="button-verify-now">
                      <Shield className="h-4 w-4 mr-2" />
                      Start Verification
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          )}

          {user?.verificationStatus === 'pending' && (
            <Card className="p-6 mb-6 border-l-4 border-l-primary" data-testid="verification-pending-banner">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-primary/10 p-3">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">Verification in Progress</h3>
                  <p className="text-muted-foreground mb-1">
                    Our team is reviewing your trade license, NID, and TIN/BIN documents.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    You will receive an email within 2-3 business days once verification is complete.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {user?.verificationStatus === 'rejected' && (
            <Card className="p-6 mb-6 border-l-4 border-l-destructive" data-testid="verification-rejected-banner">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertCircle className="h-6 w-6 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">Verification Incomplete</h3>
                  <p className="text-muted-foreground mb-1">
                    We could not verify your submitted documents. Common issues include:
                  </p>
                  <ul className="text-sm text-muted-foreground list-disc list-inside mb-3 space-y-1">
                    <li>Unclear or expired trade license images</li>
                    <li>Mismatched NID information</li>
                    <li>Missing TIN/BIN certificate</li>
                  </ul>
                  <p className="text-sm text-muted-foreground mb-4">
                    Please resubmit clear, valid documents. Contact support@securelybd.com if you need help.
                  </p>
                  <Link href="/seller/verification">
                    <Button variant="destructive" data-testid="button-resubmit">
                      Resubmit Documents
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6" data-testid={`stat-${index}`}>
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="h-8 w-8 text-chart-1" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                {index === 1 && myQuotations && myQuotations.length > 0 && (
                  <Progress value={(acceptedQuotations.length / myQuotations.length) * 100} className="mt-3 h-2 bg-muted" data-testid="progress-accepted-deals" />
                )}
              </Card>
            ))}
          </div>

          {invites && invites.filter(i => i.status === 'pending').length > 0 && (
            <Card className="p-6 mb-6 border-l-4 border-l-chart-1">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-chart-1/10 p-2">
                    <Mail className="h-5 w-5 text-chart-1" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Secure Payment Invites</h2>
                    <p className="text-sm text-muted-foreground">
                      You have {invites.filter(i => i.status === 'pending').length} pending invite(s)
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {invites.filter(i => i.status === 'pending').map((invite) => (
                  <Card key={invite.id} className="p-4 hover-elevate" data-testid={`invite-${invite.id}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{invite.dealTitle}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          From buyer • Invite Code: {invite.inviteCode}
                        </p>
                        <div className="flex items-center gap-4 text-sm mb-3">
                          <span className="font-semibold text-chart-1 text-lg">৳ {invite.amount}</span>
                          <span className="text-muted-foreground">
                            Expires: {new Date(invite.expiresAt!).toLocaleDateString()}
                          </span>
                          {invite.deliveryDate && (
                            <span>
                              Delivery: {new Date(invite.deliveryDate!).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link href={`/invite/${invite.inviteCode}`}>
                        <Button data-testid={`button-accept-invite-${invite.id}`}>
                          <Check className="mr-2 h-4 w-4" />
                          Accept Invite
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Available RFQs (Open for Bidding)</h2>
            {openRfqs.length > 0 ? (
              <div className="space-y-4">
                {openRfqs.map((rfq) => {
                  const buyer = getBuyer(rfq.buyerId);
                  const category = getCategory(rfq.categoryId);
                  const hasSubmitted = myQuotations?.some(q => q.rfqId === rfq.id);

                  return (
                    <Card key={rfq.id} className="p-4 hover-elevate" data-testid={`rfq-${rfq.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{rfq.title}</h3>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                              {category?.name}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{rfq.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span>Quantity: {rfq.quantity}</span>
                            {rfq.budget && <span>Budget: {rfq.budget}</span>}
                            <span>Deadline: {rfq.quotationDeadline}</span>
                            <span className="text-muted-foreground">Posted by: {buyer?.company}</span>
                          </div>
                        </div>
                        {hasSubmitted ? (
                          <Button variant="outline" size="sm" disabled>
                            Bid Submitted
                          </Button>
                        ) : (
                          <Dialog open={selectedRfq === rfq.id} onOpenChange={(open) => setSelectedRfq(open ? rfq.id : null)}>
                            <DialogTrigger asChild>
                              <Button size="sm" data-testid={`button-submit-bid-${rfq.id}`}>
                                <Send className="mr-2 h-4 w-4" />
                                Submit Bid
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Submit Quotation for: {rfq.title}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4 mt-4">
                                <div>
                                  <Label>Your Price</Label>
                                  <Input
                                    value={quotationForm.price}
                                    onChange={(e) => setQuotationForm({ ...quotationForm, price: e.target.value })}
                                    placeholder="E.g., ৳245,000"
                                    data-testid="input-price"
                                  />
                                </div>
                                <div>
                                  <Label>Delivery Time</Label>
                                  <Input
                                    value={quotationForm.deliveryTime}
                                    onChange={(e) => setQuotationForm({ ...quotationForm, deliveryTime: e.target.value })}
                                    placeholder="E.g., 10 days"
                                    data-testid="input-delivery-time"
                                  />
                                </div>
                                <div>
                                  <Label>Note (Optional)</Label>
                                  <Textarea
                                    value={quotationForm.note}
                                    onChange={(e) => setQuotationForm({ ...quotationForm, note: e.target.value })}
                                    rows={4}
                                    placeholder="Any additional details..."
                                    data-testid="input-note"
                                  />
                                </div>
                                <Button
                                  onClick={handleSubmitQuotation}
                                  className="w-full"
                                  disabled={submitQuotationMutation.isPending}
                                  data-testid="button-submit-quotation"
                                >
                                  {submitQuotationMutation.isPending ? 'Submitting...' : 'Submit Quotation'}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No open RFQs available at the moment.</p>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">My Quotations</h2>
            {myQuotations && myQuotations.length > 0 ? (
              <div className="space-y-4">
                {myQuotations.map((quote) => {
                  const rfq = allRfqs?.find(r => r.id === quote.rfqId);
                  const buyer = getBuyer(rfq?.buyerId);

                  return (
                    <Card key={quote.id} className="p-4" data-testid={`quotation-${quote.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{rfq?.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">Buyer: {buyer?.company}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="font-semibold text-primary">Your Price: {quote.price}</span>
                            <span>Delivery: {quote.deliveryTime}</span>
                            <span className={`px-2 py-1 rounded text-xs ${
                              quote.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {quote.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No quotations submitted yet.</p>
            )}
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
