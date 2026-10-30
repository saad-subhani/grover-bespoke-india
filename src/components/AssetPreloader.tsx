import { useEffect } from "react";

/** Adds a lightweight loading shimmer to every image across the SPA. */
export default function AssetPreloader() {
  useEffect(() => {
    const cleanups = new Map<HTMLImageElement, () => void>();

    const stopTracking = (image: HTMLImageElement) => {
      cleanups.get(image)?.();
      cleanups.delete(image);
    };

    const trackImage = (image: HTMLImageElement) => {
      stopTracking(image);
      if (!image.getAttribute("src") && !image.getAttribute("srcset")) {
        image.removeAttribute("data-asset-loading");
        return;
      }
      if (image.complete) {
        image.removeAttribute("data-asset-loading");
        return;
      }

      image.setAttribute("data-asset-loading", "true");
      const finish = () => {
        image.removeAttribute("data-asset-loading");
        image.removeEventListener("load", finish);
        image.removeEventListener("error", finish);
        cleanups.delete(image);
      };
      image.addEventListener("load", finish);
      image.addEventListener("error", finish);
      cleanups.set(image, () => {
        image.removeEventListener("load", finish);
        image.removeEventListener("error", finish);
        image.removeAttribute("data-asset-loading");
      });
    };

    const visit = (node: Node) => {
      if (node instanceof HTMLImageElement) trackImage(node);
      if (node instanceof Element) {
        node.querySelectorAll("img").forEach((image) => trackImage(image));
      }
    };

    const remove = (node: Node) => {
      const images: HTMLImageElement[] = [];
      if (node instanceof HTMLImageElement) images.push(node);
      if (node instanceof Element) images.push(...node.querySelectorAll("img"));
      images.forEach(stopTracking);
    };

    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === "attributes" && record.target instanceof HTMLImageElement) {
          trackImage(record.target);
          return;
        }
        record.addedNodes.forEach(visit);
        record.removedNodes.forEach(remove);
      });
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });
    visit(document.documentElement);

    return () => {
      observer.disconnect();
      cleanups.forEach((cleanup) => cleanup());
      cleanups.clear();
    };
  }, []);

  return null;
}
