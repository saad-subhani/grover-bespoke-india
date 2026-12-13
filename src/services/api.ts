const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/v1";

// ─── Types ────────────────────────────────────────────────────

export interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image_url: string | null;
  gender: "male" | "female" | "unisex";
}

export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  gender: string;
  category_id: number | null;
  price: number;
  currency: string;
}

export interface ProductImage {
  id: number;
  image_url: string;
  sort_order: number;
}

export interface ProductColor {
  id: number;
  name: string;
  code: string;
  image_url: string | null;
  is_default: boolean;
}

export interface ProductSize {
  id: number;
  size_label: string;
  is_available: boolean;
}

export interface ProductDetail extends ProductListItem {
  sku: string;
  description: string | null;
  materials: string | null;
  details: string | null;
  packaging: string | null;
  inventory_mode: "unlimited" | "tracked";
  stock_quantity: number | null;
  size_chart: string | null;
  images: ProductImage[];
  colors: ProductColor[];
  sizes: ProductSize[];
  sub_category_ids: number[];
  category: { id: number; name: string; slug: string; gender: string } | null;
}

export interface Testimonial {
  id: number;
  name: string;
  location: string;
  review: string;
  image_url: string;
  sort_order: number;
}

export interface AdminTestimonial extends Testimonial {
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ShopUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
}

export interface MyOrderItem {
  product_name: string;
  color_name: string | null;
  size_label: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface MyOrder {
  id: number;
  reference: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | string;
  source: string;
  price: number | null;
  address: string;
  message: string;
  tailoring_for?: string[];
  interested_in?: string[];
  colors?: string[];
  patterns?: string[];
  items: MyOrderItem[];
  created_at: string;
}

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  total_orders: number;
  total_spent: number;
  created_at: string;
}

export interface AdminUsersMeta {
  total_users: number;
  total_orders: number;
  registered_orders: number;
  guest_orders: number;
}

// ─── Blog Types ──────────────────────────────────────────────

export interface BlogListItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  image_url: string;
  published_date: string;
  meta_title?: string | null;
  meta_description?: string | null;
}

export interface BlogDetail extends BlogListItem {
  content: string;
}

export interface AdminBlog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image_url: string;
  status: string;
  published_date: string;
  created_at: string;
  updated_at: string;
  meta_title: string | null;
  meta_description: string | null;
}

// ─── Social Link Types ───────────────────────────────────────

export interface SocialLink {
  id: number;
  platform: string;
  url: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface PublicSocialLink {
  platform: string;
  url: string;
}

// ─── Video Types ─────────────────────────────────────────────

export interface Video {
  id: number;
  title: string;
  video_type: "youtube" | "external" | "self_hosted" | string;
  video_url: string;
  cover_image: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface PublicVideo {
  id: number;
  title: string;
  video_type: string;
  video_url: string;
  cover_image: string | null;
  sort_order: number;
}

// ─── Founder Types ───────────────────────────────────────────

export interface Founder {
  id: number;
  title: string;
  name: string;
  role: string;
  message: string;
  image_url: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export type PublicFounder = Pick<
  Founder,
  "id" | "title" | "name" | "role" | "message" | "image_url" | "sort_order"
>;

// ─── Fabric Category Types (Sample Swatches) ────────────────

export interface FabricCategory {
  id: number;
  title: string;
  description: string;
  image_url: string | null;
  sort_order?: number;
  is_active?: boolean;
}

// ─── Collection Types (Home Page Browse Collection Mosaic) ───

export interface Collection {
  id: number;
  name: string;
  gender: string;
  image_url: string | null;
  sort_order: number;
  is_active?: boolean;
  is_featured?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BookingSectionImages {
  top_image_url: string | null;
  left_image_url: string | null;
  bottom_image_url: string | null;
}

// ─── API helpers ──────────────────────────────────────────────

async function fetchAllPaginated<T>(url: string): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const res = await fetch(`${url}&page=${page}&limit=100`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();
    const data = json.data as T[];
    all.push(...data);
    totalPages = json.meta?.total_pages ?? 1;
    page++;
  }

