import { Suspense } from "react";

import ResetPasswordClient from "./ResetPasswordClient";

export default function AdminResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white">
          Yüklənir…
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}
