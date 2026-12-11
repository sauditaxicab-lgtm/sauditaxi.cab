"use client";

import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingContactButton } from '@/components/ui/FloatingContactButton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isLandingPage = pathname?.startsWith('/lp');
  const isArabic = pathname === '/ar' || pathname?.startsWith('/ar/');
  const isDocument = pathname?.startsWith('/trip/') || pathname?.startsWith('/driver/') || pathname?.startsWith('/invoice/');

  if (isAdmin || isLandingPage || isDocument || isArabic) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen relative">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <FloatingContactButton />
    </div>
  );
}
