import { useEffect, useState } from "react";
import { Check, X, RefreshCw } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetSocialLinks, adminUpdateSocialLink } from "../../services/api";
import { SocialBrandIcon } from "../../components/SocialIcons";
import type { SocialLink } from "../../services/api";

const platformMeta: Record<string, { label: string; placeholder: string }> = {
  instagram: { label: "Instagram", placeholder: "Paste Grover Bespoke’s official Instagram URL" },
  facebook: { label: "Facebook", placeholder: "https://facebook.com/groverbrand" },
  youtube: { label: "YouTube", placeholder: "https://youtube.com/@groverbrand" },
  twitter: { label: "X (Twitter)", placeholder: "https://x.com/groverbrand" },
  linkedin: { label: "LinkedIn", placeholder: "https://linkedin.com/company/groverbrand" },
  pinterest: { label: "Pinterest", placeholder: "https://pinterest.com/groverbrand" },
  whatsapp: { label: "WhatsApp (Aerocity)", placeholder: "https://wa.me/919999974444" },
};

export default function SocialLinks() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const loadLinks = async () => {
    setLoading(true);
    try {
      const data = await adminGetSocialLinks();
      setLinks(data as SocialLink[]);
      const d: Record<number, string> = {};
      data.forEach((l) => { d[l.id] = l.url || ""; });
      setDrafts(d);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadLinks(); }, []);

  const saveLink = async (link: SocialLink) => {
    setSavingId(link.id); setError("");
    try {
      await adminUpdateSocialLink(link.id, drafts[link.id] || "");
      await loadLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save link");
    } finally { setSavingId(null); }
  };

  const clearLink = async (link: SocialLink) => {
    setSavingId(link.id); setError("");
    try {
      await adminUpdateSocialLink(link.id, "");
      await loadLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear link");
    } finally { setSavingId(null); }
  };

  return (
    <DashboardLayout activePage="Social Links">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Social Links</h1>
          <p className="mt-1 text-gray-500 text-sm">
            Fill in the URLs for the platforms you use. Empty links stay hidden on the website; only filled ones show.
          </p>
        </div>

        {error && <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>}

        <div className="space-y-4">
          {loading ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-400">Loading...</div>
          ) : links.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-400">No platforms available.</div>
          ) : (
            links.map((link) => {
              const meta = platformMeta[link.platform] || { label: link.platform, placeholder: "https://..." };
              const hasUrl = !!link.url;
              const dirty = (drafts[link.id] ?? "") !== (link.url || "");
              return (
                <div key={link.id} className="rounded-xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${hasUrl ? "bg-[#1a1a1a] text-white" : "bg-gray-100 text-gray-400"}`}>
                      <SocialBrandIcon platform={link.platform} size={20} />
                    </div>
                    <div className="min-w-[180px]">
                      <p className="text-sm font-medium text-gray-800">{meta.label}</p>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium mt-1 ${hasUrl ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {hasUrl ? "Shown on site" : "Hidden"}
                      </span>
                    </div>
                    <input
                      value={drafts[link.id] ?? ""}
                      onChange={(e) => setDrafts((d) => ({ ...d, [link.id]: e.target.value }))}
                      placeholder={meta.placeholder}
                      className="flex-1 min-w-[240px] rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-400"
                    />
                    <div className="flex items-center gap-2">
                      {hasUrl && (
                        <button onClick={() => clearLink(link)} disabled={savingId === link.id} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50">
                          <X size={14} /> Clear
                        </button>
                      )}
                      <button
                        onClick={() => saveLink(link)}
                        disabled={savingId === link.id || !dirty}
                        className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a2a2a] transition disabled:opacity-50"
                      >
                        {savingId === link.id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="mt-6 text-xs text-gray-400">
          Tips: add the full URL (including https://). For WhatsApp use wa.me format. Clear a URL to hide that platform from the website footer.
        </p>
      </div>
    </DashboardLayout>
  );
}
