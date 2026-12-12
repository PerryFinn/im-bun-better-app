import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { serverUrl } from "@/utils/api-client";
import "../index.css";

export interface RouterAppContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  head: () => ({
    links: [
      {
        href: "/favicon.ico",
        rel: "icon",
      },
    ],
    meta: [
      {
        title: "im-debug-better-app",
      },
      {
        content: "im-debug-better-app is a web application",
        name: "description",
      },
    ],
  }),
});

function MissingServerUrl() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="max-w-lg min-w-0">
        <CardHeader>
          <CardTitle>
            <h1>Missing API server URL</h1>
          </CardTitle>
          <CardDescription>
            Set your API address in <code>apps/web/.env</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <code className="bg-muted block rounded-md p-3 text-sm wrap-anywhere select-all">
            VITE_SERVER_URL=
            <wbr />
            http://localhost:12306
          </code>
        </CardContent>
        <CardFooter>
          <p className="text-muted-foreground text-sm">
            Restart the development server or rebuild the production app.
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}

function RootComponent() {
  return (
    <>
      <HeadContent />
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        // disableTransitionOnChange
        enableSystem
        storageKey="vite-ui-theme"
      >
        {serverUrl ? (
          <div className="grid h-svh grid-rows-[auto_1fr]">
            <Header />
            <Outlet />
          </div>
        ) : (
          <MissingServerUrl />
        )}
        <Toaster richColors />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools buttonPosition="bottom-right" position="bottom" />
    </>
  );
}
