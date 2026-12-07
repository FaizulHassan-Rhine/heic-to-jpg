import "../styles/globals.css";
import Head from "next/head";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "@vercel/analytics/next";
import GoogleAnalytics from "../components/GoogleAnalytics";
import { AuthContextProvider } from "../lib/authContext";
import AppToaster, { patchGlobalToasts } from "../components/AppToaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import ScrollToTop from "../components/ScrollToTop";
import FloatingHermesButton from "../components/FloatingHermesButton";
import GlobalSeo from "../components/GlobalSeo";
import { settingsQueryKey } from "../lib/queries/settings";

// Brand every toast.success / toast.error across the whole site (client only)
if (typeof window !== "undefined") {
  patchGlobalToasts();
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        cacheTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

let browserQueryClient = undefined;

export default function App({ Component, pageProps }) {
  const [queryClient] = useState(() => {
    if (typeof window === "undefined") {
      return makeQueryClient();
    }
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  });

  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: settingsQueryKey,
      queryFn: async () => {
        const response = await fetch("/api/settings", {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        });
        const data = await response.json();
        if (!data.success) throw new Error("Failed to load settings");
        return data.settings;
      },
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/logo.png" />
        <link rel="apple-touch-icon" href="/logo.png" />
      </Head>
      <div className={`${GeistSans.variable} font-sans`}>
        <AuthContextProvider>
          <GlobalSeo />
          <Component {...pageProps} />
          <FloatingHermesButton />
          <ScrollToTop />
          <GoogleAnalytics />
          <Analytics />
          <AppToaster />
        </AuthContextProvider>
      </div>
    </QueryClientProvider>
  );
}
