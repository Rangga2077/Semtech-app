"use client";

import { ErrorView } from "@/components/feedback/error-view";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="px-4">
      <ErrorView error={error} retry={retry} />
    </main>
  );
}
