import type { Metadata } from 'next';
import { JetBrains_Mono, Syne } from 'next/font/google';
import Script from 'next/script';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import { FAQS } from '@/lib/constants';
import './globals.css';

const jetbrainsMono = JetBrains_Mono( {
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
} );

const syne = Syne( {
  subsets: ['latin'],
  weight: ['400', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
} );

export const metadata: Metadata = {
  title: {
    default: 'Regex Whisperer — AI Regex Generator, Visualizer & Tester',
    template: '%s | Regex Whisperer',
  },
  description:
    'Convert plain English to regex instantly with our free AI regex generator. Build, test, and understand patterns with live examples and explanations.',
  keywords: 'regex generator, regex builder, regex tester, convert text to regex',
  metadataBase: new URL( 'https://regex-whisperer.vercel.app' ),
  alternates: { canonical: '/' },
  verification: { google: '6s1zvqQYarzATN68TYLQqk3G5xtx7d1tt7gGzm4aWzE' },
  openGraph: {
    title: 'Regex Generator from Text (Free) – AI Regex Builder & Tester Online',
    description:
      'Convert plain English to regex instantly with our free AI regex generator. Build, test, and understand patterns with live examples and explanations.',
    url: 'https://regex-whisperer.vercel.app',
    siteName: 'Regex Whisperer',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Regex Generator from Text (Free) – AI Regex Builder & Tester Online',
    description:
      'Convert plain English to regex instantly with our free AI regex generator. Build, test, and understand patterns with live examples and explanations.',
  },
};

const webAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Regex Whisperer',
  description:
    'AI-powered regex generator that converts plain English descriptions into regular expressions with live testing and visual breakdown.',
  applicationCategory: 'DeveloperTool',
  operatingSystem: 'Web',
  url: 'https://regex-whisperer.vercel.app',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

// Derived from FAQS constant — single source of truth
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map( ( { q, a } ) => ( {
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  } ) ),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Regex Generator', item: 'https://regex-whisperer.vercel.app/' },
    { '@type': 'ListItem', position: 2, name: 'Visualizer', item: 'https://regex-whisperer.vercel.app/visualizer' },
    { '@type': 'ListItem', position: 3, name: 'Explain', item: 'https://regex-whisperer.vercel.app/explain' },
    { '@type': 'ListItem', position: 4, name: 'Diff', item: 'https://regex-whisperer.vercel.app/diff' },
    { '@type': 'ListItem', position: 5, name: 'Library', item: 'https://regex-whisperer.vercel.app/library' },
    { '@type': 'ListItem', position: 6, name: 'Cheatsheet', item: 'https://regex-whisperer.vercel.app/cheatsheet' },
  ],
};

export default function RootLayout( { children }: Readonly<{ children: React.ReactNode }> ) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${syne.variable}`} suppressHydrationWarning>
      <head>
        {/* No-flash theme init — runs before React hydrates */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=localStorage.getItem('theme');var d=document.documentElement;if(s==='dark'||s==='light'){d.setAttribute('data-theme',s);}else if(window.matchMedia('(prefers-color-scheme: dark)').matches){d.setAttribute('data-theme','dark');}else{d.setAttribute('data-theme','light');}})();`,
          }}
        />
        <Script
          id="schema-webapp"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify( webAppSchema ) }}
        />
        <Script
          id="schema-faq"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify( faqSchema ) }}
        />
        <Script
          id="schema-breadcrumb"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify( breadcrumbSchema ) }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-L1CDLK4LMG"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-L1CDLK4LMG');`}
        </Script>
      </head>
      <body className="min-h-screen overflow-x-hidden flex flex-col" style={{ fontFamily: 'var(--font-jetbrains, monospace)' }}>
        <div className="max-w-300 mx-auto w-full px-3 sm:px-4 pt-4">
          <Header />
        </div>
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <KeyboardShortcuts />
      </body>
    </html>
  );
}

