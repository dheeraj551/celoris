import { type Metadata } from "next"
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { AuthProvider } from "@/components/providers/AuthProvider"
import { PresenceProvider } from "@/components/providers/PresenceProvider"
import { Toaster } from "@/components/ui/toaster"
import { ReCaptchaProvider } from "@/components/ReCaptchaProvider"
import { MotionProvider } from "@/components/providers/MotionProvider"
import { AnalyticsProvider } from "@/components/providers/AnalyticsProvider"
import { SupportBotGate } from "@/components/SupportBotGate"
import { XpGate } from "@/components/xp/XpGate"
import { InstallPrompt } from "@/components/pwa/InstallPrompt"
import { NewYear2027Overlay } from "@/components/NewYear2027Overlay"

const outfit = Outfit({ subsets: ["latin"], display: "swap", variable: "--font-outfit" })
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-plus-jakarta" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains-mono" })

export const metadata: Metadata = {
  title: {
    default: "Celoris — India's Creative Studio & Academy | AI Video, Photo & Courses",
    template: "%s | Celoris",
  },
  description: "India's creative studio and academy since 2019. AI video editor, Photoshop-style photo studio, certified professional courses, and a free tier for students.",
  keywords: [
    "Celoris",
    "Creative studio India",
    "AI video editor India",
    "photo editing online",
    "AI learning",
    "AI courses India",
    "digital marketing course",
    "video editing training",
    "graphic designing course",
    "web development course",
    "online classes India",
    "free tier for students",
    "Celoris Academy"
  ],
  authors: [{ name: "Dheeraj Kushwaha", url: "https://celorisdesigns.com/about" }],
  creator: "Celoris Designs LLP",
  publisher: "Celoris Designs LLP",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://celorisdesigns.com"),
  // No site-wide canonical here: in Next.js a canonical in the root layout is
  // inherited by EVERY page that doesn't set its own, which told Google each
  // blog post / tool page was a duplicate of the homepage. Pages set their own.
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://celorisdesigns.com",
    siteName: "Celoris",
    title: "Celoris — India's Creative Studio & Academy",
    description: "India's creative studio and academy since 2019. AI video editor, Photoshop-style photo studio, certified professional courses, and a free tier for students.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Celoris - India's Creative Studio & Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Celoris — India's Creative Studio & Academy",
    description: "India's creative studio and academy since 2019. AI video editor, Photoshop-style photo studio, certified professional courses, and a free tier for students.",
    images: ["/og-image.jpg"],
    creator: "@celoris",
    site: "@celoris",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
    notranslate: true,
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  other: {
    "facebook-domain-verification": "9fgxoj6bch5pht54cp0mddc4tsbab7",
  },
  category: "Education",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/favicon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Celoris",
  },
  manifest: "/site.webmanifest",
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://celorisdesigns.com/#organization",
  "name": "Celoris Designs",
  "legalName": "Celoris Designs LLP",
  "alternateName": "Celoris",
  "url": "https://celorisdesigns.com",
  "foundingDate": "2019-05-23",
  "taxID": "09AAOFC5435B1ZJ",
  "logo": {
    "@type": "ImageObject",
    "url": "https://celorisdesigns.com/celoris-logo.png",
    "width": "512",
    "height": "512"
  },
  "description": "Video editing. Image design. 20 AI models. Free classes. Daily freelance gigs. All in one place. All free to start. Built for India. 🇮🇳",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "B-148, Sushant City, Sector-5, Vedvyas Puri",
    "addressLocality": "Meerut",
    "addressRegion": "Uttar Pradesh",
    "postalCode": "250001",
    "addressCountry": "IN"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+91 90847 18101",
    "contactType": "customer service",
    "email": "support@celorisdesigns.com",
    "availableLanguage": ["English", "Hindi"]
  },
  "sameAs": [
    "https://www.linkedin.com/company/celorisdesigns/",
    "https://www.facebook.com/celorisdesigns/",
    "https://www.youtube.com/@celorisplay"
  ]
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://celorisdesigns.com/#website",
  "name": "Celoris",
  "url": "https://celorisdesigns.com",
  "datePublished": "2019-05-23",
  "dateModified": "2026-11-25",
  "description": "Celoris is India's all-in-one AI creative studio, certified academy, and remote job center for students, creators, and freelancers since 2019. Free to start (₹0 tier; Pro from ₹499/mo).",
  "publisher": { "@id": "https://celorisdesigns.com/#organization" },
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://celorisdesigns.com/learn/courses?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}

const speculationRules = {
  prefetch: [
    {
      where: {
        and: [
          { href_matches: "/*" },
          { not: { href_matches: "/api/*" } },
          { not: { href_matches: "/admin/*" } },
          { not: { href_matches: "/*logout*" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className={outfit.className}>
        {/* Instant Navigation Prefetch via Modern Speculation Rules API */}
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(speculationRules)
          }}
        />
        {/* Global Structured Data (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema)
          }}
        />

        <ReCaptchaProvider siteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''}>
          <AuthProvider>
            <PresenceProvider>
              <MotionProvider>
                <div className="min-h-screen flex flex-col">
                  <Header />
                  <main className="flex-1">
                    {children}
                  </main>

                  <Footer />
                </div>
                {/* XP chip, +1 animations, daily check-in, "Did you know?" tips */}
                <XpGate />
              </MotionProvider>
            </PresenceProvider>
          </AuthProvider>
          <Toaster />
          <AnalyticsProvider />
          <SupportBotGate />
          <InstallPrompt />
          <NewYear2027Overlay />
        </ReCaptchaProvider>
      </body>
    </html>
  )
}
