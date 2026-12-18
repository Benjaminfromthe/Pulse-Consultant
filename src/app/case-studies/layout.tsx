import type { Metadata } from 'next';
import '../globals.css';
import { fontClassNames } from '@/lib/fonts';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { themeInitScript } from '@/components/theme/themeScript';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://pulseconsultant.com'),
};

// /case-studies lives outside the (app) group; give it the same font, globals,
// and Light/Dark theme shell so stored preferences never stop applying here.
export default function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontClassNames} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[#F5F3EE] text-on-surface">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
