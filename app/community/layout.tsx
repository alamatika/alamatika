import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community",
  alternates: {
    canonical: "/community",
  },
};

export default function CommunityLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}