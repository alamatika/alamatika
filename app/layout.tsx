import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.alamatika.com"),

  title: {
    default: "Alamatika",
    template: "%s | Alamatika",
  },

  description:
    "Alamatika is an indipendant manga website listing Ai assisted fictional stories.",

  keywords: [
    "Alamatika",
    "Filipino mythology",
    "Philippine mythology",
    "manga",
    "webcomic",
    "comic",
    "Bathala",
    "Philippines",
    "fantasy",
    "gods",
    "angels",
    "alamat",
    "myth",
    "filipino manga",
    "gala",
    "bayani",
    "ligaya",
    "albularyo",
    "mt. mani",
    "pasig",
    "mestiso",
    "mestisa",
    "huni",
    "ulilang kaluluwa",
    "galang kaluluwa",
    "abyan",
    "ai assissted manga",
    "elf",
    "dwende",
    "dwarf",
  ],

  icons: {
    icon: "/alamatika-logo.png",
  },

  openGraph: {
    title: "Alamatika",
    description:
      "Alamatika is an indipendant manga website listing Ai assisted fictional stories..",
    images: ["/logos/alamatika-logo-gold1.png"],
  },
    verification: {
    google:
      "Jp3S9E0X5MoZFvpl_C9nVpXx4XkJJir4BzyKLJwI_9A",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
