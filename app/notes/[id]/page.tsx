import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/serverApi";
import NoteDetailsClient from "./NoteDetails.client";
interface NoteDetailsProps {
  params: Promise<{ id: string }>;
}
const load = fetchNoteById;
export default async function NoteDetails({ params }: NoteDetailsProps) {
  const { id } = await params;
  const client = new QueryClient();
  const key = ["note", id];
  await client.prefetchQuery({ queryKey: key, queryFn: () => load(id) });
  if (client.getQueryState(key)?.status === "error")
    throw new Error("The requested note is unavailable.");
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}
