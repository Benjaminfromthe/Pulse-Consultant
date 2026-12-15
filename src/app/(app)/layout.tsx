import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import '../globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { AuthSessionProvider } from '@/components/auth/AuthSessionProvider';
import OrganizationJsonLd from '@/components/seo/OrganizationJsonLd';
import Analytics from '@/components/analytics/Analytics';
import InteractiveBackground from '@/components/ui/InteractiveBackground';
import CardSpotlight from '@/components/ui/CardSpotlight';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { themeInitScript } from '@/components/theme/themeScript';

const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://pulseconsultant.com';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const siteTitle =
  'Pulse Consultant | Strategy. Capital. Growth.';
const siteDescription =
  'Independent Banking & Corporate Finance Strategy Advisor. Advisory across bank strategy transformation, corporate finance transactions, capital mobilization, and business development for institutional clients.';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: siteTitle,
    template: '%s | Pulse Consultant',
  },
  description: siteDescription,
  keywords: [
    'banking strategy advisory',
    'corporate finance advisor',
    'transaction advisory',
    'capital mobilization',
    'DFI advisory',
    'independent banking advisor',
    'investment advisory Africa',
    'corporate finance Nigeria',
  ],
  authors: [{ name: 'Pulse Consultant' }],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: baseUrl,
    siteName: 'Pulse Consultant',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
    languages: { en: '/', fr: '/' },
  },
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={jakarta.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Applies the stored/preferred theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <AuthSessionProvider>
              <InteractiveBackground />
              <CardSpotlight />
              <Header />
              <main className="flex-1 flex flex-col relative z-10 w-full pt-16 bg-transparent">{children}</main>
              <Footer />
              <WhatsAppButton />
            </AuthSessionProvider>
          </NextIntlClientProvider>
          <OrganizationJsonLd />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
