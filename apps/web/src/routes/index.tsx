import { onlineManager, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { healthQueryOptions } from "@/utils/api-query";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

const TITLE_TEXT = "";

function HomeComponent() {
  const isOnline = useSyncExternalStore(onlineManager.subscribe, () =>
    onlineManager.isOnline()
  );
  const { data, isFetching, isSuccess, refetch } = useQuery({
    ...healthQueryOptions(),
    retry: false,
  });
  const handleCheck = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  let status = { color: "bg-destructive", text: "Disconnected" };
  if (!isOnline) {
    status = { color: "bg-muted-foreground", text: "Offline" };
  } else if (isFetching) {
    status = { color: "bg-muted-foreground", text: "Checking..." };
  } else if (isSuccess && data === "OK") {
    status = { color: "bg-green-500", text: "Connected" };
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-2">
      <pre className="overflow-x-auto font-mono text-sm">{TITLE_TEXT}</pre>
      <div className="grid gap-6">
        <section className="flex items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <h2 className="mb-2 font-medium">API Status</h2>
            <output className="text-muted-foreground flex items-center gap-2 text-sm">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${status.color}`}
              />
              {status.text}
            </output>
          </div>
          <Button
            disabled={!isOnline || isFetching}
            onClick={handleCheck}
            size="sm"
            type="button"
            variant="outline"
          >
            Check again
          </Button>
        </section>
      </div>
    </div>
  );
}
