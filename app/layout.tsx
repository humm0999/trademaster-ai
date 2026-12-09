import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  DM_Sans,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TRADEMASTER AI — Indian Stock Market Analysis & Paper Trading',
  description:
    'Indian stock market analysis, pre-market scanner, options chain, rule-based intraday signals, risk management, and paper trading assistant with Marathi and English support.',
  openGraph: {
    title: 'TRADEMASTER AI — Indian Stock Market Analysis & Paper Trading',
    description:
      'Indian stock market analysis, pre-market scanner, options chain, rule-based intraday signals, risk management, and paper trading assistant with Marathi and English support.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TRADEMASTER AI — Indian Stock Market Analysis & Paper Trading',
    description:
      'Indian stock market analysis, pre-market scanner, options chain, rule-based intraday signals, risk management, and paper trading assistant with Marathi and English support.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakarta.variable} ${dmSans.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[var(--tm-canvas)] text-[var(--tm-text)] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
