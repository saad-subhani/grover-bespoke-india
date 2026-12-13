import { useEffect, useState } from "react";
import { fetchSocialLinks } from "../services/api";
import type { PublicSocialLink } from "../services/api";
import { SocialBrandIcon } from "./SocialIcons";

export default function PublicSocialLinks({ className = "", linkClassName = "" }: { className?: string; linkClassName?: string }) {
  const [links, setLinks] = useState<PublicSocialLink[]>([]);

  useEffect(() => {
    let active = true;
    fetchSocialLinks()
      .then((data) => {
        if (active) setLinks(data.filter((item) => item.url?.trim()));
      })
      .catch(() => {
        if (active) setLinks([]);
      });
    return () => { active = false; };
  }, []);

  if (!links.length) return null;

  return (
    <div className={className} aria-label="Social media links">
      {links.map((item) => (
        <a
          key={item.platform}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit our ${item.platform} page`}
          className={linkClassName}
        >
          <SocialBrandIcon platform={item.platform} size={15} />
        </a>
      ))}
    </div>
  );
}
