import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  PlusCircle,
  Search,
  ExternalLink,
  Edit,
  Power,
  Package,
  Layers,
  Filter,
} from "lucide-react";

interface Variant {
  id: number;
  sku: string;
  size: string | null;
  color: string | null;
  stock_quantity: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  division: string;
  product_type: string;
  base_price: string;
  sale_price: string | null;
  primary_image: string;
  status: string;
  category?: {
    id: number;
    name: string;
  };
  variants?: Variant[];
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface ProductsIndexProps {
  products: {
    data: Product[];
    links: PaginationLink[];
    total: number;
    from: number;
    to: number;
  };
  categories: Array<{ id: number; name: string }>;
  filters: {
    search?: string;
    division?: string;
    category_id?: string;
  };
}

export default function Index({ products, categories, filters }: ProductsIndexProps) {
  const [search, setSearch] = useState(filters.search || "");
  const [division, setDivision] = useState(filters.division || "");
  const [categoryId, setCategoryId] = useState(filters.category_id || "");

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      "/admin/products",
      { search, division, category_id: categoryId },
      { preserveState: true }
    );
  };

  const handleToggleStatus = (product: Product) => {
    if (confirm(`Change status of "${product.name}" to ${product.status === "active" ? "DRAFT" : "ACTIVE"}?`)) {
      router.patch(`/admin/products/${product.id}/toggle-status`, {}, { preserveScroll: true });
    }
  };

  return (
    <AdminLayout title="Products & Catalogue">
      <Head title="Products & Media — Glows Collections Admin" />

      <div className="space-y-6">
        {/* Header Action Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-serif text-brand-charcoal">
              Catalogue & Media Management
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Total {products.total} products registered in the luxury inventory ledger.
            </p>
          </div>

          <Button asChild variant="gold" size="sm" className="shadow-sm">
            <Link href="/admin/products/create">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Add New Product & Photos
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <form
          onSubmit={handleFilter}
          className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-3 items-center"
        >
          <div className="flex-1 min-w-[200px] relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
            />
          </div>

          <select
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="text-xs rounded-lg border-gray-200 py-1.5 focus:border-brand-emerald-500"
          >
            <option value="">All Divisions</option>
            <option value="pleats">Pleated Skirts</option>
            <option value="fabrics">Fabrics & Textiles</option>
            <option value="headwear">Fascinators & Auto-Gele</option>
            <option value="women">Women's Fashion / Boubous</option>
            <option value="men">Men's Fashion / Agbadas</option>
            <option value="accessories">Accessories</option>
          </select>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="text-xs rounded-lg border-gray-200 py-1.5 focus:border-brand-emerald-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <Button type="submit" variant="outline" size="sm" className="text-xs">
            Filter
          </Button>
        </form>

        {/* Products Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-gray-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Item & Silhouette</th>
                  <th className="py-3 px-4">SKU / Division</th>
                  <th className="py-3 px-4 text-right">Base Price</th>
                  <th className="py-3 px-4 text-center">Variants & Stock</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      No products found matching your filters.
                    </td>
                  </tr>
                ) : (
                  products.data.map((p) => {
                    const totalStock = (p.variants || []).reduce(
                      (acc, v) => acc + parseFloat(v.stock_quantity || "0"),
                      0
                    );

                    return (
                      <tr key={p.id} className="hover:bg-gray-50/50 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={p.primary_image || "/images/placeholder.jpg"}
                              alt={p.name}
                              className="w-11 h-14 object-cover rounded-md border border-gray-200 shadow-sm flex-shrink-0"
                            />
                            <div>
                              <div className="font-semibold text-brand-charcoal text-xs">
                                {p.name}
                              </div>
                              <div className="text-[11px] text-gray-500 mt-0.5">
                                {p.category?.name || "Uncategorized"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-mono text-[11px] text-brand-emerald-800 font-semibold">
                            {p.sku}
                          </div>
                          <Badge variant="outline" className="text-[9px] uppercase mt-1">
                            {p.division}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="font-semibold text-brand-charcoal">
                            {formatNaira(p.base_price)}
                          </div>
                          {p.sale_price && (
                            <div className="text-[10px] text-emerald-600 line-through">
                              {formatNaira(p.sale_price)}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="font-medium text-brand-charcoal">
                            {p.variants?.length || 0} variant(s)
                          </div>
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            {totalStock > 0 ? (
                              <span className="text-emerald-700 font-semibold">
                                {totalStock.toFixed(totalStock % 1 !== 0 ? 2 : 0)} units
                              </span>
                            ) : (
                              <span className="text-rose-600 font-semibold">Out of Stock</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p)}
                            title="Click to toggle active / draft"
                          >
                            <Badge
                              variant={p.status === "active" ? "success" : "secondary"}
                              className="cursor-pointer capitalize text-[10px]"
                            >
                              {p.status}
                            </Badge>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-3">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="text-brand-emerald-700 hover:text-brand-emerald-900 inline-flex items-center text-xs font-semibold"
                            title="Edit Product & Inventory"
                          >
                            <Edit className="w-3.5 h-3.5 mr-0.5" />
                            Edit
                          </Link>
                          <a
                            href={`/shop/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-brand-emerald-700 inline-flex items-center text-xs"
                            title="Preview on Storefront"
                          >
                            <ExternalLink className="w-3.5 h-3.5 mr-0.5" />
                            View
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {products.links && products.links.length > 3 && (
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <div>
                Showing {products.from || 0} to {products.to || 0} of {products.total} entries
              </div>
              <div className="flex space-x-1">
                {products.links.map((link, i) => (
                  <Link
                    key={i}
                    href={link.url || "#"}
                    className={`px-3 py-1 rounded text-xs transition ${
                      link.active
                        ? "bg-brand-emerald-800 text-white font-semibold"
                        : "text-gray-600 hover:bg-gray-100"
                    } ${!link.url ? "opacity-40 pointer-events-none" : ""}`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
