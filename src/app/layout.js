import './globals.css';
import { CartProvider } from '@/context/CartContext';
import StoreShell from '@/components/StoreShell';

export const metadata = {
  title: "Mini's Find — Contemporary Indian Ethnic & Festive Wear For Women",
  description:
    'Curated Silk Sarees, Kurta Sets, Lehengas & Wedding Occasion Wear crafted with timeless Indian artistry. Pan-India express shipping.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Playfair+Display:ital,wght@0,500;0,600;0,700&family=Poppins:wght@300;400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-sans bg-white text-gray-900 antialiased selection:bg-[#7C1D35] selection:text-white">
        <CartProvider>
          <StoreShell>{children}</StoreShell>
        </CartProvider>
      </body>
    </html>
  );
}
