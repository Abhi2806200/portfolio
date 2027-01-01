import type { Metadata, Viewport } from "next";
import { Inter, Sacramento, Unbounded } from "next/font/google";
import { siteConfig, socialLinks } from "@/lib/data";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  weight: ["200", "300", "400", "500"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

const sacramento = Sacramento({
  subsets: ["latin"],
  variable: "--font-sacramento",
  weight: "400",
  display: "swap",
  preload: false,
});

const prePaint = `(function(){var d=document.documentElement,rm=matchMedia("(prefers-reduced-motion: reduce)").matches,gl=false;try{var c=document.createElement("canvas");gl=!!c.getContext("webgl2")}catch(e){}if(rm||!gl){d.classList.add("flat");d.classList.remove("locked")}else d.classList.add("gl")})();`;

export const viewport: Viewport = {
  themeColor: "#E4E1E4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | Abhishek Agnihotri`,
  },
  description: siteConfig.description,
  keywords: [
    "Abhishek Agnihotri",
    "Full Stack Developer",
    "React Developer",
    "Next.js Developer",
    "TypeScript Developer",
    "AI Integration Developer",
    "Freelance Full Stack Developer",
    "Freelance Developer India",
    "Web Developer India",
    "Full Stack Developer",
    "JavaScript Developer",
    "OpenAI API Developer",
    "Prompt Engineering",
    "Frontend Developer",
    "Portfolio",
  ],
  authors: [{ name: "Abhishek Agnihotri", url: siteConfig.url }],
  creator: "Abhishek Agnihotri",
  publisher: "Abhishek Agnihotri",
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: `${siteConfig.url}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Abhishek Agnihotri — Full Stack Developer | React & Next.js",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: "@Abhishe86339503",
    images: [`${siteConfig.url}/opengraph-image`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteConfig.url}/#person`,
  name: "Abhishek Agnihotri",
  jobTitle: "Full Stack Developer",
  url: siteConfig.url,
  email: socialLinks.email,
  image: `${siteConfig.url}/assets/heroImage.png`,
  description: siteConfig.description,
  sameAs: [socialLinks.linkedin, socialLinks.github, socialLinks.twitter],
  knowsAbout: [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "AI Integration",
    "OpenAI API",
    "Prompt Engineering",
    "GraphQL",
    "Tailwind CSS",
    "Web Development",
    "Software Development",
  ],
  worksFor: { "@type": "Organization", name: "Freelance" },
  address: { "@type": "PostalAddress", addressCountry: "IN" },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteConfig.url}/#website`,
  name: "Abhishek Agnihotri — Full Stack Developer Portfolio",
  url: siteConfig.url,
  description: siteConfig.description,
  author: { "@id": `${siteConfig.url}/#person` },
  inLanguage: "en-US",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`locked ${unbounded.variable} ${inter.variable} ${sacramento.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
