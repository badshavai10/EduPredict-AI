import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { SmoothScrollProvider } from '@/components/providers/smooth-scroll-provider';
import { CommandPalette } from '@/components/command/command-palette';
import { ShortcutsOverlay } from '@/components/command/shortcuts-overlay';
import { OnboardingTour } from '@/components/onboarding/onboarding-tour';
import './globals.css';

export const metadata: Metadata = {
  title: 'EduPredict AI — Analytics Platform',
  description:
    'AI-Based Early Student Performance Prediction and Personalized Academic Recommendation System Using Machine Learning',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
        <SmoothScrollProvider>
          {children}
        </SmoothScrollProvider>
        <CommandPalette />
        <ShortcutsOverlay />
        <OnboardingTour />
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}
