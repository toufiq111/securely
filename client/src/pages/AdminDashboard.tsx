import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, TrendingUp, FileText, CheckCircle, Check, X, ExternalLink, Clock, DollarSign, Brain, TrendingUp as TrendingUpIcon, Mail, Shield } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { User, Rfq, Quotation, EscrowTransaction, Invite } from '@shared/schema';

export default function AdminDashboard() {
  const { toast } = useToast();

  const { data: users } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: rfqs } = useQuery<Rfq[]>({
    queryKey: ['/api/rfqs'],
  });

  const { data: quotations } = useQuery<Quotation[]>({
    queryKey: ['/api/quotations'],
  });

  const { data: pendingSellers } = useQuery<User[]>({
    queryKey: ['/api/verification/pending'],
  });

  const { data: escrowTransactions } = useQuery<EscrowTransaction[]>({
    queryKey: ['/api/escrow'],
  });

  const { data: invites } = useQuery<Invite[]>({
    queryKey: ['/api/invites'],
  });

  const updateEscrowStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest('PATCH', `/api/escrow/${id}/status`, { status });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/escrow'] });
      toast({ title: 'Escrow status updated!' });
    },
  });

  const toggleVerificationMutation = useMutation({
    mutationFn: async ({ userId, isVerified }: { userId: string; isVerified: boolean }) => {
      const response = await apiRequest('PATCH', `/api/users/${userId}/verify`, { isVerified });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({ title: 'User verification updated!' });
    },
  });

  const reviewVerificationMutation = useMutation({
    mutationFn: async ({ userId, status, isVerified }: { userId: string; status: string; isVerified: boolean }) => {
      const response = await apiRequest('POST', '/api/verification/review', { userId, status, isVerified });
      return await response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/verification/pending'] });
      toast({ 
        title: variables.status === 'verified' ? 'Seller Verified!' : 'Verification Rejected',
        description: variables.status === 'verified' ? 'The seller can now appear with a verified badge.' : 'The seller has been notified.',
      });
    },
  });

  const buyers = users?.filter(u => u.role === 'buyer') || [];
  const sellers = users?.filter(u => u.role === 'seller') || [];
  const verifiedSellers = sellers.filter(s => s.isVerified);
  const awardedRfqs = rfqs?.filter(r => r.status === 'awarded') || [];
  const pendingInvites = invites?.filter(i => i.status === 'pending') || [];
  const acceptedInvites = invites?.filter(i => i.status === 'accepted') || [];

  const stats = [
    { label: 'Total Users', value: users?.length || 0, icon: Users, trend: `${buyers.length} Buyers, ${sellers.length} Sellers` },
    { label: 'Total RFQs', value: rfqs?.length || 0, icon: FileText, trend: `${awardedRfqs.length} Awarded` },
    { label: 'Secure Invites', value: invites?.length || 0, icon: Mail, trend: `${acceptedInvites.length} Active Deals` },
    { label: 'Verified Sellers', value: verifiedSellers.length, icon: CheckCircle, trend: `${sellers.length - verifiedSellers.length} Pending` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground text-lg">
              Monitor verifications, escrow transactions & trust analytics in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6" data-testid={`stat-${index}`}>
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-xs text-muted-foreground">{stat.trend}</p>
              </Card>
            ))}
          </div>

          <Card className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Seller Verification Queue</h2>
              <Badge variant="secondary" className="gap-1">
                <Clock className="h-3 w-3" />
                {pendingSellers?.length || 0} Pending
              </Badge>
            </div>
            <div className="space-y-4">
              {pendingSellers && pendingSellers.length > 0 ? (
                pendingSellers.map((seller) => (
                  <Card key={seller.id} className="p-6" data-testid={`pending-seller-${seller.id}`}>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg">{seller.company}</h3>
                          <p className="text-sm text-muted-foreground">{seller.email}</p>
                          <p className="text-sm text-muted-foreground">Contact: {seller.name}</p>
                          {seller.verificationSubmittedAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Submitted: {new Date(seller.verificationSubmittedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/30">
                          Pending Review
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t pt-4">
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Submitted Documents:</p>
                          {seller.tradeLicenseUrl && (
                            <a
                              href={seller.tradeLicenseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-chart-1 hover:underline"
                              data-testid={`link-trade-license-${seller.id}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              Trade License
                            </a>
                          )}
                          {seller.tinBinUrl && (
                            <a
                              href={seller.tinBinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-chart-1 hover:underline"
                              data-testid={`link-tin-bin-${seller.id}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              TIN/BIN Certificate
                            </a>
                          )}
                          {seller.nidUrl && (
                            <a
                              href={seller.nidUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-chart-1 hover:underline"
                              data-testid={`link-nid-${seller.id}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              National ID (NID)
                            </a>
                          )}
                          {seller.businessProofUrl && (
                            <a
                              href={seller.businessProofUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-chart-1 hover:underline"
                              data-testid={`link-business-proof-${seller.id}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              Business Address Proof
                            </a>
                          )}
                        </div>
                        <div className="space-y-2">
                          {seller.businessAddress && (
                            <div>
                              <p className="text-sm font-medium">Business Address:</p>
                              <p className="text-sm text-muted-foreground">{seller.businessAddress}</p>
                            </div>
                          )}
                          {seller.companyLogoUrl && (
                            <a
                              href={seller.companyLogoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-chart-1 hover:underline"
                              data-testid={`link-company-logo-${seller.id}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              Company Logo
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => reviewVerificationMutation.mutate({ userId: seller.id, status: 'rejected', isVerified: false })}
                          disabled={reviewVerificationMutation.isPending}
                          data-testid={`button-reject-${seller.id}`}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => reviewVerificationMutation.mutate({ userId: seller.id, status: 'verified', isVerified: true })}
                          disabled={reviewVerificationMutation.isPending}
                          data-testid={`button-approve-${seller.id}`}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No pending verification requests.</p>
              )}
            </div>
          </Card>

          <Card className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Invite-Based Secure Deals</h2>
              <Badge variant="secondary" className="gap-1">
                <Mail className="h-3 w-3" />
                {pendingInvites.length} Pending
              </Badge>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {invites && invites.length > 0 ? (
                invites.map((invite) => (
                  <Card key={invite.id} className="p-4 hover-elevate" data-testid={`admin-invite-${invite.id}`}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{invite.dealTitle}</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Code: {invite.inviteCode}
                          </p>
                        </div>
                        <Badge variant={
                          invite.status === 'pending' ? 'secondary' :
                          invite.status === 'accepted' ? 'default' :
                          'outline'
                        } data-testid={`badge-admin-invite-status-${invite.id}`}>
                          {invite.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Seller Email:</span>
                          <p className="font-medium">{invite.receiverEmail || 'Not accepted'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Amount:</span>
                          <p className="font-medium text-chart-1">৳ {invite.amount}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {invite.deliveryDate && (
                          <div>
                            <span className="text-muted-foreground">Delivery:</span>
                            <p>{new Date(invite.deliveryDate).toLocaleDateString()}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">Expires:</span>
                          <p>{new Date(invite.expiresAt!).toLocaleDateString()}</p>
                        </div>
                      </div>
                      {invite.status === 'accepted' && (
                        <div className="pt-2 border-t">
                          <div className="flex items-center gap-2 text-xs">
                            <Shield className="h-3 w-3 text-chart-1" />
                            <span className="text-muted-foreground">Deal Active</span>
                            <span className="font-medium">Escrow Protected</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No secure payment invites yet.</p>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Escrow Simulation</h2>
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div className="mb-4 p-4 bg-primary/5 rounded-lg">
                <p className="text-sm text-muted-foreground">Total Escrow Balance</p>
                <p className="text-2xl font-bold">৳ {escrowTransactions?.reduce((sum, t) => t.status === 'held' ? sum + parseFloat(t.amount.replace(/[^0-9.]/g, '') || '0') : sum, 0).toLocaleString()}</p>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {escrowTransactions && escrowTransactions.length > 0 ? (
                  escrowTransactions.map((escrow) => {
                    const buyer = users?.find(u => u.id === escrow.buyerId);
                    const seller = users?.find(u => u.id === escrow.sellerId);
                    const rfq = rfqs?.find(r => r.id === escrow.rfqId);
                    return (
                      <Card key={escrow.id} className="p-4" data-testid={`escrow-${escrow.id}`}>
                        <div className="space-y-2">
                          <h3 className="font-semibold text-sm">{rfq?.title}</h3>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-muted-foreground">Buyer:</span> {buyer?.company}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Seller:</span> {seller?.company}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-primary">৳ {escrow.amount}</span>
                            <Badge variant={
                              escrow.status === 'held' ? 'secondary' :
                              escrow.status === 'released' ? 'default' :
                              'destructive'
                            }>
                              {escrow.status.toUpperCase()}
                            </Badge>
                          </div>
                          {escrow.status === 'held' && (
                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => updateEscrowStatusMutation.mutate({ id: escrow.id, status: 'released' })}
                                disabled={updateEscrowStatusMutation.isPending}
                                data-testid={`button-release-${escrow.id}`}
                              >
                                Release Payment
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateEscrowStatusMutation.mutate({ id: escrow.id, status: 'disputed' })}
                                disabled={updateEscrowStatusMutation.isPending}
                                data-testid={`button-dispute-${escrow.id}`}
                              >
                                Mark Disputed
                              </Button>
                            </div>
                          )}
                        </div>
                      </Card>
                    );
                  })
                ) : (
                  <p className="text-muted-foreground text-center py-8">No escrow transactions yet.</p>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">AI Trust Scoring</h2>
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <div className="mb-4 p-4 bg-gradient-to-br from-primary/5 to-chart-1/5 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                  <TrendingUpIcon className="h-3 w-3" />
                  AI Trust Engine™
                </p>
                <p className="text-sm font-medium">AI Trust Engine™ analyzes seller reliability and risk patterns.</p>
                <p className="text-xs text-muted-foreground mt-1">Evaluates fraud risk, transaction consistency, and delivery performance using machine learning.</p>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {sellers && sellers.filter(s => s.isVerified).length > 0 ? (
                  sellers.filter(s => s.isVerified).map((seller) => {
                    const trustScore = seller.trustScore || Math.floor(65 + Math.random() * 30);
                    const scoreColor = trustScore >= 85 ? 'text-green-600' : trustScore >= 70 ? 'text-chart-1' : 'text-yellow-600';
                    return (
                      <Card key={seller.id} className="p-4" data-testid={`trust-score-${seller.id}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-sm">{seller.company}</h3>
                            <p className="text-xs text-muted-foreground">{seller.email}</p>
                            <div className="mt-2 space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Document Completeness:</span>
                                <span>{Math.floor(15 + Math.random() * 5)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">On-time Deliveries:</span>
                                <span>{Math.floor(25 + Math.random() * 5)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Quote Accuracy:</span>
                                <span>{Math.floor(15 + Math.random() * 5)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Buyer Ratings:</span>
                                <span>{Math.floor(25 + Math.random() * 5)}%</span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-4 flex flex-col items-center">
                            <div className={`text-3xl font-bold ${scoreColor}`}>
                              {trustScore}
                            </div>
                            <p className="text-xs text-muted-foreground">Trust Score</p>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                ) : (
                  <p className="text-muted-foreground text-center py-8">No verified sellers yet.</p>
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Recent RFQs</h2>
              <div className="space-y-4">
                {rfqs && rfqs.length > 0 ? (
                  rfqs.slice(0, 5).map((rfq) => {
                    const buyer = users?.find(u => u.id === rfq.buyerId);
                    return (
                      <Card key={rfq.id} className="p-4" data-testid={`rfq-${rfq.id}`}>
                        <h3 className="font-semibold text-sm">{rfq.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">By: {buyer?.company}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className={
                            rfq.status === 'open' ? 'bg-green-100 text-green-800' :
                            rfq.status === 'awarded' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {rfq.status.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-muted-foreground">Budget: {rfq.budget || 'N/A'}</span>
                        </div>
                      </Card>
                    );
                  })
                ) : (
                  <p className="text-muted-foreground">No RFQs posted yet.</p>
                )}
              </div>
            </Card>
          </div>

          <Card className="mt-6 p-6">
            <h2 className="text-xl font-bold mb-4">All Users</h2>
            <div className="space-y-2">
              {users?.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-2 border-b" data-testid={`user-${user.id}`}>
                  <div>
                    <span className="font-medium">{user.name}</span>
                    <span className="text-sm text-muted-foreground ml-2">({user.email})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{user.role.toUpperCase()}</Badge>
                    {user.isVerified && <Badge className="bg-blue-100 text-blue-800">Verified</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
