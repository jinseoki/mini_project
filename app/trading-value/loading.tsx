import { AppHeader } from "@/components/stock/AppHeader";
import { LoadingList } from "@/components/stock/LoadingList";

export default function Loading() {
  return (
    <>
      <AppHeader title="거래대금 상위 종목" />
      <LoadingList />
    </>
  );
}
