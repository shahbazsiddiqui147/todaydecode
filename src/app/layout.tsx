import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import { SITE_URL } from "@/lib/seo";
import { ClientLayout } from "@/components/layout/client-layout";
import { PreviewBanner } from "@/components/ui/PreviewBanner";
import {
  fetchShellCategories,
  fetchShellMetrics,
  fetchHighestRiskAlert,
  fetchHeaderNavigation,
  fetchSideNavigation,
  fetchSiteSettings
} from "@/lib/fetchers";

import { Footer } from "@/components/layout/footer";
import { AdScripts } from "@/components/monetization/AdScripts";

// Public chrome reads live CMS data. Render at request time so a Docker/Coolify
// image build without database access cannot freeze empty navigation or settings.
export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Today Decode — Global Strategic Analysis & Geopolitical Risk",
  description: "Strategic analysis of Geopolitics, Economy, Security, and Global Shifts.",
};

async function ShellDataWrapper({ children }: { children: React.ReactNode }) {
  const [categories, metrics, highestRiskAlert, headerNav, sideNav, settings] = await Promise.all([
    fetchShellCategories(),
    fetchShellMetrics(),
    fetchHighestRiskAlert(),
    fetchHeaderNavigation(),
    fetchSideNavigation(),
    fetchSiteSettings()
  ]);

  return (
    <ClientLayout
      isMaintenanceMode={settings.maintenanceMode}
      initialCategories={categories}
      initialMetrics={metrics}
      initialAlert={highestRiskAlert as any}
      headerNavigation={headerNav}
      sideNavigation={sideNav}
      footer={<Footer />}
    >
      {children}
    </ClientLayout>
  );
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <AdScripts />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            forcedTheme="dark"
            disableTransitionOnChange
          >
            <ShellDataWrapper>
              {children}
            </ShellDataWrapper>
            <PreviewBanner />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