  return all;
}

// ─── Public API functions ─────────────────────────────────────

export async function fetchCategories(params?: { gender?: string; parent_id?: number }): Promise<Category[]> {
  const searchParams = new URLSearchParams();
  if (params?.gender) searchParams.set("gender", params.gender);
  if (params?.parent_id !== undefined) searchParams.set("parent_id", String(params.parent_id));

  const res = await fetch(`${API_BASE}/categories?${searchParams.toString()}&limit=100`);
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  const json = await res.json();
  return json.data as Category[];
}

export async function fetchProducts(params?: {
  category_id?: number;
  category_slug?: string;
  gender?: string;
}): Promise<ProductListItem[]> {
  const searchParams = new URLSearchParams();
  if (params?.category_id) searchParams.set("category_id", String(params.category_id));
  if (params?.category_slug) searchParams.set("category_slug", params.category_slug);
  if (params?.gender) searchParams.set("gender", params.gender);

  return fetchAllPaginated<ProductListItem>(`${API_BASE}/products?${searchParams.toString()}`);
}

export async function fetchCategoryBySlug(slug: string): Promise<Category> {
  const res = await fetch(`${API_BASE}/categories/${slug}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Category not found");
    throw new Error(`Failed to fetch category: ${res.status}`);
  }
  const json = await res.json();
  return json.data as Category;
}

// ─── Gender URL helpers ────────────────────────────────────────

export function genderDbToSlug(gender: "male" | "female" | string): string {
  if (gender === "male") return "men";
  if (gender === "female") return "women";
  return gender; // fallback for "unisex"
}

export function genderSlugToDb(slug: string): string | null {
  if (slug === "men") return "male";
  if (slug === "women") return "female";
  return null;
}

export async function fetchProductBySlug(slug: string): Promise<ProductDetail> {
  const res = await fetch(`${API_BASE}/products/${slug}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Product not found");
    throw new Error(`Failed to fetch product: ${res.status}`);
  }
  const json = await res.json();
  return json.data as ProductDetail;
}

export async function submitEnquiry(payload: {
  name: string;
  email: string;
  contactNumber: string;
  budget: string;
  appointmentMode: string;
  service: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
  acceptedTerms: boolean;
  website?: string;
}): Promise<{ id: number; reference: string }> {
  const res = await fetch(`${API_BASE}/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Submission failed" } }));
    throw new Error(err.error?.message || "Submission failed");
  }
  const json = await res.json();
  return json.data;
}

export async function submitOrder(payload: {
  firstName: string;
  lastName?: string;
  email: string;
  contactNumber: string;
  address: string;
  tailoringFor: string[];
  interestedIn: string[];
  colors: string[];
  patterns: string[];
  message: string;
  website?: string;
}): Promise<{ id: number; reference: string }> {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: { ...getUserAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Submission failed" } }));
    throw new Error(err.error?.message || "Submission failed");
  }
  const json = await res.json();
  return json.data;
}

export async function submitCheckout(payload: {
  firstName: string;
  lastName?: string;
  email: string;
  contactNumber: string;
  address: string;
  message: string;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    currency: string;
    quantity: number;
    colorName: string | null;
    sizeLabel: string | null;
  }>;
}): Promise<{ reference: string }> {
  const res = await fetch(`${API_BASE}/orders/checkout`, {
    method: "POST",
    headers: { ...getUserAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Checkout failed" } }));
    throw new Error(err.error?.message || "Checkout failed");
  }
  const json = await res.json();
  return json.data;
}

export interface CheckoutPaymentPayload {
  firstName: string;
  lastName?: string;
  email: string;
  contactNumber: string;
  address: string;
  message: string;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    currency: string;
    quantity: number;
    colorName: string | null;
    sizeLabel: string | null;
  }>;
}

export interface RazorpayCheckoutOrder {
  orderId: number;
  reference: string;
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
}

export interface RazorpayCheckoutVerification {
  reference: string;
  paymentStatus: "paid" | "authorized" | "verification_pending" | "review_required" | "paid_stock_issue" | string;
}

export async function createRazorpayCheckoutOrder(payload: CheckoutPaymentPayload): Promise<RazorpayCheckoutOrder> {
  const res = await fetch(`${API_BASE}/payments/checkout/order`, {
    method: "POST",
    headers: { ...getUserAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({ error: { message: "Could not start the payment" } }));
  if (!res.ok) throw new Error(json.error?.message || "Could not start the payment");
  return json.data as RazorpayCheckoutOrder;
}

export async function verifyRazorpayCheckoutPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<RazorpayCheckoutVerification> {
  const res = await fetch(`${API_BASE}/payments/checkout/verify`, {
    method: "POST",
    headers: { ...getUserAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({ error: { message: "Could not verify the payment" } }));
  if (!res.ok) throw new Error(json.error?.message || "Could not verify the payment");
  return json.data as RazorpayCheckoutVerification;
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const res = await fetch(`${API_BASE}/testimonials`);
  if (!res.ok) throw new Error(`Failed to fetch testimonials: ${res.status}`);
  const json = await res.json();
  return json.data as Testimonial[];
}

// ─── Lightweight in-memory public-data cache ─────────────────────
// Caches the small, rarely-changing public collections (videos, founders,
// testimonials, social links) so repeat navigation/re-renders don't re-hit the
// network. TTL keeps edits made in the admin visible within a reasonable window.
const publicCache = new Map<string, { expires: number; data: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function cachedFetch<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = publicCache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data as T;
  const data = await fetcher();
  publicCache.set(key, { expires: Date.now() + CACHE_TTL_MS, data });
  return data;
}

export async function fetchSocialLinks(): Promise<PublicSocialLink[]> {
  return cachedFetch("social-links", async () => {
    const res = await fetch(`${API_BASE}/social-links`);
    if (!res.ok) throw new Error(`Failed to fetch social links: ${res.status}`);
    const json = await res.json();
    return json.data as PublicSocialLink[];
  });
}

export async function fetchVideos(): Promise<PublicVideo[]> {
  return cachedFetch("videos", async () => {
    const res = await fetch(`${API_BASE}/videos`);
    if (!res.ok) throw new Error(`Failed to fetch videos: ${res.status}`);
    const json = await res.json();
    return json.data as PublicVideo[];
  });
}

export async function fetchFounders(): Promise<PublicFounder[]> {
  return cachedFetch("founders", async () => {
    const res = await fetch(`${API_BASE}/founders`);
    if (!res.ok) throw new Error(`Failed to fetch founders: ${res.status}`);
    const json = await res.json();
    return json.data as PublicFounder[];
  });
}

export async function fetchFabricCategories(): Promise<FabricCategory[]> {
  return cachedFetch("fabric-categories", async () => {
    const res = await fetch(`${API_BASE}/fabric-categories`);
    if (!res.ok) throw new Error(`Failed to fetch fabric categories: ${res.status}`);
    const json = await res.json();
    return json.data as FabricCategory[];
  });
}

export async function fetchCollections(params?: { gender?: string }): Promise<Collection[]> {
  const searchParams = new URLSearchParams();
  if (params?.gender) searchParams.set("gender", params.gender);
  return cachedFetch(`collections-${params?.gender ?? "all"}`, async () => {
    const res = await fetch(`${API_BASE}/collections?${searchParams.toString()}`);
    if (!res.ok) throw new Error(`Failed to fetch collections: ${res.status}`);
    const json = await res.json();
    return json.data as Collection[];
  });
}

export async function fetchBookingSectionImages(): Promise<BookingSectionImages> {
  const res = await fetch(`${API_BASE}/booking-images`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch booking images: ${res.status}`);
  const json = await res.json();
  return json.data as BookingSectionImages;
}

// ─── User (customer) API functions ────────────────────────────

function getUserAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("user_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function registerUser(name: string, email: string, password: string, phone?: string): Promise<{ token: string; user: ShopUser }> {
  const res = await fetch(`${API_BASE}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, phone }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Signup failed" } }));
    throw new Error(err.error?.message || "Signup failed");
  }
  const json = await res.json();
  return json.data;
}

export async function loginUser(email: string, password: string): Promise<{ token: string; user: ShopUser }> {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Invalid email or password" } }));
    throw new Error(err.error?.message || "Invalid email or password");
  }
  const json = await res.json();
  return json.data;
}

export async function forgotPassword(email: string): Promise<{ reset_token: string; reset_link: string; expires_in: number }> {
  const res = await fetch(`${API_BASE}/users/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const json = await res.json().catch(() => ({ error: { message: "Something went wrong" } }));
  if (!res.ok) throw new Error(json.error?.message || "Failed to request password reset");
  return json.data;
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/users/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });
  const json = await res.json().catch(() => ({ error: { message: "Something went wrong" } }));
  if (!res.ok) throw new Error(json.error?.message || "Failed to reset password");
}

export async function getMyProfile(): Promise<ShopUser & { created_at: string; total_orders: number; total_spent: number }> {
  const res = await fetch(`${API_BASE}/users/me`, { headers: getUserAuthHeaders() });
  if (!res.ok) throw new Error("Not authenticated");
  const json = await res.json();
  return json.data;
}

export async function getMyOrders(): Promise<MyOrder[]> {
  const res = await fetch(`${API_BASE}/users/me/orders`, { headers: getUserAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch your orders");
  const json = await res.json();
  return json.data as MyOrder[];
}

export async function fetchBlogs(params?: { page?: number; limit?: number }): Promise<{ data: BlogListItem[]; meta: { total: number; total_pages: number } }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));

