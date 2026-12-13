import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bot, Mail, MessageCircle, Phone, Send, ShoppingBag, X } from "lucide-react";
import { fetchCategories, fetchProducts } from "../services/api";
import type { Category, ProductListItem } from "../services/api";

interface ChatLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: number;
  from: "bot" | "user";
  text: string;
  links?: ChatLink[];
  products?: ProductListItem[];
}

interface CatalogData {
  categories: Category[];
  products: ProductListItem[];
}

const QUICK_QUESTIONS = [
  "Browse categories",
  "Show me products",
  "How much does a suit cost?",
  "How long does tailoring take?",
  "Where are your stores?",
  "How do I book an appointment?",
];

const FALLBACK_LINKS: ChatLink[] = [
  { label: "WhatsApp · Aerocity", href: "https://wa.me/919999974444?text=Hi%20Grover%20Bespoke" },
  { label: "Call · Aerocity (+91 9999974444)", href: "tel:+919999974444" },
  { label: "Call · Khan Market (+91 7777011110)", href: "tel:+917777011110" },
  { label: "Call · Khan Market (+91 9810026788)", href: "tel:+919810026788" },
  { label: "Email us", href: "mailto:groverbespoke@gmail.com" },
];

const FALLBACK_TEXT = "I’m not sure about that yet. Our team can help you directly:";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function genderLabel(gender: string) {
  if (gender === "male") return "Men";
  if (gender === "female") return "Women";
  return "Unisex";
}

function genderPath(gender: string) {
  if (gender === "female") return "women";
  return "men";
}

function formatPrice(product: ProductListItem) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: product.currency || "INR",
      maximumFractionDigits: 0,
    }).format(product.price);
  } catch {
    return `${product.currency || "INR"} ${product.price.toLocaleString("en-IN")}`;
  }
}

function getCategoryLinks(categories: Category[]): ChatLink[] {
  const parents = new Map(categories.map((category) => [category.id, category]));
  return categories.map((category) => {
    const parent = category.parent_id ? parents.get(category.parent_id) : null;
    const prefix = parent ? `${parent.name} · ` : `${genderLabel(category.gender)} · `;
    return {
      label: `${prefix}${category.name}`,
      href: `/category/${genderPath(category.gender)}/${category.slug}`,
    };
  });
}

