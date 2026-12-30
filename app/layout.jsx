import localFont from 'next/font/local';
import './globals.css';

const cormorant = localFont({ src: './fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500', variable: '--font-cormorant' });
const montserrat = localFont({ src: './fonts/montserrat-latin-wght-normal.woff2', weight: '100 900', variable: '--font-montserrat' });

export const metadata = {
  title: 'Red Room | Restaurant, Botswana',
  description: 'Red Room is a restaurant in Botswana. See the menu, opening hours and location, and request a table by WhatsApp.',
};
export const viewport = { themeColor: '#93272c' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
