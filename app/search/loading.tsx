import { AppHeader } from "@/components/stock/AppHeader";
import { LoadingList } from "@/components/stock/LoadingList";
import { SearchBar } from "@/components/stock/SearchBar";

export default function Loading() {
  return (
    <>
      <AppHeader title="종목 검색" />
      <SearchBar />
      <LoadingList rows={1} />
    </>
  );
}
