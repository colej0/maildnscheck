import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external";
import { workUnitAsyncStorage } from "next/dist/server/app-render/work-unit-async-storage.external";

import { isDynamicRoute } from "@/lib/dynamic-routes";
export { isDynamicRoute };
/**
 * Determine the rendered page without opting static pages into dynamic rendering.
 * Next.js 15 (pinned) exposes no public API for the current path during static
 * generation, so read its render context. Dynamic routes still get the path from
 * the middleware request header in the root layout.
 */
export function getRenderPath(): { route: string; path: string | null } {
  const work = workAsyncStorage.getStore();
  const unit = workUnitAsyncStorage.getStore() as
    | {
        type?: string;
        url?: { pathname: string };
        implicitTags?: { tags: string[] };
      }
    | undefined;
  const route = work?.route ?? "";
  if (unit?.url?.pathname) return { route, path: unit.url.pathname };
  if (route === "/_not-found") return { route, path: null };
  const tags = unit?.implicitTags?.tags ?? [];
  if (!route.includes("[")) return { route, path: route || null };
  const last = tags[tags.length - 1];
  return { route, path: last?.startsWith("_N_T_") ? last.slice(5) : null };
}
