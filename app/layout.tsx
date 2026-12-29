import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Nav from './_components/Nav';
import Footer from './_components/Footer';
import { RegisterModalProvider } from './_components/RegisterModalContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  title: 'AWS Student Community Day & Builder Group — University of Layyah 2026',
  description:
    "South Punjab's premier student-led AWS Cloud & AI community at the University of Layyah. Expert-led cloud sessions, hands-on labs, industry networking, and verified digital event passes.",
  keywords: [
    'AWS Student Builder Group',
    'University of Layyah',
    'AWS Community Day Layyah',
    'Cloud Computing Pakistan',
    'South Punjab Tech Conference',
    'Amazon Web Services',
    'Generative AI',
    'Serverless',
  ],
  openGraph: {
    type: 'website',
    title: 'AWS Student Builder Group — University of Layyah 2026',
    description:
      "South Punjab's premier student-led AWS Cloud & AI community at the University of Layyah. Register online for workshops & Community Day.",
    siteName: 'AWS Student Builder Group — University of Layyah',
    locale: 'en_PK',
  },
  icons: {
    icon: [
      { url: '/favicon.svg?v=2', type: 'image/svg+xml' },
      { url: '/icon.png?v=2', type: 'image/png', sizes: '512x512' },
      { url: '/favicon.ico?v=2', sizes: '32x32' },
    ],
    shortcut: '/favicon.ico?v=2',
    apple: '/apple-touch-icon.png?v=2',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'AWS Student Builder Group — University of Layyah',
    alternateName: 'AWS SBG University of Layyah',
    description:
      'Official chapter of the global AWS Student Builder Group network at the University of Layyah, South Punjab, Pakistan. Focused on Cloud Computing, Generative AI, Serverless Development, and Cloud Security.',
    url: 'https://awsbuilderlayyah-kappa.vercel.app',
    email: 'infosachalsultan@gmail.com',
    telephone: '+923440442160',
    foundingLocation: {
      '@type': 'Place',
      name: 'University of Layyah, Layyah, Punjab, Pakistan',
    },
  };

  return (
    <html lang="en" className={`h-full ${inter.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body className="min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-white text-[#111115]">
        <RegisterModalProvider>
          <Nav />
          <main className="flex-1 w-full min-w-0">{children}</main>
          <Footer />
        </RegisterModalProvider>
      </body>
    </html>
  );
}
