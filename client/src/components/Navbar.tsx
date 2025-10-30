import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { t, language, toggleLanguage } = useLanguage();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', label: t.nav.home },
    { path: '/about', label: t.nav.about },
    { path: '/how-it-works', label: t.nav.howItWorks },
    { path: '/contact', label: t.nav.contact },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <a className="flex items-center space-x-2 hover-elevate active-elevate-2 px-2 py-1 rounded-md" data-testid="link-home">
              <div className="text-2xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                Securely
              </div>
            </a>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link key={link.path} href={link.path}>
                <a
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 ${
                    location === link.path
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground'
                  }`}
                  data-testid={`link-${link.label.toLowerCase().replace(' ', '-')}`}
                >
                  {link.label}
                </a>
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="font-medium"
              data-testid="button-language-toggle"
            >
              {language === 'en' ? 'বাং' : 'EN'}
            </Button>
            <Link href="/login">
              <a>
                <Button variant="ghost" size="sm" data-testid="button-login">
                  {t.nav.login}
                </Button>
              </a>
            </Link>
            <Link href="/signup">
              <a>
                <Button size="sm" data-testid="button-signup">
                  {t.nav.signup}
                </Button>
              </a>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2 border-t">
            {navLinks.map((link) => (
              <Link key={link.path} href={link.path}>
                <a
                  className={`block px-4 py-2 rounded-md text-sm font-medium hover-elevate active-elevate-2 ${
                    location === link.path
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              </Link>
            ))}
            <div className="flex items-center space-x-2 px-4 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLanguage}
                className="flex-1"
              >
                {language === 'en' ? 'বাংলা' : 'English'}
              </Button>
              <Link href="/login">
                <a className="flex-1">
                  <Button variant="ghost" size="sm" className="w-full">
                    {t.nav.login}
                  </Button>
                </a>
              </Link>
              <Link href="/signup">
                <a className="flex-1">
                  <Button size="sm" className="w-full">
                    {t.nav.signup}
                  </Button>
                </a>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
