import React, { useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  Boxes,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  History,
  Search,
  Filter,
  ArrowUpDown,
  Edit,
  X,
  PlusCircle,
  MinusCircle,
  Scissors,
  Sparkles,
  RefreshCw,
  Archive,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  sku: string;
  slug: string;
  division: string;
  primary_image: string;
  base_price: string;
  sale_price: string | null;
  category?: {
    id: number;
    name: string;
  };
}

interface Variant {
  id: number;
  product_id: number;
  sku: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  length_meters: string | number | null;
  stock_quantity: string | number;
  low_stock_threshold: string | number;
  price_override: string | number | null;
  is_active: boolean;
  product: Product;
}

interface StockMovement {
  id: number;
  product_variant_id: number;
  type: "initial" | "purchase" | "sale" | "adjustment" | "damage" | "return";
  quantity_change: string | number;
  previous_quantity: string | number;
  new_quantity: string | number;
  reference_type: string | null;
  reference_id: string | null;
  notes: string | null;
  created_at: string;
  variant?: {
    id: number;
    sku: string;
    size: string | null;
    color: string | null;
    product?: {
      id: number;
      name: string;
      division: string;
    };
  };
  creator?: {
    id: number;
    name: string;
    email: string;
  };
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface PaginatedData<T> {
  data: T[];
  current_page: number;
  last_page: number;
  from: number;
  to: number;
  total: number;
  links: PaginationLink[];
}

interface Metrics {
  totalVariants: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  inventoryValuation: number;
}

interface InventoryIndexProps {
  activeTab: "stock" | "movements";
  metrics: Metrics;
  variants: PaginatedData<Variant>;
  movements: PaginatedData<StockMovement>;
  filters: {
    tab?: string;
    search?: string;
    division?: string;
    stock_status?: string;
    movement_search?: string;
    movement_type?: string;
  };
}

export default function Index({
  activeTab = "stock",
  metrics,
  variants,
  movements,
  filters,
}: InventoryIndexProps) {
  const [tab, setTab] = useState<"stock" | "movements">(activeTab);

  // Filter states for Stock Tab
  const [search, setSearch] = useState(filters.search || "");
  const [division, setDivision] = useState(filters.division || "");
  const [stockStatus, setStockStatus] = useState(filters.stock_status || "");

  // Filter states for Movements Tab
  const [movementSearch, setMovementSearch] = useState(filters.movement_search || "");
  const [movementType, setMovementType] = useState(filters.movement_type || "");

  // Modal state for Quick Adjust
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);

  const {
    data: adjustData,
    setData: setAdjustData,
    post: submitAdjust,
    processing: adjusting,
    reset: resetAdjust,
    errors: adjustErrors,
  } = useForm({
    product_variant_id: 0,
    type: "adjustment" as "purchase" | "adjustment" | "damage" | "return",
    quantity_change: "" as number | string,
    notes: "",
  });

