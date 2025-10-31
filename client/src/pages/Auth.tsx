import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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

export default function Auth() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(location === '/login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    company: '',
    role: 'buyer',
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/login', data);
      return await response.json() as SafeUser;
    },
    onSuccess: (user) => {
      login(user);
      toast({
        title: 'Login Successful',
        description: `Welcome back, ${user.name}!`,
      });
      
      if (user.role === 'buyer') {
        setLocation('/buyer/dashboard');
      } else if (user.role === 'seller') {
        setLocation('/seller/dashboard');
      } else {
        setLocation('/admin/dashboard');
      }
    },
    onError: () => {
      toast({
        title: 'Login Failed',
        description: 'Invalid email or password',
        variant: 'destructive',
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest('POST', '/api/auth/register', data);
      return await response.json() as SafeUser;
    },
    onSuccess: (user) => {
      login(user);
      toast({
        title: 'Account Created',
        description: 'Welcome to Securely!',
      });
      
      if (user.role === 'buyer') {
        setLocation('/buyer/dashboard');
      } else if (user.role === 'seller') {
        setLocation('/seller/dashboard');
      } else {
        setLocation('/admin/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: 'Registration Failed',
        description: error.message || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      loginMutation.mutate({
        email: formData.email,
        password: formData.password,
      });
    } else {
      registerMutation.mutate(formData);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-16 bg-muted/30">
        <Card className="w-full max-w-md p-8 mx-4">
          <h1 className="text-2xl font-bold mb-6 text-center">
            {isLogin ? t.auth.login : t.auth.signup}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="name">{t.auth.name}</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required={!isLogin}
                    data-testid="input-name"
                  />
                </div>
                <div>
                  <Label htmlFor="company">{t.auth.company}</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    required={!isLogin}
                    data-testid="input-company"
                  />
                </div>
                <div>
                  <Label htmlFor="role">{t.auth.role}</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger data-testid="select-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buyer">{t.auth.buyer}</SelectItem>
                      <SelectItem value="seller">{t.auth.seller}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="email">{t.auth.email}</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="input-email"
              />
            </div>

            <div>
              <Label htmlFor="password">{t.auth.password}</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                data-testid="input-password"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              data-testid="button-submit"
              disabled={loginMutation.isPending || registerMutation.isPending}
            >
              {loginMutation.isPending || registerMutation.isPending
                ? 'Please wait...'
                : isLogin
                ? t.auth.loginButton
                : t.auth.signupButton}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline"
              data-testid="button-toggle-auth"
            >
              {isLogin ? t.auth.switchToSignup : t.auth.switchToLogin}
            </button>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
