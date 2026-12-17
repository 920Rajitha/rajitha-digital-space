"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DriveItem, DriveListResponse } from "@/types/portfolio";

type Status = "loading" | "ready" | "error";

export interface DriveListState {
  items: DriveItem[];
  status: Status;
  loadingMore: boolean;
  hasMore: boolean;
  error?: Pick<DriveListResponse, "error" | "message">;
  loadMore: () => void;
  retry: () => void;
}

export function useDriveList(endpoint: string, pageSize = 24): DriveListState {
  const [items, setItems] = useState<DriveItem[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<DriveListState["error"]>();
  const [nextToken, setNextToken] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);

  const fetchPage = useCallback(
    async (token: string | undefined, signal?: AbortSignal): Promise<DriveListResponse> => {
      const qs = new URLSearchParams({ pageSize: String(pageSize) });
      if (token) qs.set("pageToken", token);
      try {
        const res = await fetch(`${endpoint}?${qs}`, { signal });
        return (await res.json()) as DriveListResponse;
      } catch (e) {
        if ((e as Error).name === "AbortError") throw e;
        return { ok: false, items: [], total: 0, error: "NETWORK_ERROR", message: "Could not reach the server." };
      }
    },
    [endpoint, pageSize],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    setError(undefined);
    fetchPage(undefined, ctrl.signal)
      .then((data) => {
        if (!data.ok) {
          setError({ error: data.error, message: data.message });
          setStatus("error");
          return;
        }
        setItems(data.items);
        setNextToken(data.nextPageToken);
        setStatus("ready");
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [fetchPage, attempt]);

  const loadMore = useCallback(() => {
    if (!nextToken || busy.current) return;
    busy.current = true;
    setLoadingMore(true);
    fetchPage(nextToken)
      .then((data) => {
        if (data.ok) {
          setItems((prev) => {
            const seen = new Set(prev.map((i) => i.id));
            return [...prev, ...data.items.filter((i) => !seen.has(i.id))];
          });
          setNextToken(data.nextPageToken);
        } else {
          setError({ error: data.error, message: data.message });
        }
      })
      .finally(() => {
        busy.current = false;
        setLoadingMore(false);
      });
  }, [fetchPage, nextToken]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { items, status, loadingMore, hasMore: Boolean(nextToken), error, loadMore, retry };
}
