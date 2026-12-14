import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EduTranslate • AI-Powered Academic Translation & Faculty Verification Platform',
  description: 'Regional language translation platform for first-year engineering students with faculty verification and technical precision preservation.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
        {children}
      </body>
    </html>
  );
}
