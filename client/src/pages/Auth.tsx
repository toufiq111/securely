import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Auth() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    company: '',
    role: 'buyer',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(isLogin ? 'Login:' : 'Signup:', formData);
    
    toast({
      title: isLogin ? 'Login Successful' : 'Account Created',
      description: isLogin ? 'Welcome back!' : 'Please check your email to verify your account.',
    });

    // TODO: remove mock functionality - simulate redirect to dashboard
    setTimeout(() => {
      if (formData.role === 'buyer') {
        setLocation('/buyer/dashboard');
      } else if (formData.role === 'seller') {
        setLocation('/seller/dashboard');
      } else {
        setLocation('/admin/dashboard');
      }
    }, 1500);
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

            <Button type="submit" className="w-full" data-testid="button-submit">
              {isLogin ? t.auth.loginButton : t.auth.signupButton}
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
