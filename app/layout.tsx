import type { Metadata } from "next";
import WarmUp from "./components/WarmUp";
import "./globals.css";

export const metadata: Metadata = {
  title: "Franklin Huynh | Product Designer",
  description:
    "5+ years design experience in e-commerce + consumer facing roles for iOS, Android, and Web across mobile, tablet, desktop devices.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="font-sans">
      <head>
        {/* Fetch the font right away instead of after the styles, so text doesn't change shape */}
        <link rel="preload" href="/fonts/AnthropicSans-Roman-Web.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        {children}
        <WarmUp />
      </body>
    </html>
  );
}