  const handleStockFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      "/admin/inventory",
      {
        tab: "stock",
        search: search || undefined,
        division: division || undefined,
        stock_status: stockStatus || undefined,
      },
      { preserveState: true }
    );
  };

  const handleResetStockFilters = () => {
    setSearch("");
    setDivision("");
    setStockStatus("");
    router.get("/admin/inventory", { tab: "stock" });
  };

  const handleMovementFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      "/admin/inventory",
      {
        tab: "movements",
        movement_search: movementSearch || undefined,
        movement_type: movementType || undefined,
      },
      { preserveState: true }
    );
  };

  const handleResetMovementFilters = () => {
    setMovementSearch("");
    setMovementType("");
    router.get("/admin/inventory", { tab: "movements" });
  };

  const openAdjustModal = (variant: Variant) => {
    setSelectedVariant(variant);
    setAdjustData({
      product_variant_id: variant.id,
      type: "adjustment",
      quantity_change: "",
      notes: "",
    });
  };

  const closeAdjustModal = () => {
    setSelectedVariant(null);
    resetAdjust();
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAdjust("/admin/inventory/adjust", {
      preserveScroll: true,
      onSuccess: () => {
        closeAdjustModal();
      },
    });
  };

  // Helper to calculate projected new stock in modal
  const calculateProjectedStock = (): number => {
    if (!selectedVariant) return 0;
    const current = Number(selectedVariant.stock_quantity) || 0;
    const change = Number(adjustData.quantity_change) || 0;
    if (adjustData.type === "damage") {
      return Math.max(0, current - Math.abs(change));
    }
    return Math.max(0, current + change);
  };

  const formatUnit = (variant: Variant) => {
    const isFabric = variant.product?.division === "fabrics";
    const qty = Number(variant.stock_quantity);
    return isFabric ? `${qty.toFixed(2)} m` : `${qty} pcs`;
  };

  const getStatusBadge = (variant: Variant) => {
    const stock = Number(variant.stock_quantity);
    const threshold = Number(variant.low_stock_threshold) || 2;

    if (stock <= 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    if (stock <= threshold) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3 mr-1 text-amber-500" />
          Low Stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        In Stock
      </span>
    );
  };

  const getMovementBadge = (type: string) => {
    switch (type) {
      case "initial":
      case "purchase":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
            +{type.toUpperCase()}
          </span>
        );
      case "return":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-100 text-sky-800">
            RETURN
          </span>
        );
      case "sale":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800">
            SALE
          </span>
        );
      case "damage":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-800">
            DAMAGE / LOSS
          </span>
        );
      case "adjustment":
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-800">
            AUDIT ADJUST
          </span>
        );
    }
  };

  return (
    <AdminLayout title="Inventory & Stock Ledger">
      <Head title="Inventory & Stock Ledger — Glows Collections Admin" />

      <div className="space-y-6 max-w-7xl mx-auto pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold font-serif text-brand-charcoal flex items-center">
              <Boxes className="w-6 h-6 mr-2.5 text-brand-emerald-800" />
              Inventory & Stock Ledger
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Real-time variant inventory tracking, fabric bolt yardage, and immutable stock movement audit ledger.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={tab === "stock" ? "gold" : "outline"}
              size="sm"
              onClick={() => {
                setTab("stock");
                router.get("/admin/inventory", { tab: "stock" }, { preserveState: true });
              }}
              className="text-xs font-semibold"
            >
              <Boxes className="w-3.5 h-3.5 mr-1.5" />
              Live Stock Ledger
            </Button>
            <Button
              variant={tab === "movements" ? "gold" : "outline"}
              size="sm"
              onClick={() => {
                setTab("movements");
                router.get("/admin/inventory", { tab: "movements" }, { preserveState: true });
              }}
              className="text-xs font-semibold"
            >
              <History className="w-3.5 h-3.5 mr-1.5" />
              Movement Audit Log
            </Button>
          </div>
        </div>

        {/* Executive Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Total Variants
            </span>
            <div className="text-xl font-bold font-serif text-brand-charcoal mt-1">
              {metrics.totalVariants}
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Active SKUs</span>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Stock In Atelier
            </span>
            <div className="text-xl font-bold font-serif text-brand-emerald-800 mt-1">
              {Number(metrics.totalUnits).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })}
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Garments & Fabric Metres</span>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Inventory Value
            </span>
            <div className="text-xl font-bold font-serif text-brand-gold mt-1">
              {formatNaira(metrics.inventoryValuation)}
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Retail Valuation</span>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider flex items-center">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Low Stock Alerts
            </span>
            <div className="text-xl font-bold font-serif text-amber-700 mt-1">
              {metrics.lowStockCount}
            </div>
            <span className="text-[10px] text-amber-600 mt-1">Under threshold</span>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between col-span-2 lg:col-span-1">
            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">
              Out of Stock
            </span>
            <div className="text-xl font-bold font-serif text-rose-700 mt-1">
              {metrics.outOfStockCount}
            </div>
            <span className="text-[10px] text-rose-500 mt-1">Requires restock</span>
          </div>
        </div>

        {/* TAB 1: LIVE STOCK LEDGER */}
        {tab === "stock" && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <form
                onSubmit={handleStockFilter}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end"
              >
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Search SKU or Product
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. GC-BOU-01, Emerald..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full text-xs rounded-lg border-gray-200 pl-8 focus:border-brand-emerald-500"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Division
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                  >
                    <option value="">All Divisions</option>
                    <option value="pleats">Pleated Skirts</option>
                    <option value="fabrics">Fabrics & Textiles</option>
                    <option value="headwear">Fascinators & Auto-Gele</option>
                    <option value="women">Women's Fashion</option>
                    <option value="men">Men's Fashion</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Stock Level Status
                  </label>
                  <select
                    value={stockStatus}
                    onChange={(e) => setStockStatus(e.target.value)}
                    className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                  >
                    <option value="">All Stock Levels</option>
                    <option value="in_stock">In Stock (Healthy)</option>
                    <option value="low_stock">Low Stock (≤ Threshold)</option>
                    <option value="out_of_stock">Out of Stock (0)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <Button type="submit" variant="emerald" size="sm" className="flex-1 text-xs">
                    <Filter className="w-3.5 h-3.5 mr-1" />
                    Filter Ledger
                  </Button>
                  {(filters.search || filters.division || filters.stock_status) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetStockFilters}
                      className="text-xs"
                      title="Clear filters"
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </form>
            </div>

            {/* Variants Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Product & Division</th>
                      <th className="py-3 px-4">Variant SKU</th>
                      <th className="py-3 px-4">Attributes</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-center">On-Hand Stock</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {variants.data.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-400">
                          <Boxes className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                          No product variants match your selected criteria.
                        </td>
                      </tr>
                    ) : (
                      variants.data.map((v) => {
                        const effectivePrice =
                          v.price_override || v.product?.sale_price || v.product?.base_price || 0;
                        const isFabric = v.product?.division === "fabrics";

                        return (
                          <tr key={v.id} className="hover:bg-gray-50/50 transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                {v.product?.primary_image ? (
                                  <img
                                    src={v.product.primary_image}
                                    alt={v.product.name}
                                    className="w-10 h-12 object-cover rounded shadow-xs border border-gray-100 flex-shrink-0"
                                  />
                                ) : (
                                  <div className="w-10 h-12 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-[10px]">
                                    No Pic
                                  </div>
                                )}
                                <div>
                                  <Link
                                    href={`/admin/products/${v.product?.id}/edit`}
                                    className="font-semibold text-gray-800 hover:text-brand-emerald-800 line-clamp-1"
                                  >
                                    {v.product?.name}
                                  </Link>
                                  <div className="flex items-center space-x-1.5 text-[10px] text-gray-500 mt-0.5">
                                    <span className="capitalize">{v.product?.division}</span>
                                    {v.product?.category && (
                                      <>
                                        <span>•</span>
                                        <span>{v.product.category.name}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4 font-mono font-semibold text-brand-charcoal">
                              {v.sku}
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                {v.color && (
                                  <span className="inline-flex items-center text-[11px] text-gray-700">
                                    {v.color_hex && (
                                      <span
                                        className="w-2.5 h-2.5 rounded-full mr-1 border border-gray-300 inline-block flex-shrink-0"
                                        style={{ backgroundColor: v.color_hex }}
                                      />
                                    )}
                                    {v.color}
                                  </span>
                                )}
                                {v.size && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                    {v.size}
                                  </Badge>
                                )}
                                {isFabric && v.length_meters && (
                                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
                                    Bolt: {v.length_meters}m
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-4 text-right font-medium text-gray-700">
                              {formatNaira(effectivePrice)}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <span
                                className={`font-mono font-bold text-sm ${
                                  Number(v.stock_quantity) <= 0
                                    ? "text-rose-600"
                                    : Number(v.stock_quantity) <= Number(v.low_stock_threshold)
                                    ? "text-amber-600"
                                    : "text-brand-emerald-800"
                                }`}
                              >
                                {formatUnit(v)}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-center">{getStatusBadge(v)}</td>

                            <td className="py-3 px-4 text-right space-x-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openAdjustModal(v)}
                                className="text-[11px] h-7 px-2 font-semibold text-brand-emerald-800 hover:bg-brand-emerald-50"
                              >
                                <ArrowUpDown className="w-3 h-3 mr-1" />
                                Quick Adjust
                              </Button>
                              <Link
                                href={`/admin/products/${v.product?.id}/edit`}
                                className="text-gray-400 hover:text-gray-700 inline-flex items-center text-[11px] p-1"
                                title="Edit Master Product"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {variants.links && variants.links.length > 3 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <div>
                    Showing {variants.from || 0} to {variants.to || 0} of {variants.total} variants
                  </div>
                  <div className="flex space-x-1">
                    {variants.links.map((link, i) => (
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
        )}

        {/* TAB 2: STOCK MOVEMENTS AUDIT LOG */}
        {tab === "movements" && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <form
                onSubmit={handleMovementFilter}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end"
              >
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Search SKU, Reference, or Notes
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. INV-ADJ, SKU..."
                      value={movementSearch}
                      onChange={(e) => setMovementSearch(e.target.value)}
                      className="w-full text-xs rounded-lg border-gray-200 pl-8 focus:border-brand-emerald-500"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Movement Type
                  </label>
                  <select
                    value={movementType}
                    onChange={(e) => setMovementType(e.target.value)}
                    className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                  >
                    <option value="">All Movement Types</option>
                    <option value="initial">Initial Inventory</option>
                    <option value="purchase">Purchase / Restock</option>
                    <option value="sale">Order Sale</option>
                    <option value="adjustment">Manual Adjustment</option>
                    <option value="damage">Damage / Defect</option>
                    <option value="return">Customer Return</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <Button type="submit" variant="emerald" size="sm" className="flex-1 text-xs">
                    <Filter className="w-3.5 h-3.5 mr-1" />
                    Filter Log
                  </Button>
                  {(filters.movement_search || filters.movement_type) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetMovementFilters}
                      className="text-xs"
                      title="Clear filters"
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </form>
            </div>

            {/* Audit Log Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Date / Time</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Variant SKU & Product</th>
                      <th className="py-3 px-4 text-center">Change</th>
                      <th className="py-3 px-4 text-center">Balance Shift</th>
                      <th className="py-3 px-4">Reference & Notes</th>
                      <th className="py-3 px-4">Audited By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {movements.data.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-400">
                          <History className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                          No stock movement logs found.
                        </td>
                      </tr>
                    ) : (
                      movements.data.map((m) => {
                        const change = Number(m.quantity_change);
                        const isPositive = change > 0;

                        return (
                          <tr key={m.id} className="hover:bg-gray-50/50 transition">
                            <td className="py-3 px-4 text-gray-500 text-[11px] whitespace-nowrap">
                              {new Date(m.created_at).toLocaleString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>

                            <td className="py-3 px-4">{getMovementBadge(m.type)}</td>

                            <td className="py-3 px-4">
                              <div className="font-mono font-semibold text-brand-charcoal">
                                {m.variant?.sku || "N/A"}
                              </div>
                              <div className="text-[10px] text-gray-500 truncate max-w-xs">
                                {m.variant?.product?.name}
                              </div>
                            </td>

                            <td className="py-3 px-4 text-center">
                              <span
                                className={`font-mono font-bold text-xs ${
                                  isPositive ? "text-emerald-700" : "text-rose-600"
                                }`}
                              >
                                {isPositive ? `+${change}` : change}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-center font-mono text-[11px] text-gray-600 whitespace-nowrap">
                              <span>{Number(m.previous_quantity)}</span>
                              <ArrowRight className="w-3 h-3 inline mx-1 text-gray-400" />
                              <span className="font-bold text-brand-charcoal">
                                {Number(m.new_quantity)}
                              </span>
                            </td>

                            <td className="py-3 px-4 max-w-xs">
                              {m.reference_id && (
                                <div className="font-mono text-[10px] font-semibold text-brand-emerald-800">
                                  {m.reference_id}
                                </div>
                              )}
                              <div className="text-[11px] text-gray-600 line-clamp-2">
                                {m.notes || "—"}
                              </div>
                            </td>

                            <td className="py-3 px-4 text-gray-600 text-[11px] whitespace-nowrap">
                              {m.creator ? (
                                <span className="font-medium text-gray-800">
                                  {m.creator.name}
                                </span>
                              ) : (
                                <span className="text-gray-400 italic">System Auto</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {movements.links && movements.links.length > 3 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <div>
                    Showing {movements.from || 0} to {movements.to || 0} of {movements.total} entries
                  </div>
                  <div className="flex space-x-1">
                    {movements.links.map((link, i) => (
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
        )}
      </div>

      {/* QUICK STOCK ADJUSTMENT MODAL */}
      {selectedVariant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100">
            {/* Modal Header */}
            <div className="bg-brand-charcoal text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base flex items-center text-white">
                  <Boxes className="w-4 h-4 mr-2 text-brand-gold" />
                  Quick Stock Adjustment
                </h3>
                <p className="text-[11px] text-gray-300 mt-0.5 font-mono">
                  SKU: {selectedVariant.sku}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAdjustModal}
                className="text-gray-400 hover:text-white transition p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAdjustSubmit} className="p-6 space-y-4 text-xs">
              {/* Product Card Summary */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200/60 flex items-center space-x-3">
                {selectedVariant.product?.primary_image && (
                  <img
                    src={selectedVariant.product.primary_image}
                    alt={selectedVariant.product.name}
                    className="w-10 h-12 object-cover rounded border border-gray-200"
                  />
                )}
                <div className="flex-1">
                  <div className="font-semibold text-gray-800 line-clamp-1">
                    {selectedVariant.product?.name}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    Current Stock:{" "}
                    <span className="font-mono font-bold text-brand-emerald-800">
                      {formatUnit(selectedVariant)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Adjustment Type */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Adjustment Type *
                </label>
                <select
                  value={adjustData.type}
                  onChange={(e: any) => setAdjustData("type", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-semibold"
                >
                  <option value="adjustment">Inventory Count Adjustment (±)</option>
                  <option value="purchase">Atelier Restock / Purchase (+)</option>
                  <option value="damage">Damaged / Flawed Fabric Cut (-)</option>
                  <option value="return">Customer Return (+)</option>
                </select>
                {adjustErrors.type && (
                  <p className="text-rose-600 mt-1">{adjustErrors.type}</p>
                )}
              </div>

              {/* Quantity Change */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Quantity Change *{" "}
                  <span className="text-gray-400 font-normal">
                    {selectedVariant.product?.division === "fabrics"
                      ? "(in metres e.g. 2.50 or -1.25)"
                      : "(units e.g. 5 or -2)"}
                  </span>
                </label>
                <input
                  type="number"
                  step={selectedVariant.product?.division === "fabrics" ? "0.25" : "1"}
                  required
                  placeholder={adjustData.type === "damage" ? "e.g. 2" : "e.g. 5 or -2"}
                  value={adjustData.quantity_change}
                  onChange={(e) => setAdjustData("quantity_change", e.target.value)}
                  className="w-full text-xs font-mono font-bold rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
                {adjustErrors.quantity_change && (
                  <p className="text-rose-600 mt-1">{adjustErrors.quantity_change}</p>
                )}
              </div>

              {/* Live Preview Calculation */}
              {adjustData.quantity_change !== "" && (
                <div className="bg-emerald-50/60 border border-emerald-200 p-2.5 rounded-lg flex items-center justify-between font-mono text-[11px]">
                  <span className="text-emerald-800">Projected Balance:</span>
                  <span className="font-bold text-brand-emerald-800">
                    {selectedVariant.product?.division === "fabrics"
                      ? `${calculateProjectedStock().toFixed(2)} m`
                      : `${calculateProjectedStock()} pcs`}
                  </span>
                </div>
              )}

              {/* Audit Notes */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Reason & Audit Notes *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Physical inventory count reconciliation or Bolt yardage trimmed..."
                  value={adjustData.notes}
                  onChange={(e) => setAdjustData("notes", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
                {adjustErrors.notes && (
                  <p className="text-rose-600 mt-1">{adjustErrors.notes}</p>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeAdjustModal}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={adjusting}
                  variant="gold"
                  size="sm"
                  className="text-xs shadow-sm font-semibold"
                >
                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                  {adjusting ? "Posting..." : "Confirm & Post Adjustment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