  const res = await fetch(`${API_BASE}/blogs?${searchParams.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch blogs: ${res.status}`);
  return res.json();
}

export async function fetchBlogBySlug(slug: string): Promise<BlogDetail> {
  const res = await fetch(`${API_BASE}/blogs/${slug}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Blog not found");
    throw new Error(`Failed to fetch blog: ${res.status}`);
  }
  const json = await res.json();
  return json.data as BlogDetail;
}

// ─── Admin API functions ──────────────────────────────────────

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("dashboard_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function adminLogin(email: string, password: string): Promise<{ token: string; admin: { id: number; name: string; email: string; role: string } }> {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Invalid credentials" } }));
    throw new Error(err.error?.message || "Login failed");
  }
  const json = await res.json();
  return json.data;
}

export async function adminGetMe(): Promise<{ id: number; name: string; email: string; role: string }> {
  const res = await fetch(`${API_BASE}/admin/me`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Not authenticated");
  const json = await res.json();
  return json.data;
}

export async function adminGetStats(): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch stats");
  const json = await res.json();
  return json.data;
}

export async function adminGetOrders(params?: Record<string, string>): Promise<{ data: unknown[]; meta: unknown }> {
  const searchParams = new URLSearchParams(params || {});
  const res = await fetch(`${API_BASE}/admin/orders?${searchParams.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch orders");
  return res.json();
}

export async function adminUpdateOrder(id: number, data: Record<string, unknown>): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/orders/${id}`, {
    method: "PATCH",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update order");
}

export async function adminGetEnquiries(params?: Record<string, string>): Promise<{ data: unknown[]; meta: unknown }> {
  const searchParams = new URLSearchParams(params || {});
  const res = await fetch(`${API_BASE}/admin/enquiries?${searchParams.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch enquiries");
  return res.json();
}

export async function adminUpdateEnquiryStatus(id: number, status: string): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/enquiries/${id}/status`, {
    method: "PATCH",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to update enquiry");
}

export async function adminGetProducts(params?: Record<string, string>): Promise<{ data: unknown[]; meta: unknown }> {
  const searchParams = new URLSearchParams(params || {});
  const res = await fetch(`${API_BASE}/admin/products?${searchParams.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function adminGetProduct(id: number): Promise<unknown> {
  const res = await fetch(`${API_BASE}/admin/products/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch product");
  const json = await res.json();
  return json.data;
}

export async function adminCreateProduct(data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${API_BASE}/admin/products`, {
    method: "POST",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create product" } }));
    throw new Error(err.error?.message || "Failed to create product");
  }
  const json = await res.json();
  return json.data;
}

export async function adminUpdateProduct(id: number, data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "PUT",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update product" } }));
    throw new Error(err.error?.message || "Failed to update product");
  }
  const json = await res.json();
  return json.data;
}

export async function adminToggleProductStatus(id: number, status: "active" | "inactive"): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${id}/status`, {
    method: "PATCH",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to toggle status");
}

export async function adminUpdateProductInventory(id: number, inventory_mode: string, stock_quantity?: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${id}/inventory`, {
    method: "PATCH",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ inventory_mode, stock_quantity }),
  });
  if (!res.ok) throw new Error("Failed to update inventory");
}

