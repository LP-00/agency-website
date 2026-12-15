"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import { parseIntent, type Intent } from "@/data/intents";
import { services } from "@/data/services";
const QuoteFlow = dynamic(() => import("./QuoteFlow"), { ssr: false });
type AgencyContext = {
  estimate: string;
  setEstimate: (id: string) => void;
  ready: boolean;
  intent: Intent | null;
  selectIntent: (intent: Intent) => void;
  openQuote: (intent?: Intent, service?: string, description?: string) => void;
};
const Context = createContext<AgencyContext | null>(null);
export function useAgency() {
  const value = useContext(Context);
  if (!value) throw new Error("AgencyProvider missing");
  return value;
}
export function AgencyProvider({ children }: { children: React.ReactNode }) {
  const [estimate, setEstimate] = useState("");
  const previousSearch = useRef<string | undefined>(undefined);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [service, setService] = useState<string>();
  const [draft, setDraft] = useState<string>();
  useEffect(() => {
    function restore() {
      if (previousSearch.current === window.location.search) return;
      previousSearch.current = window.location.search;
      const query = new URLSearchParams(window.location.search).get("intent");
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("agency-intent");
      } catch {
        /* Storage is optional. */
      }
      const value = parseIntent(query) ?? parseIntent(saved);
      setIntent(value);
      setEstimate("");
      setReady(true);
      if (value) {
        try {
          localStorage.setItem("agency-intent", value);
        } catch {
          /* Private browsing. */
        }
      }
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const selectIntent = useCallback((value: Intent) => {
    setEstimate("");
    setIntent(value);
    try {
      localStorage.setItem("agency-intent", value);
    } catch {
      /* Optional preference only. */
    }
    const url = new URL(window.location.href);
    url.searchParams.set("intent", value);
    window.history.replaceState(null, "", url);
    previousSearch.current = url.search;
  }, []);
  const openQuote = useCallback(
    (value?: Intent, requestedService?: string, description?: string) => {
      if (value) selectIntent(value);
      if (requestedService)
        setEstimate(
          services.find((s) => s.title === requestedService)?.id ?? "",
        );
      setService(requestedService);
      setDraft(description);
      setOpen(true);
    },
    [selectIntent],
  );
  return (
    <Context.Provider
      value={{ ready, intent, selectIntent, openQuote, estimate, setEstimate }}
    >
      {children}
      {isOpen && (
        <QuoteFlow
          service={service}
          draftDescription={draft}
          onClose={() => setOpen(false)}
        />
      )}
    </Context.Provider>
  );
}
