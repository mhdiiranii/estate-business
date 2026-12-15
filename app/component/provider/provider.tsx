"use client";

import { ReactNode, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ThemeProvider } from "next-themes";
import '@ant-design/v5-patch-for-react-19';
import { useSetDefaultTheme } from "@/app/Store/useStore";
import ErrorBoundary from "../ErrorBoundary";

const queryClient = new QueryClient();

export function Providers({ children }: { children: ReactNode }) {
  const setTheme = useSetDefaultTheme();

  useEffect(() => {
    setTheme();
  }, [setTheme]);

  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" enableSystem defaultTheme="system">
        <AntdRegistry>
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </AntdRegistry>
      </ThemeProvider>
    </ErrorBoundary>
  );
}