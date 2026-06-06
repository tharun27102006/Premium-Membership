import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Membership Upgrade",
  description: "Glassmorphism subscription upgrade flow for video watch tiers.",
  metadataBase: new URL("https://premium-membership.vercel.app")
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
