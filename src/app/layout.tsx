import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'TimeLoom — Autonomous Milestone Escrow & ERC-4337 Gas Abstraction',
  description: 'Milestone-based Ethereum escrow with auto-release deadlines and sponsored freelancer transactions for Road to Devcon IIITN Edition.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#080B11] text-gray-100 min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
