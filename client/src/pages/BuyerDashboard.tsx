import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Package, AlertCircle } from 'lucide-react';

export default function BuyerDashboard() {
  // TODO: remove mock functionality
  const stats = [
    { label: 'Total RFQs Posted', value: '12', icon: FileText },
    { label: 'Successful Deals', value: '8', icon: Package },
    { label: 'Pending Disputes', value: '1', icon: AlertCircle },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold mb-8">Buyer Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6" data-testid={`stat-${index}`}>
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="h-8 w-8 text-primary" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-24" data-testid="button-post-rfq">
              <FileText className="mr-2 h-5 w-5" />
              Post New Requirement
            </Button>
            <Button variant="outline" className="h-24" data-testid="button-my-rfqs">
              <Package className="mr-2 h-5 w-5" />
              My RFQs
            </Button>
            <Button variant="outline" className="h-24" data-testid="button-my-orders">
              <Package className="mr-2 h-5 w-5" />
              My Orders
            </Button>
          </div>

          <Card className="mt-8 p-6">
            <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
            <p className="text-muted-foreground">Full dashboard functionality coming soon...</p>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
