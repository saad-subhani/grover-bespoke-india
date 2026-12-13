import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function usePageMeta(title: string, description?: string) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const canonicalPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
    canonical.href = new URL(canonicalPath, "https://groverbespokeindia.com").href;
  }, [title, description, pathname]);
}
