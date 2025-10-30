import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  // TODO: remove mock functionality - simulated metrics
  const stats = [
    { label: 'Total Users', value: '2,700', icon: Users, trend: '+12%' },
    { label: 'Total Transactions', value: '850', icon: TrendingUp, trend: '+8%' },
    { label: 'Monthly Revenue', value: '$30,000', icon: DollarSign, trend: '+15%' },
    { label: 'Active Disputes', value: '3', icon: AlertCircle, trend: '-2' },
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
                  <span className="text-xs text-primary font-semibold">{stat.trend}</span>
                </div>
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Button className="h-24" data-testid="button-manage-users">
              <Users className="mr-2 h-5 w-5" />
              Manage Users
            </Button>
            <Button variant="outline" className="h-24" data-testid="button-manage-disputes">
              <AlertCircle className="mr-2 h-5 w-5" />
              Manage Disputes
            </Button>
            <Button variant="outline" className="h-24" data-testid="button-analytics">
              <TrendingUp className="mr-2 h-5 w-5" />
              Platform Analytics
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">User Growth</h2>
              <div className="h-64 bg-muted/50 rounded-md flex items-center justify-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground" />
              </div>
            </Card>
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Revenue Overview</h2>
              <div className="h-64 bg-muted/50 rounded-md flex items-center justify-center">
                <DollarSign className="h-12 w-12 text-muted-foreground" />
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
