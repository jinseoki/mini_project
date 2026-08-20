import { AppHeader } from "@/components/stock/AppHeader";
import { LoadingList } from "@/components/stock/LoadingList";

export default function Loading() {
  return (
    <>
      <AppHeader title="테마 Top5" />
      <LoadingList rows={5} />
    </>
  );
}
