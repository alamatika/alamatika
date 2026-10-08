import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Watch",
  alternates: {
    canonical: "/watch",
  },
};

export default function WatchLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}