function getCategorySummary(categories: Category[]) {
  return (["male", "female", "unisex"] as const)
    .map((gender) => {
      const group = categories.filter((category) => category.gender === gender);
      if (group.length === 0) return "";
      const roots = group.filter((category) => category.parent_id === null);
      const summary = roots.map((root) => {
        const children = group.filter((category) => category.parent_id === root.id);
        return children.length ? `${root.name} (${children.map((child) => child.name).join(", ")})` : root.name;
      });
      return `${genderLabel(gender)}: ${summary.join(", ")}`;
    })
    .filter(Boolean)
    .join("\n");
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      from: "bot",
      text: "Welcome to Grover Bespoke. Ask me about our products, categories, tailoring, or stores.",
    },
  ]);
  const nextMessageIdRef = useRef(2);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const catalogRequestRef = useRef<Promise<CatalogData> | null>(null);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOpen, isThinking]);

  const loadCatalog = () => {
    if (!catalogRequestRef.current) {
      catalogRequestRef.current = Promise.all([fetchCategories(), fetchProducts()])
        .then(([categories, products]) => ({ categories, products }))
        .catch((error: unknown) => {
          catalogRequestRef.current = null;
          throw error;
        });
    }
    return catalogRequestRef.current;
  };

  const contactAnswer = (text = FALLBACK_TEXT) => ({ text, links: FALLBACK_LINKS });

  const answerQuestion = async (question: string): Promise<Omit<ChatMessage, "id" | "from">> => {
    const query = normalize(question);

    if (/\b(whatsapp|call|phone|email|contact|talk to (a person|someone|your team))\b/.test(query)) {
      return contactAnswer("You can reach our Aerocity team on WhatsApp or by phone, or email our studio:");
    }

    if (/\b(book|appointment|visit|schedule)\b/.test(query)) {
      return {
        text: "You can book a fitting at a time that works for you.",
        links: [{ label: "Book an appointment", href: "/book-an-appointment" }],
      };
    }

    if (/\b(where|address|located|location|store|stores|visit us)\b/.test(query)) {
      return {
        text: "Visit us at either of our New Delhi studios:\n\nKhan Market: 47A, Khan Market, New Delhi 110003.\nAerocity: Shop No. 9, The Square, GMR Aerocity, New Delhi 110037, next to Modern Baazar.",
        links: [
          { label: "WhatsApp · Aerocity", href: FALLBACK_LINKS[0].href },
          { label: "Book an appointment", href: "/book-an-appointment" },
        ],
      };
    }

    if (/\b(how long|turnaround|ready|delivery time|urgent|rush|same day)\b/.test(query)) {
      return contactAnswer("Turnaround depends on the garment, fabric, and fitting schedule. Contact our team with your requirements and we’ll confirm what’s possible.");
    }

    if (/\b(women|woman|ladies|female)\b/.test(query) && /\b(tailor|tailoring|suit|wear|collection|make|offer)\b/.test(query)) {
      return {
        text: "Yes. We offer bespoke tailoring for women, including women’s suits and formal wear.",
        links: [
          { label: "Women’s collections", href: "/category/women" },
          { label: "Book an appointment", href: "/book-an-appointment" },
        ],
      };
    }

    if (/\b(category|categories|subcategory|subcategories|browse|collections|what do you (make|offer|sell))\b/.test(query)) {
      try {
        const { categories } = await loadCatalog();
        if (categories.length === 0) return contactAnswer("I couldn’t load the category list right now. Our team can help you find what you need:");
        return {
          text: `Here are our categories and subcategories:\n\n${getCategorySummary(categories)}`,
          links: getCategoryLinks(categories),
        };
      } catch {
        return contactAnswer("I couldn’t load our categories just now. Please contact our team for help:");
      }
    }

    if (/\b(shipping|ship|shipped|return|returns|refund|payment|pay|fabric|custom|bespoke|made to measure|made to order)\b/.test(query)) {
      if (/\b(fabric|swatch|swatches)\b/.test(query)) {
        return {
          text: "We work with a curated range of fabrics. Browse the fabric collection or ask our team for help choosing.",
          links: [
            { label: "Browse fabrics", href: "/swatches" },
            { label: "WhatsApp · Aerocity", href: FALLBACK_LINKS[0].href },
          ],
        };
      }
      return contactAnswer("We offer bespoke, made-to-measure tailoring. Shipping, payment, and delivery details can vary by order, so our team can give you the right information:");
    }

    try {
      const { categories, products } = await loadCatalog();
      const categoryById = new Map(categories.map((category) => [category.id, category]));
      const gender = /\b(women|woman|ladies|female)\b/.test(query)
        ? "female"
        : /\b(men|man|mens|male|gentlemen)\b/.test(query)
          ? "male"
          : null;
      const stopWords = new Set(["show", "find", "search", "looking", "for", "the", "a", "an", "me", "do", "you", "have", "your", "please", "want", "need", "price", "cost", "how", "much", "is", "are", "what", "product", "products", "item", "items", "men", "man", "mens", "women", "woman", "womens", "ladies", "male", "female", "gentlemen"]);
      const terms = query.split(" ").filter((word) => word.length > 2 && !stopWords.has(word)).map((word) => word.endsWith("s") && word.length > 4 ? word.slice(0, -1) : word);
      const productIntent = /\b(product|products|item|items|price|cost|suit|suits|shirt|shirts|jacket|jackets|blazer|blazers|trouser|trousers|tuxedo|tuxedos|bandh|gala|ethnic|wear)\b/.test(query);

      if (productIntent) {
        const ranked = products
          .filter((product) => !gender || product.gender === gender)
          .map((product) => {
            const category = product.category_id ? categoryById.get(product.category_id) : null;
            const searchable = normalize(`${product.name} ${product.slug.replace(/-/g, " ")} ${category?.name ?? ""} ${product.gender}`);
            const score = terms.reduce((total, term) => total + (searchable.includes(term) ? 1 : 0), 0);
            return { product, score };
          })
          .filter(({ score }) => terms.length === 0 || score > 0)
          .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
          .slice(0, 4)
          .map(({ product }) => product);

        if (ranked.length > 0) {
          return {
            text: `Here are ${ranked.length === 1 ? "a match" : "some matches"} from our current collection:`,
            products: ranked,
          };
        }
      }

      const matchedCategory = categories.find((category) => query.includes(normalize(category.name)) || normalize(category.name).includes(query));
      if (matchedCategory) {
        const childNames = categories.filter((category) => category.parent_id === matchedCategory.id).map((category) => category.name);
        return {
          text: childNames.length
            ? `${matchedCategory.name} includes ${childNames.join(", ")}.`
            : `Explore our ${matchedCategory.name} collection.`,
          links: [{
            label: `Browse ${matchedCategory.name}`,
            href: `/category/${genderPath(matchedCategory.gender)}/${matchedCategory.slug}`,
          }],
        };
      }
    } catch {
      return contactAnswer("I couldn’t load the live catalog just now. Our team can help you find the right item:");
    }

    return contactAnswer();
  };

  const sendMessage = async (rawMessage: string) => {
    const text = rawMessage.trim();
    if (!text || isThinking) return;

    const userMessageId = nextMessageIdRef.current;
    const botMessageId = userMessageId + 1;
    nextMessageIdRef.current += 2;
    setMessages((current) => [...current, { id: userMessageId, from: "user", text }]);
    setInput("");
    setIsThinking(true);
    try {
      const answer = await answerQuestion(text);
      setMessages((current) => [...current, { id: botMessageId, from: "bot", ...answer }]);
    } catch {
      setMessages((current) => [...current, { id: botMessageId, from: "bot", ...contactAnswer() }]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-4 z-[65] sm:right-6">
      {isOpen && (
        <section
          aria-label="Grover Bespoke chat assistant"
          className="absolute bottom-[4.5rem] right-0 flex h-[min(680px,calc(100dvh-7rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[22px] border border-[#e9e5df] bg-white shadow-[0_24px_80px_rgba(20,18,17,0.2)]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#171614] px-4 py-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#a58a6f] text-white">
                <Bot size={21} strokeWidth={1.7} />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">Grover Bespoke</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#98b995]" />
                  Style & tailoring assistant
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white">
              <X size={18} />
            </button>
          </header>

          <div className="border-b border-[#eeeae4] bg-[#fbfaf8] px-3 py-3">
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#928a80]">Quick questions</p>
            <div className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Suggested questions">
              {QUICK_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => void sendMessage(question)}
                  disabled={isThinking}
                  className="shrink-0 snap-start rounded-full border border-[#e5e0d8] bg-white px-3 py-2 text-[11px] text-[#56514b] transition hover:border-[#9e8877] hover:text-[#171614] disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-white px-3 py-4 sm:px-4" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${message.from === "user" ? "rounded-br-md bg-[#1b1a18] text-white" : "rounded-bl-md bg-[#f5f3ef] text-[#36322d]"}`}>
                  <p className="whitespace-pre-line text-[12px] leading-[1.65]">{message.text}</p>

                  {message.products && message.products.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.products.map((product) => (
                        <Link
                          key={product.id}
                          to={`/detail-page/${product.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-[#e7e2da] bg-white p-2 text-left transition hover:border-[#a58a6f]"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f1efeb]">
                            {product.image_url ? <img src={product.image_url} alt="" className="h-full w-full object-cover" /> : <ShoppingBag size={17} className="text-[#9e8877]" />}
                          </div>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-semibold text-[#24211e]">{product.name}</span>
                            <span className="mt-0.5 block text-[10px] text-[#8e867d]">{formatPrice(product)}</span>
                          </span>
                          <ArrowUpRight size={14} className="shrink-0 text-[#9e8877]" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {message.links && message.links.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {message.links.map((link) => {
                        const isExternal = /^(https?:|tel:|mailto:)/.test(link.href);
                        const className = "inline-flex items-center gap-1 rounded-full border border-[#ded8cf] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#50483f] transition hover:border-[#a58a6f] hover:text-[#171614]";
                        return isExternal ? (
                          <a key={`${link.label}-${link.href}`} href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined} className={className}>
                            {link.label}<ArrowUpRight size={11} />
                          </a>
                        ) : (
                          <Link key={`${link.label}-${link.href}`} to={link.href} onClick={() => setIsOpen(false)} className={className}>
                            {link.label}<ArrowUpRight size={11} />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-[#f5f3ef] px-3.5 py-3 text-[11px] text-[#8c847a]">One moment…</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#eeeae4] bg-white p-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-full border border-[#e5e0d8] bg-[#fbfaf8] p-1.5 pl-4 focus-within:border-[#a58a6f]">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about products or tailoring…"
                aria-label="Type your question"
                className="min-w-0 flex-1 bg-transparent py-1.5 text-xs text-[#24211e] outline-none placeholder:text-[#aaa39a]"
              />
              <button type="submit" disabled={!input.trim() || isThinking} aria-label="Send message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1b1a18] text-white transition hover:bg-[#a58a6f] disabled:cursor-not-allowed disabled:opacity-40">
                <Send size={15} />
              </button>
            </form>
            <p className="mt-2 flex items-center justify-center gap-3 text-[9px] text-[#a39b91]">
              <a className="inline-flex items-center gap-1 hover:text-[#6c5845]" href="https://wa.me/919999974444?text=Hi%20Grover%20Bespoke"><MessageCircle size={10} /> WhatsApp</a>
              <a className="inline-flex items-center gap-1 hover:text-[#6c5845]" href="tel:+919999974444"><Phone size={10} /> Aerocity</a>
              <a className="inline-flex items-center gap-1 hover:text-[#6c5845]" href="mailto:groverbespoke@gmail.com"><Mail size={10} /> Email</a>
            </p>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close Grover Bespoke chat" : "Open Grover Bespoke chat"}
        aria-expanded={isOpen}
        className="flex h-14 items-center justify-center gap-2 rounded-full bg-[#171614] px-4 text-white shadow-[0_8px_28px_rgba(23,22,20,0.28)] transition hover:-translate-y-0.5 hover:bg-[#302c27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a58a6f]"
      >
        {isOpen ? <X size={19} /> : <MessageCircle size={20} strokeWidth={1.8} />}
        <span className="text-xs font-medium">{isOpen ? "Close" : "Chat with us"}</span>
      </button>
    </div>
  );
}
