import type { Metadata, Viewport } from 'next';
import { DM_Sans, Oswald } from 'next/font/google';

import { Suspense } from 'react';

const oswald = Oswald({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--font-oswald',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dm-sans',
});

import { SiteHeader } from '@/components/layout/SiteHeader';
import { AppProviders } from './providers';
import './globals.css';


export const metadata: Metadata = {
  title: {
    default: 'NNNews',
    template: '%s | NNNews',
  },
  description:
    'Search, filter and personalise news from The Guardian, The New York Times and BBC News in one feed.',
  applicationName: 'NNNews',
  icons: {
    icon: '/img/logo.png',
    shortcut: '/img/logo.png',
    apple: '/img/logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#c01722',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${oswald.variable} ${dmSans.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-contrast"
        >
          Skip to content
        </a>
        <AppProviders>
          <Suspense fallback={null}>
            <SiteHeader />
          </Suspense>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
