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
  images: ProductImage[];
  colors: ProductColor[];
  sizes: ProductSize[];
  sub_category_ids: number[];
  category: { id: number; name: string; slug: string; gender: string } | null;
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
}): Promise<{ id: number; reference: string }> {
  const res = await fetch(`${API_BASE}/orders`, {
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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Checkout failed" } }));
    throw new Error(err.error?.message || "Checkout failed");
  }
  const json = await res.json();
  return json.data;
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

export async function adminUploadProductImages(productId: number, files: File[]): Promise<void> {
  const formData = new FormData();
  files.forEach((f) => formData.append("images", f));
  const token = localStorage.getItem("dashboard_token");
  const res = await fetch(`${API_BASE}/admin/products/${productId}/images`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to upload images");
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