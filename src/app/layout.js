import './globals.css';
import { CartProvider } from '@/context/CartContext';
import StoreShell from '@/components/StoreShell';

export const metadata = {
  title: "Mini's Find — Contemporary Indian Ethnic & Festive Wear For Women",
  description:
    'Shop designer kurtis, 3-piece suit sets, organza sarees, flared ethnic dresses, and churidars. Handcrafted from pure mulmul cotton & Chanderi silk with deep pockets.',
  keywords: "Mini's Find, Libas, kurtis, suit sets, sarees, ethnic dresses, churidars, leggings, Indian wear for women",
  icons: {
    icon: '/images/logo.png',
    shortcut: '/images/logo.png',
    apple: '/images/logo.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Pacifico&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,400&family=Poppins:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-gray-900 font-sans selection:bg-brand-accent selection:text-white">
        <CartProvider>
          <StoreShell>{children}</StoreShell>
        </CartProvider>
      </body>
    </html>
  );
}
