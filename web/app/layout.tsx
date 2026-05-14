import type { Metadata } from 'next';
import './globals.css';
import Nav from '../components/Nav';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'AgriAI — Your 24/7 AI Agronomist',
  description: 'AI-powered crop disease detection and yield prediction for 500M Indian smallholder farmers. GPT-4o vision + on-device TFLite + voice output.',
  keywords: 'agriculture AI, crop disease detection, yield prediction, Indian farmers, smart farming',
  openGraph: {
    title: 'AgriAI — Your 24/7 AI Agronomist',
    description: 'Real-time crop disease detection and yield prediction powered by GPT-4o vision and on-device ML.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-bg text-[#f0fdf4] antialiased overflow-x-hidden">
        <div className="noise" />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