export async function adminDeleteProduct(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete product");
}

export async function adminGetCategories(): Promise<unknown[]> {
  const res = await fetch(`${API_BASE}/admin/categories`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch categories");
  const json = await res.json();
  return json.data;
}

export async function adminCreateCategory(payload: { name: string; slug: string; gender: string; parent_id: number | null }): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/categories`, {
    method: "POST",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create category" } }));
    throw new Error(err.error?.message || "Failed to create category");
  }
}

export async function adminUpdateCategory(id: number, payload: { name: string; slug: string; gender: string; image_url: string | null; parent_id: number | null }): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/categories/${id}`, {
    method: "PUT",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update category" } }));
    throw new Error(err.error?.message || "Failed to update category");
  }
}

export async function adminUploadProductImages(productId: number, files: File[]): Promise<unknown[]> {
  const formData = new FormData();
  files.forEach((f) => formData.append("images", f));
  const token = localStorage.getItem("dashboard_token");
  const res = await fetch(`${API_BASE}/admin/products/${productId}/images`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to upload images" } }));
    throw new Error(err.error?.message || "Failed to upload images");
  }
  const json = await res.json();
  return json.data as unknown[];
}

export async function adminUploadProductSizeChart(productId: number, file: File): Promise<{ size_chart: string }> {
  const formData = new FormData();
  formData.append("size_chart", file);
  const token = localStorage.getItem("dashboard_token");
  const res = await fetch(`${API_BASE}/admin/products/${productId}/size-chart`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to upload size chart" } }));
    throw new Error(err.error?.message || "Failed to upload size chart");
  }
  const json = await res.json();
  return json.data as { size_chart: string };
}

