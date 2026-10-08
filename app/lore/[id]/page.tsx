import { redirect } from "next/navigation";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LoreEntryRedirect({
  params,
}: Props) {
  const { id } = await params;

  redirect(`/watch/${id}`);
}