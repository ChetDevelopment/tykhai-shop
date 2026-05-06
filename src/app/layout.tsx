import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import Providers from "@/components/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SaaS Pro - Production-Ready SaaS Boilerplate",
  description: "A secure, scalable, multi-tenant SaaS boilerplate ready for production deployment",
  keywords: ["SaaS", "boilerplate", "Next.js", "TypeScript", "multi-tenant"],
  authors: [{ name: "SaaS Pro" }],
  openGraph: {
    title: "SaaS Pro - Production-Ready SaaS Boilerplate",
    description: "A secure, scalable, multi-tenant SaaS boilerplate",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
