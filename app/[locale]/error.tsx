"use client";

import { useEffect } from "react";

import { ErrorLayout } from "@/components/errors/ErrorLayout";
import ServerError500 from "@/components/errors/ServerError500";

export default function LocaleErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorLayout>
      <ServerError500 error={error} reset={reset} />
    </ErrorLayout>
  );
}
