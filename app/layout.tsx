import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'UlasPintar — Smart Review System by Alfaris Solution',
    template: '%s | UlasPintar',
  },
  description:
    'Sistem ulasan pintar berbasis QR code untuk membantu bisnis meningkatkan rating Google Maps dan menampung masukan pelanggan dengan mudah. By Alfaris Solution.',
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'UlasPintar — Smart Review System',
    description:
      'Tingkatkan rating Google Maps bisnis Anda dengan mudah bersama UlasPintar by Alfaris Solution.',
    images: ['/logo-ulaspintar.jpg'],
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>{children}</body>
    </html>
  );
}