export async function adminDeleteProductSizeChart(productId: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${productId}/size-chart`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete size chart");
}

export async function adminDeleteProductImage(productId: number, imageId: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${productId}/images/${imageId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete image");
}

export async function adminReorderProductImages(productId: number, imageIds: number[]): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/products/${productId}/images/reorder`, {
    method: "PATCH",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ image_ids: imageIds }),
  });
  if (!res.ok) throw new Error("Failed to reorder images");
}

export async function adminUploadCategoryImage(categoryId: number, file: File): Promise<void> {
  const formData = new FormData();
  formData.append("image", file);
  const token = localStorage.getItem("dashboard_token");
  const res = await fetch(`${API_BASE}/admin/categories/${categoryId}/image`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to upload category image");
}

export async function adminGetTestimonials(): Promise<AdminTestimonial[]> {
  const res = await fetch(`${API_BASE}/admin/testimonials`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch testimonials");
  const json = await res.json();
  return (json.data as Array<Record<string, unknown>>).map((t) => ({
    id: t.id,
    name: t.name,
    location: t.location,
    review: t.review,
    image_url: t.imageUrl ?? t.image_url ?? "",
    sort_order: t.sortOrder ?? t.sort_order ?? 0,
    is_active: t.isActive ?? t.is_active ?? true,
    created_at: t.createdAt ?? t.created_at,
    updated_at: t.updatedAt ?? t.updated_at,
  }));
}

export async function adminCreateTestimonial(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/testimonials`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create testimonial" } }));
    throw new Error(err.error?.message || "Failed to create testimonial");
  }
}

export async function adminUpdateTestimonial(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/testimonials/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update testimonial" } }));
    throw new Error(err.error?.message || "Failed to update testimonial");
  }
}

export async function adminDeleteTestimonial(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/testimonials/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete testimonial");
}

export async function adminGetUsers(): Promise<{ data: AdminUserRow[]; meta: AdminUsersMeta }> {
  const res = await fetch(`${API_BASE}/admin/users`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export async function adminGetUser(id: number): Promise<AdminUserRow & { orders: Array<{
  id: number;
  reference: string;
  status: string;
  source: string;
  price: number | null;
  items_count: number;
  created_at: string;
}> }> {
  const res = await fetch(`${API_BASE}/admin/users/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch user");
  const json = await res.json();
  return json.data;
}

export async function adminGetBlogs(params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<{ data: AdminBlog[]; meta: { total: number; total_pages: number } }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.status) searchParams.set("status", params.status);

  const res = await fetch(`${API_BASE}/admin/blogs?${searchParams.toString()}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch blogs");
  const json = await res.json();
  const data = (json.data as Array<Record<string, unknown>>).map((d) => ({
    id: d.id,
    title: d.title,
    slug: d.slug,
    excerpt: d.excerpt,
    content: d.content,
    image_url: d.imageUrl ?? d.image_url ?? null,
    status: d.status,
    published_date: d.publishedDate ?? d.published_date ?? null,
    created_at: d.createdAt ?? d.created_at,
    updated_at: d.updatedAt ?? d.updated_at,
    meta_title: d.metaTitle ?? d.meta_title ?? null,
    meta_description: d.metaDescription ?? d.meta_description ?? null,
  }));
  return { data: data as AdminBlog[], meta: json.meta };
}

export async function adminGetBlog(id: number): Promise<AdminBlog> {
  const res = await fetch(`${API_BASE}/admin/blogs/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch blog");
  const json = await res.json();
  const d = json.data;
  return {
    id: d.id,
    title: d.title,
    slug: d.slug,
    excerpt: d.excerpt,
    content: d.content,
    image_url: d.imageUrl ?? d.image_url ?? "",
    status: d.status,
    published_date: d.publishedDate ?? d.published_date ?? null,
    created_at: d.createdAt ?? d.created_at,
    updated_at: d.updatedAt ?? d.updated_at,
    meta_title: d.metaTitle ?? d.meta_title ?? null,
    meta_description: d.metaDescription ?? d.meta_description ?? null,
  };
}

export async function adminCreateBlog(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/blogs`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create blog" } }));
    throw new Error(err.error?.message || "Failed to create blog");
  }
}

export async function adminUpdateBlog(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/blogs/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update blog" } }));
    throw new Error(err.error?.message || "Failed to update blog");
  }
}

export async function adminUploadImage(file: File, endpoint = `${API_BASE}/admin/images`): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(endpoint, {
    method: "POST",
    headers: getAuthHeaders(),
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to upload image" } }));
    throw new Error(err.error?.message || "Failed to upload image");
  }
  const json = await res.json();
  return json.data?.url as string;
}

export async function adminDeleteBlog(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/blogs/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete blog");
}

// ─── Admin: Social Links ─────────────────────────────────────

export async function adminGetSocialLinks(): Promise<SocialLink[]> {
  const res = await fetch(`${API_BASE}/admin/social-links`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch social links");
  const json = await res.json();
  return json.data as SocialLink[];
}

export async function adminUpdateSocialLink(id: number, url: string): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/social-links/${id}`, {
    method: "PUT",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ url: url.trim() || null }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update social link" } }));
    throw new Error(err.error?.message || "Failed to update social link");
  }
}

// ─── Admin: Videos ───────────────────────────────────────────

export async function adminGetVideos(): Promise<Video[]> {
  const res = await fetch(`${API_BASE}/admin/videos`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch videos");
  const json = await res.json();
  return json.data as Video[];
}

export async function adminGetVideo(id: number): Promise<Video> {
  const res = await fetch(`${API_BASE}/admin/videos/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch video");
  const json = await res.json();
  return json.data as Video;
}

export async function adminCreateVideo(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/videos`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create video" } }));
    throw new Error(err.error?.message || "Failed to create video");
  }
}

export async function adminUpdateVideo(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/videos/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update video" } }));
    throw new Error(err.error?.message || "Failed to update video");
  }
}

export async function adminDeleteVideo(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/videos/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete video");
}

// ─── Admin: Founders ─────────────────────────────────────────

export async function adminGetFounders(): Promise<Founder[]> {
  const res = await fetch(`${API_BASE}/admin/founders`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch founders");
  const json = await res.json();
  return json.data as Founder[];
}

export async function adminGetFounder(id: number): Promise<Founder> {
  const res = await fetch(`${API_BASE}/admin/founders/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch founder");
  const json = await res.json();
  return json.data as Founder;
}

export async function adminCreateFounder(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/founders`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create founder" } }));
    throw new Error(err.error?.message || "Failed to create founder");
  }
}

export async function adminUpdateFounder(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/founders/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update founder" } }));
    throw new Error(err.error?.message || "Failed to update founder");
  }
}

export async function adminDeleteFounder(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/founders/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete founder");
}

// ─── Admin: Fabric Categories (Sample Swatches) ──────────────

export async function adminGetFabricCategories(): Promise<FabricCategory[]> {
  const res = await fetch(`${API_BASE}/admin/fabric-categories`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch fabric categories");
  const json = await res.json();
  return json.data as FabricCategory[];
}

export async function adminGetFabricCategory(id: number): Promise<FabricCategory> {
  const res = await fetch(`${API_BASE}/admin/fabric-categories/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch fabric category");
  const json = await res.json();
  return json.data as FabricCategory;
}

export async function adminCreateFabricCategory(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/fabric-categories`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create fabric category" } }));
    throw new Error(err.error?.message || "Failed to create fabric category");
  }
}

export async function adminUpdateFabricCategory(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/fabric-categories/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update fabric category" } }));
    throw new Error(err.error?.message || "Failed to update fabric category");
  }
}

export async function adminDeleteFabricCategory(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/fabric-categories/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete fabric category");
}

// ─── Admin: Collections (Home Page Browse Collection Mosaic) ─

export async function adminGetBookingSectionImages(): Promise<BookingSectionImages> {
  const res = await fetch(`${API_BASE}/admin/booking-images`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch booking section images");
  const json = await res.json();
  return json.data as BookingSectionImages;
}

export async function adminUpdateBookingSectionImages(images: BookingSectionImages): Promise<BookingSectionImages> {
  const res = await fetch(`${API_BASE}/admin/booking-images`, {
    method: "PUT",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(images),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update booking images" } }));
    throw new Error(err.error?.message || "Failed to update booking images");
  }
  const json = await res.json();
  return json.data as BookingSectionImages;
}

export async function adminGetCollections(gender?: string): Promise<Collection[]> {
  const qs = gender ? `?gender=${encodeURIComponent(gender)}` : "";
  const res = await fetch(`${API_BASE}/admin/collections${qs}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch collections");
  const json = await res.json();
  return json.data as Collection[];
}

export async function adminGetCollection(id: number): Promise<Collection> {
  const res = await fetch(`${API_BASE}/admin/collections/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch collection");
  const json = await res.json();
  return json.data as Collection;
}

export async function adminCreateCollection(payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/collections`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to create collection" } }));
    throw new Error(err.error?.message || "Failed to create collection");
  }
}

export async function adminUpdateCollection(id: number, payload: FormData): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/collections/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: payload,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Failed to update collection" } }));
    throw new Error(err.error?.message || "Failed to update collection");
  }
}

export async function adminDeleteCollection(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/collections/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete collection");
}
