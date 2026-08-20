import { AppHeader } from "@/components/stock/AppHeader";
import { LoadingList } from "@/components/stock/LoadingList";

export default function Loading() {
  return (
    <>
      <AppHeader title="인기 종목" />
      <LoadingList />
    </>
  );
}
