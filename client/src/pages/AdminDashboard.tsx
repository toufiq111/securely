import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, TrendingUp, FileText, CheckCircle } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { User, Rfq, Quotation } from '@shared/schema';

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

  const buyers = users?.filter(u => u.role === 'buyer') || [];
  const sellers = users?.filter(u => u.role === 'seller') || [];
  const verifiedSellers = sellers.filter(s => s.isVerified);
  const awardedRfqs = rfqs?.filter(r => r.status === 'awarded') || [];

  const stats = [
    { label: 'Total Users', value: users?.length || 0, icon: Users, trend: `${buyers.length} Buyers, ${sellers.length} Sellers` },
    { label: 'Total RFQs', value: rfqs?.length || 0, icon: FileText, trend: `${awardedRfqs.length} Awarded` },
    { label: 'Total Quotations', value: quotations?.length || 0, icon: TrendingUp, trend: 'Active marketplace' },
    { label: 'Verified Sellers', value: verifiedSellers.length, icon: CheckCircle, trend: `${sellers.length - verifiedSellers.length} Pending` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Seller Verification Management</h2>
              <div className="space-y-4">
                {sellers.length > 0 ? (
                  sellers.map((seller) => (
                    <Card key={seller.id} className="p-4" data-testid={`seller-${seller.id}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{seller.company}</h3>
                          <p className="text-sm text-muted-foreground">{seller.email}</p>
                          <p className="text-xs text-muted-foreground mt-1">Contact: {seller.name}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {seller.isVerified ? (
                            <>
                              <Badge variant="outline" className="bg-green-100 text-green-800">Verified</Badge>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => toggleVerificationMutation.mutate({ userId: seller.id, isVerified: false })}
                                disabled={toggleVerificationMutation.isPending}
                                data-testid={`button-unverify-${seller.id}`}
                              >
                                Revoke
                              </Button>
                            </>
                          ) : (
                            <>
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Pending</Badge>
                              <Button
                                size="sm"
                                onClick={() => toggleVerificationMutation.mutate({ userId: seller.id, isVerified: true })}
                                disabled={toggleVerificationMutation.isPending}
                                data-testid={`button-verify-${seller.id}`}
                              >
                                Verify
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground">No sellers registered yet.</p>
                )}
              </div>
            </Card>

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
