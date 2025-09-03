import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from 'next-auth/react';
import { auth } from '@/lib/auth';
import { CartProvider } from '@/lib/contexts/CartContext';
import ClientLayoutWrapper from '@/components/layout/ClientLayoutWrapper';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MVCommerce - Your Trusted Online Marketplace",
  description: "Quality products with fast, reliable cash-on-delivery service",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let session = null;
  try {
    session = await auth();
  } catch (error) {
    console.warn('Session authentication failed:', error instanceof Error ? error.message : 'Unknown error');
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
      >
        <SessionProvider session={session}>
          <CartProvider>
            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
