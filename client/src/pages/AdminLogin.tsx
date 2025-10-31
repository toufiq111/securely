import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Lock, Mail } from 'lucide-react';

type SafeUser = Omit<{
  id: string;
  email: string;
  password: string;
  name: string;
  company: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
}, 'password'>;

export default function AdminLogin() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/login', data);
      return await response.json() as SafeUser;
    },
    onSuccess: (user) => {
      if (user.role !== 'admin') {
        toast({
          title: 'Access Denied',
          description: 'Only administrators can access this portal',
          variant: 'destructive',
        });
        return;
      }
      
      login(user);
      toast({
        title: 'Admin Access Granted',
        description: `Welcome, ${user.name}`,
      });
      setLocation('/admin/dashboard');
    },
    onError: () => {
      toast({
        title: 'Authentication Failed',
        description: 'Invalid administrator credentials',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(formData);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <Card className="w-full max-w-md p-8 mx-4 border-primary/20 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-primary/10 rounded-full mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Admin Portal</h1>
          <p className="text-sm text-muted-foreground">Securely Bangladesh</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Administrator Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@securelybd.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              data-testid="input-admin-email"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Administrator Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              data-testid="input-admin-password"
              className="h-11"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-11"
            disabled={loginMutation.isPending}
            data-testid="button-admin-login"
          >
            {loginMutation.isPending ? 'Authenticating...' : 'Access Admin Dashboard'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Restricted access for authorized administrators only
          </p>
        </div>
      </Card>
    </div>
  );
}
