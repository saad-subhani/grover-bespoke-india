import { useEffect, useRef, useState } from "react";
import type { TouchEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, Minus, Plus, Ruler, Share2, Truck, X } from "lucide-react";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import RelatedProducts from "../components/RelatedProducts";
import { Breadcrumb } from "../components/design-system";
import { fetchProductBySlug, type ProductDetail } from "../services/api";
import { useCart } from "../context/CartContext";
import { usePageMeta } from "../lib/usePageMeta";

export default function DetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  usePageMeta(
    product ? `${product.name} | Grover Bespoke` : "Product | Grover Bespoke",
    product ? `Explore ${product.name} at Grover Bespoke - premium materials and a custom fit made for you.` : undefined
  );
  const [openSections, setOpenSections] = useState<string[]>(["Description", "Materials"]);
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const galleryTouchStart = useRef<{ x: number; y: number } | null>(null);
  const navigate = useNavigate();
  const { addItem, openSideCart } = useCart();

  useEffect(() => {
    if (!slug) {
      setError("Product not found");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    fetchProductBySlug(slug)
      .then((data) => {
        if (data.slug !== slug) {
          navigate(`/detail-page/${data.slug}`, { replace: true });
          return;
        }
        setProduct(data);
        setSelectedImageId(data.images?.[0]?.id ?? null);
        // Set default selections
        const defaultColor = data.colors?.find((c) => c.is_default) || data.colors?.[0];
        if (defaultColor) setSelectedColor(defaultColor.id);
        const defaultSize = data.sizes?.find((s) => s.is_available) || data.sizes?.[0];
        if (defaultSize) setSelectedSize(defaultSize.id);
      })
      .catch((err) => {
        setError(err.message || "Failed to load product");
      })
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const toggleSection = (title: string) => {
    setOpenSections((current) =>
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title]
    );
  };

  const moveMobileGallery = (direction: -1 | 1) => {
    const images = product?.images ?? [];
    if (images.length < 2) return;
    const currentIndex = Math.max(0, images.findIndex((image) => image.id === selectedImageId));
    const nextIndex = (currentIndex + direction + images.length) % images.length;
    setSelectedImageId(images[nextIndex].id);
  };

  const handleGalleryTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    galleryTouchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const handleGalleryTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = galleryTouchStart.current;
    galleryTouchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;

    const deltaX = event.changedTouches[0].clientX - start.x;
    const deltaY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    moveMobileGallery(deltaX < 0 ? 1 : -1);
  };

  const isOutOfStock = product?.inventory_mode === "tracked" && (product.stock_quantity ?? 0) <= 0;

  // Close the size chart modal with Escape and lock body scroll while it's open
  useEffect(() => {
    if (!sizeChartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSizeChartOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [sizeChartOpen]);

  if (loading) {
    return (
      <main className="min-h-screen bg-white text-[#2c2c2c]">
        <header className="border-b border-[#e6e6e6] bg-white">
          <Navbar />
        </header>
        <div className="flex items-center justify-center py-32">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-white text-[#2c2c2c]">
        <header className="border-b border-[#e6e6e6] bg-white">
          <Navbar />
        </header>
        <div className="flex flex-col items-center justify-center py-32">
          <p className="text-lg text-gray-500">{error || "Product not found"}</p>
        </div>
        <Footer />
      </main>
    );
  }

  const breadcrumb = `Home / ${product.gender === "male" ? "Men" : product.gender === "female" ? "Women" : "Unisex"} / ${product.category?.name || "Products"} / ${product.name}`;

  const infoSections = [
    { title: "Description", content: product.description },
    { title: "Materials", content: product.materials },
    { title: "Details", content: product.details },
  ].filter((s) => s.content);

  return (
    <main className="min-h-screen bg-white text-[#2c2c2c]">
      <header className="border-b border-[#e6e6e6] bg-white">
        <Navbar />
      </header>

      <div className="px-8 py-9">
        <Breadcrumb items={breadcrumb} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        <section className="bg-white">
          {/* Phone gallery: one main image and centered, clickable thumbnails. */}
          <div className="bg-white px-4 pb-8 md:hidden">
            <div className="mx-auto max-w-[850px]">
              {product.images && product.images.length > 0 ? (
                <>
                  {(() => {
                    const activeImage = product.images.find((image) => image.id === selectedImageId) ?? product.images[0];
                    return (
                      <div
                        className="relative mx-auto aspect-[4/5] max-h-[880px] select-none overflow-hidden bg-[#f2f2f2]"
                        onTouchStart={handleGalleryTouchStart}
                        onTouchEnd={handleGalleryTouchEnd}
                        onTouchCancel={() => { galleryTouchStart.current = null; }}
                        style={{ touchAction: "pan-y" }}
                        aria-label="Swipe to browse product images"
                      >
                        <img
                          key={activeImage.id}
                          src={activeImage.image_url}
                          alt={`${product.name} ? main view`}
                          draggable={false}
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          className="h-full w-full object-contain object-top"
                        />
                      </div>
                    );
                  })()}

                  {product.images.length > 1 && (
                    <div className="mt-5 max-w-full overflow-x-auto pb-2" aria-label="Product image thumbnails">
                      <div className="flex w-max min-w-full justify-center gap-3">
                        {product.images.map((image, index) => (
                          <button
                            key={image.id}
                            type="button"
                            onClick={() => setSelectedImageId(image.id)}
                            aria-label={`Show product image ${index + 1}`}
                            aria-pressed={selectedImageId === image.id}
                            className={`h-20 w-16 shrink-0 overflow-hidden rounded border bg-[#f2f2f2] transition sm:h-24 sm:w-20 ${
                              selectedImageId === image.id ? "border-black ring-1 ring-black" : "border-transparent hover:border-black/40"
                            }`}
                          >
                            <img
                              src={image.image_url}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex aspect-[4/5] max-h-[880px] items-center justify-center bg-[#f2f2f2]">
                  <p className="text-gray-400">No images available</p>
                </div>
              )}
            </div>
          </div>

          {/* Desktop/tablet: preserve the original stacked product gallery. */}
          <div className="hidden grid-cols-1 bg-white md:grid">
            {product.images && product.images.length > 0 ? (
              product.images.map((image, idx) => (
                <div key={image.id} className="h-[880px] overflow-hidden border-b border-white bg-[#f2f2f2]">
                  <img
                    src={image.image_url}
                    alt={`${product.name} view`}
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ))
            ) : (
              <div className="flex h-[880px] items-center justify-center bg-[#f2f2f2]">
                <p className="text-gray-400">No images available</p>
              </div>
            )}
          </div>
        </section>

        <aside className="bg-white">
          <div className="sticky top-0 min-h-screen px-10 pb-10 pt-0">
            <div className="flex items-start justify-between gap-5">
              <p
                className="text-[12px] uppercase tracking-wide text-[#8a8a8a]"
                style={{ fontFamily: "Open Sans", fontWeight: 500 }}
              >
                SKU: {product.sku}
              </p>
              <div className="flex items-center gap-4 text-black">
                <Heart className="h-5 w-5" strokeWidth={1.7} />
                <Share2 className="h-5 w-5" strokeWidth={1.7} />
              </div>
            </div>

            <h1 className="product-title-singular mt-4 max-w-[480px] font-semibold leading-[1.02] tracking-[-0.045em] text-[#3d3d3d]">
              {product.name}
            </h1>

            <p className="mt-8 text-[24px] text-[#777]" style={{ fontFamily: "Poppins", fontWeight: 500 }}>
              {product.currency === "INR" ? "₹" : product.currency}{" "}
              {product.price?.toLocaleString()}
            </p>

            {product.colors && product.colors.length > 0 && (
              <div className="mt-8 border-t border-[#e3e3e3] pt-7">
                <p className="detail-label">Colors</p>
                <div className="mt-4 flex gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColor(color.id)}
                      className="text-left"
                    >
                      <div
                        className={`h-[76px] w-[62px] overflow-hidden rounded-[3px] bg-[#f2f2f2] ${
                          selectedColor === color.id ? "ring-1 ring-black" : ""
                        }`}
                      >
                        {color.image_url ? (
                          <img
                            src={color.image_url}
                            alt={`${color.name} suit color`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[10px] text-gray-400">
                            {color.name}
                          </div>
                        )}
                      </div>
                      <p
                        className="mt-2 text-[12px] text-[#2d2d2d]"
                        style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                      >
                        {color.name} ({color.code})
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-9 border-t border-[#e3e3e3] pt-7">
                <div className="flex items-center justify-between">
                  <p className="detail-label">Select your size</p>
                  {product.size_chart && (
                    <button
                      type="button"
                      onClick={() => setSizeChartOpen(true)}
                      className="flex items-center gap-1 text-[12px] uppercase text-black underline underline-offset-2"
                      style={{ fontFamily: "Open Sans", fontWeight: 700 }}
                    >
                      <Ruler className="h-4 w-4" />
                      Size Chart
                    </button>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-4">
                  {product.sizes.map((size) => {
                    const disabled = !size.is_available;
                    const active = selectedSize === size.id;

                    return (
                      <button
                        key={size.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedSize(size.id)}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border text-[13px] transition ${
                          active
                            ? "border-black bg-black text-white"
                            : disabled
                              ? "border-[#e2e2e2] text-[#cfcfcf]"
                              : "border-[#767676] text-black hover:border-black"
                        }`}
                        style={{ fontFamily: "Open Sans", fontWeight: 600 }}
                      >
                        {size.size_label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!product.sizes?.length && product.size_chart && (
              <div className="mt-9 border-t border-[#e3e3e3] pt-7">
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="flex items-center gap-2 text-[12px] uppercase text-black underline underline-offset-2"
                  style={{ fontFamily: "Open Sans", fontWeight: 700 }}
                >
                  <Ruler className="h-4 w-4" />
                  View Size Chart
                </button>
              </div>
            )}

            <div className="mt-9 flex items-start justify-between gap-4 border-t border-[#e3e3e3] py-8">
              <div className="min-w-0 flex-1">
                <h2 style={{ fontFamily: "EditorsNote", fontSize: 24, fontWeight: 400 }}>
                  Need help before you buy?
                </h2>
                <p
                  className="mt-4 max-w-[330px] text-[14px] leading-[1.35] text-[#9a9a9a]"
                  style={{ fontFamily: "Open Sans", fontWeight: 600 }}
                >
                  Questions about size, customisation, or delivery? WhatsApp us for instant help.
                </p>
              </div>
              <a
                href="https://wa.me/919999974444?text=Hi%20Grover%20Bespoke"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-opacity hover:opacity-90"
              >
                <svg width="20" height="20" viewBox="0 0 448 512" fill="white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.4-13.2 37-26 4.6-12.8 4.6-23.8 3.2-26.1-1.3-2.3-3.5-3.7-9-6.5z"/>
                </svg>
              </a>
            </div>

            <div className="border-t border-[#e3e3e3] pt-6">
              {isOutOfStock ? (
                <div className="mt-6">
                  <div className="rounded-[2px] bg-red-50 p-4 text-center">
                    <p className="text-sm font-semibold text-red-600">Out of Stock</p>
                    <p className="mt-1 text-xs text-red-500">This product is currently out of stock.</p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid gap-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 rounded-[2px] border border-gray-300 px-4 py-3">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-gray-500 hover:text-black"><Minus className="h-4 w-4" /></button>
                      <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                      <button type="button" onClick={() => setQuantity(quantity + 1)} className="text-gray-500 hover:text-black"><Plus className="h-4 w-4" /></button>
                    </div>
                    <span className="text-xs text-gray-400">Qty</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!product) return;
                      const color = product.colors?.find((c) => c.id === selectedColor);
                      const size = product.sizes?.find((s) => s.id === selectedSize);
                      addItem({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        image_url: product.images?.[0]?.image_url ?? null,
                        price: product.price,
                        currency: product.currency,
                        colorId: selectedColor,
                        colorName: color?.name ?? null,
                        sizeId: selectedSize,
                        sizeLabel: size?.size_label ?? null,
                        quantity,
                        inventoryMode: product.inventory_mode,
                        availableStock: product.stock_quantity,
                      });
                      openSideCart();
                    }}
                    className="h-[52px] rounded-[2px] bg-black text-[14px] font-semibold text-white"
                    style={{ fontFamily: "Open Sans" }}
                  >
                    Add To Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!product) return;
                      const color = product.colors?.find((c) => c.id === selectedColor);
                      const size = product.sizes?.find((s) => s.id === selectedSize);
                      addItem({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        image_url: product.images?.[0]?.image_url ?? null,
                        price: product.price,
                        currency: product.currency,
                        colorId: selectedColor,
                        colorName: color?.name ?? null,
                        sizeId: selectedSize,
                        sizeLabel: size?.size_label ?? null,
                        quantity,
                        inventoryMode: product.inventory_mode,
                        availableStock: product.stock_quantity,
                      });
                      navigate("/checkout");
                    }}
                    className="h-[52px] rounded-[2px] border border-black bg-white text-[14px] font-semibold text-black"
                    style={{ fontFamily: "Open Sans" }}
                  >
                    Buy It Now
                  </button>
                </div>
              )}

              <div className="mt-6 flex items-start gap-2 text-[12px] leading-[1.6] text-[#999]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                <Truck className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p>Free shipping.</p>
                  <p className="mt-1">Custom-made orders cannot be returned or exchanged.</p>
                  <p className="mt-1">After your order, our team will contact you to arrange measurements.</p>
                </div>
              </div>

              {/* Custom Fabric */}
              <div className="mt-10 border-t border-[#e3e3e3] pt-10">
                <p
                  className="text-[11px] uppercase tracking-widest text-[#9a9a9a]"
                  style={{ fontFamily: "Open Sans", fontWeight: 600 }}
                >
                  Custom Fabric
                </p>
                <h2
                  className="mt-4 text-[22px] font-semibold leading-tight text-[#3d3d3d]"
                  style={{ fontFamily: "Open Sans" }}
                >
                  Looking for a different fabric?
                </h2>
                <p
                  className="mt-4 text-[13px] leading-[1.6] text-[#9a9a9a]"
                  style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                >
                  Explore our fabric collection and choose the fabric that best suits your style. Found
                  something you like? Send us an enquiry and our team will get in touch to assist you.
                </p>
                <div className="mt-6 flex items-center gap-6">
                  <a
                    href="/swatches"
                    className="text-[13px] font-semibold uppercase tracking-wide text-black underline underline-offset-4 transition hover:text-gray-600"
                    style={{ fontFamily: "Open Sans" }}
                  >
                    View Fabric Collection →
                  </a>
                  <a
                    href="/enquire-now"
                    className="text-[13px] font-semibold uppercase tracking-wide text-black underline underline-offset-4 transition hover:text-gray-600"
                    style={{ fontFamily: "Open Sans" }}
                  >
                    Inquire Now →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {infoSections.length > 0 && (
        <section className="px-8 py-14">
          <div className="mx-auto grid max-w-[980px] gap-x-16 gap-y-0 lg:grid-cols-2">
            {infoSections.map((section) => {
              const isOpen = openSections.includes(section.title);

              return (
                <div key={section.title} className="border-b border-[#d9d9d9]">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-5 py-5 text-left"
                  >
                    <span
                      className="text-[14px] font-semibold text-black"
                      style={{ fontFamily: "Open Sans" }}
                    >
                      {section.title}
                    </span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-black" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-black" />
                    )}
                  </button>

                  {isOpen && (
                    <div
                      className="max-w-[610px] pb-7 text-[11px] leading-[1.7] text-[#8a8a8a] prose prose-sm prose-p:my-0 prose-ul:pl-4 prose-ol:pl-4 prose-li:my-0.5 prose-strong:text-[#8a8a8a] prose-headings:text-[#8a8a8a]"
                      style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                      dangerouslySetInnerHTML={{ __html: section.content }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {sizeChartOpen && product.size_chart && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Size chart">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSizeChartOpen(false)} />
          <div className="relative mx-4 max-h-[92vh] w-auto max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-8">
              <h2
                className="text-[14px] font-semibold uppercase tracking-wide text-black"
                style={{ fontFamily: "Open Sans" }}
              >
                Size Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                aria-label="Close size chart"
                className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={product.size_chart}
              alt={`${product.name} size chart`}
              loading="lazy"
              decoding="async"
              className="mx-auto max-h-[80vh] w-auto object-contain"
            />
          </div>
        </div>
      )}

      <RelatedProducts categoryId={product.category_id} gender={product.gender} excludeId={product.id} />
      <BookingSection />
      <Footer />
    </main>
  );
}
