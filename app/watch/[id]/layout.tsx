import type { Metadata } from "next";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;

  return {
    alternates: {
      canonical: `/watch/${id}`,
    },
  };
}

export default function WatchEntryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}