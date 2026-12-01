import { AuthProvider } from "@/components/auth/AuthContext";
import { LocationProvider } from "@/components/location/LocationContext";
import { MyPlacesProvider } from "@/components/location/MyPlacesContext";
import { MotionProvider } from "@/components/motion/Reveal";
import type { Metadata, Viewport } from "next";
import { Archivo, Public_Sans } from "next/font/google";
import { ApprovalProvider } from "@/components/approval/ApprovalContext";
import { ShortlistProvider } from "@/components/shortlist/ShortlistContext";
import { BottomNav } from "@/components/nav/BottomNav";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { IS_DEMO, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Next.js downloads these fonts at build time and serves them from our own site.
// Why each one: see "Type" in DESIGN.md.
const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Honest Rent: find apartments by real monthly cost",
    template: "%s · Honest Rent",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Link previews when someone shares Honest Rent in a chat or post.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Honest Rent: find apartments by real monthly cost",
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  // While the data is made up, keep every page out of search results.
  robots: IS_DEMO ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1113" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${publicSans.variable} ${archivo.variable}`}>
      {/* The phone bar is 64px tall, so phones keep that much room at the end of the page. */}
      <body className="flex min-h-screen flex-col font-sans antialiased max-lg:pb-16 print:pb-0">
        {/* Approval answers live in memory only; the shortlist is saved on this device. */}
        <MotionProvider>
          <AuthProvider>
            <LocationProvider>
              <ApprovalProvider>
                <ShortlistProvider>
                  <MyPlacesProvider>
                    <a
                      href="#content"
                      className="sr-only rounded-md bg-surface px-4 py-2 font-semibold text-text shadow-raised focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
                    >
                      Skip to content
                    </a>
                    <SiteHeader />
                    <div id="content" tabIndex={-1} className="flex-1 outline-none">
                      {children}
                    </div>
                    <SiteFooter />
                    <BottomNav />
                  </MyPlacesProvider>
                </ShortlistProvider>
              </ApprovalProvider>
            </LocationProvider>
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
