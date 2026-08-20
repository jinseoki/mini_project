"use client";

import { useEffect } from "react";

import { AppHeader } from "@/components/stock/AppHeader";
import { ErrorPanel } from "@/components/stock/ErrorPanel";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <AppHeader title="거래대금 상위 종목" />
      <ErrorPanel
        message="거래대금 상위 목록을 불러오지 못했습니다. 네트워크 상태를 확인한 뒤 다시 시도해주세요."
        onRetry={reset}
      />
    </>
  );
}
