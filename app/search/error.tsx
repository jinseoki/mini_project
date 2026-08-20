"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { AppHeader } from "@/components/stock/AppHeader";
import { ErrorPanel } from "@/components/stock/ErrorPanel";
import { SearchBar } from "@/components/stock/SearchBar";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const query = useSearchParams().get("q") ?? "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <AppHeader title="종목 검색" />
      <SearchBar defaultValue={query} />
      <ErrorPanel
        message={`‘${query}’의 뉴스를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.`}
        onRetry={reset}
      />
    </>
  );
}
