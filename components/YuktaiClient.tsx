"use client";
// YuktAI 6 on every page, with every floating button on the LEFT:
//   ✨ YuktAIWrapper: page agent, page tools, Vibe Coder, Rust grid engine
//   ♿ YuktAI Assistant 6.0.5: accessibility, colours, smart dark mode, read
//      aloud and Ask this page, in one panel (it replaces the separate Ask page
//      button and the wrapper's own ♿ button, so nothing is shown twice)
// Plus TanStack Query for data from our APIs (cached, retried, shared).
import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { YuktAIWrapper } from "@yuktishaalaa/yuktai";
import { YuktaiAssistant } from "@yuktishaalaa/assistant/next";

export default function YuktaiClient({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
      })
  );
  return (
    <QueryClientProvider client={queryClient}>
      <YuktAIWrapper position="left" launcher showAccessibility={false} showVibeCoder showAgent showPageTools engine="rust">
        {children}
        {/* above the ✨ button, same side */}
        <YuktaiAssistant
          features={["ask", "a11y"]}
          level="AA"
          title="AksharaTantra Assistant"
          color="#4338ca"
          side="left"
          offset={{ x: 22, y: 90 }}
          ask={{ modes: ["fast", "balanced"] }}
        />
      </YuktAIWrapper>
    </QueryClientProvider>
  );
}
