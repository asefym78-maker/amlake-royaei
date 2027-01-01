import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "املاک رویایی | کاتالوگ املاک",
  description: "فهرست آنلاین املاک موجود املاک رویایی",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/logo.webp" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
