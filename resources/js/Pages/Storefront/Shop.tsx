import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { Card, CardContent } from "@/Components/ui/card";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import { Filter, ShoppingBag, Heart, Search, X, Sparkles } from "lucide-react";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Collection {
  id: number;
  name: string;
  slug: string;
}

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
  division: string;
  product_type: string;
  base_price: string;
  sale_price: string | null;
  primary_image: string;
  category?: Category;
  variants?: Variant[];
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface PaginatedProducts {
  data: Product[];
  links: PaginationLink[];
  total: number;
  current_page: number;
  last_page: number;
}

interface ShopProps {
  products: PaginatedProducts;
  categories: Category[];
  collections?: Collection[];
  filters?: {
    division?: string;
    category?: string;
    collection?: string;
    search?: string;
    min_price?: string;
    max_price?: string;
    sort?: string;
  } | Record<string, unknown>;
}

export default function Shop({ products, categories, collections = [], filters }: ShopProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const safeFilters = (Array.isArray(filters) || !filters ? {} : filters) as Record<string, unknown>;
  const [selectedDivision, setSelectedDivision] = useState(
    typeof safeFilters.division === "string" ? safeFilters.division : ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    typeof safeFilters.category === "string" ? safeFilters.category : ""
  );
  const [selectedCollection, setSelectedCollection] = useState(
    typeof safeFilters.collection === "string" ? safeFilters.collection : ""
  );
  const [searchQuery, setSearchQuery] = useState(
    typeof safeFilters.search === "string" ? safeFilters.search : ""
  );
  const [selectedSort, setSelectedSort] = useState(
    typeof safeFilters.sort === "string" ? safeFilters.sort : "newest"
  );
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const divisions = [
    { label: "All Divisions", value: "" },
    { label: "Men's Fashion", value: "men" },
    { label: "Women's Fashion", value: "women" },
    { label: "Ready-to-Wear", value: "ready-to-wear" },
    { label: "Fabrics & Textiles", value: "fabrics" },
    { label: "Headwear & Auto-Gele", value: "headwear" },
    { label: "Accessories", value: "accessories" },
  ];

  const applyFilters = (overrides: Record<string, string> = {}) => {
    const params: Record<string, string> = {
      division: selectedDivision,
      category: selectedCategory,
      collection: selectedCollection,
      search: searchQuery,
      sort: selectedSort,
      ...overrides,
    };

    // Remove empty params
    Object.keys(params).forEach((key) => {
      if (!params[key]) delete params[key];
    });

    router.get("/shop", params, { preserveState: true });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const clearAllFilters = () => {
    setSelectedDivision("");
    setSelectedCategory("");
    setSelectedCollection("");
    setSearchQuery("");
    setSelectedSort("newest");
    router.get("/shop", {});
  };

  const decodePaginationLabel = (label: string) =>
    label
      .replace(/&laquo;|&lsaquo;/g, "‹")
      .replace(/&raquo;|&rsaquo;/g, "›")
      .replace(/&amp;/g, "&")
      .replace(/<[^>]*>/g, "")
      .trim();

  const renderFilterSections = (onSelectDone?: () => void) => (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-lg font-medium text-brand-charcoal">
            Divisions
          </h2>
          {(selectedDivision || selectedCategory || selectedCollection || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                clearAllFilters();
                onSelectDone?.();
              }}
              className="text-[11px] text-brand-emerald-700 hover:underline font-medium"
            >
              Reset All
            </button>
          )}
        </div>
        <ul className="space-y-1.5 text-xs">
          {divisions.map((div) => (
            <li key={div.value}>
              <button
                type="button"
                onClick={() => {
                  setSelectedDivision(div.value);
                  applyFilters({ division: div.value });
                  onSelectDone?.();
                }}
                className={`w-full text-left py-1.5 px-2 rounded transition-colors ${
                  selectedDivision === div.value
                    ? "bg-brand-emerald-50 text-brand-emerald-800 font-semibold"
                    : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
                }`}
              >
                {div.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Categories */}
      <div>
        <h2 className="font-serif text-lg font-medium text-brand-charcoal mb-4">
          Categories
        </h2>
        <ul className="space-y-1.5 text-xs">
          <li>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("");
                applyFilters({ category: "" });
                onSelectDone?.();
              }}
              className={`w-full text-left py-1.5 px-2 rounded transition-colors ${
                selectedCategory === ""
                  ? "bg-brand-emerald-50 text-brand-emerald-800 font-semibold"
                  : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  applyFilters({ category: cat.slug });
                  onSelectDone?.();
                }}
                className={`w-full text-left py-1.5 px-2 rounded transition-colors ${
                  selectedCategory === cat.slug
                    ? "bg-brand-emerald-50 text-brand-emerald-800 font-semibold"
                    : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Curated Collections & Drops */}
      {collections && collections.length > 0 && (
        <div>
          <h2 className="font-serif text-lg font-medium text-brand-charcoal mb-4 flex items-center">
            <Sparkles className="w-4 h-4 mr-1.5 text-brand-gold shrink-0" />
            Collections & Drops
          </h2>
          <ul className="space-y-1.5 text-xs">
            <li>
              <button
                type="button"
                onClick={() => {
                  setSelectedCollection("");
                  applyFilters({ collection: "" });
                  onSelectDone?.();
                }}
                className={`w-full text-left py-1.5 px-2 rounded transition-colors ${
                  selectedCollection === ""
                    ? "bg-brand-emerald-50 text-brand-emerald-800 font-semibold"
                    : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
                }`}
              >
                All Collections
              </button>
            </li>
            {collections.map((col) => (
              <li key={col.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCollection(col.slug);
                    applyFilters({ collection: col.slug });
                    onSelectDone?.();
                  }}
                  className={`w-full text-left py-1.5 px-2 rounded transition-colors ${
                    selectedCollection === col.slug
                      ? "bg-brand-gold/15 text-brand-charcoal font-semibold border-l-2 border-brand-gold pl-2"
                      : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
                  }`}
                >
                  {col.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <StorefrontLayout>
      <Head title="Shop All Collections — Glows Collections" />

      {/* Page Header */}
      <div className="bg-brand-charcoal text-white py-12 px-4 sm:px-6 lg:px-8 border-b-2 border-brand-gold">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-brand-gold font-semibold">
            The Complete Atelier
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif mt-2 font-normal">
            Curated Fashion & Textiles
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm mt-3 max-w-xl mx-auto font-light">
            Explore ready-to-wear silhouettes, pleated skirts, raw silks, and royal fascinator & auto-gele millinery.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filter & Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-gray-200">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <input
              id="shop-search"
              type="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fabrics, skirts, fascinators, senators..."
              className="w-full text-base sm:text-xs rounded-md border-gray-300 pr-10 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-brand-emerald-600"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center space-x-3 justify-between md:justify-end">
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              aria-expanded={filterDrawerOpen}
              className="lg:hidden flex items-center space-x-1.5 text-xs font-medium text-brand-charcoal border border-gray-300 px-3 py-2 rounded-md hover:bg-gray-50 active:scale-[0.97] transition-[transform,background-color] duration-150"
            >
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span>Filters</span>
            </button>

            <div className="flex items-center space-x-2">
              <label htmlFor="shop-sort" className="text-xs text-gray-600 shrink-0">
                Sort By:
              </label>
              <select
                id="shop-sort"
                value={selectedSort}
                onChange={(e) => {
                  setSelectedSort(e.target.value);
                  applyFilters({ sort: e.target.value });
                }}
                className="text-base sm:text-xs rounded-md border-gray-300 py-1.5 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {filterDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Filter collection">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setFilterDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 max-w-xs w-full h-[100dvh] bg-white shadow-2xl z-10 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain gc-drawer-left">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
                <h2 className="font-serif text-lg font-semibold text-brand-charcoal">
                  Filter Collection
                </h2>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-md text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterSections(() => setFilterDrawerOpen(false))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-8">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block pr-4 border-r border-gray-100">
            {renderFilterSections()}
          </aside>

          {/* Products Grid */}
          <main className="lg:col-span-3 min-w-0">
            {products.data.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300 p-8">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h2 className="text-lg font-serif text-brand-charcoal">No Products Found</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Try adjusting your search criteria or division filters.
                </p>
                <Button onClick={clearAllFilters} variant="outline" size="sm" className="mt-4 text-xs">
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div>
                <p className="text-xs text-gray-600 mb-6 tabular-nums">
                  Showing {products.data.length.toLocaleString()} of {products.total.toLocaleString()}{" "}
                  {products.total === 1 ? "product" : "products"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {products.data.map((product, idx) => (
                    <Card
                      key={product.id}
                      className="group border border-gray-100 hover:border-brand-gold/50 transition-[border-color,box-shadow] duration-200 overflow-hidden shadow-sm hover:shadow-lg"
                    >
                      <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
                        <img
                          src={product.primary_image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"}
                          alt={product.name}
                          loading={idx < 3 ? "eager" : "lazy"}
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = "/images/icon-sm.png";
                          }}
                          className="w-full h-full object-cover transition-transform duration-[250ms] ease-ease-out-expo group-hover:scale-105"
                        />
                        {product.division === "fabrics" && (
                          <Badge
                            variant="secondary"
                            className="absolute top-3 left-3 bg-white/95 text-brand-charcoal text-[10px] tracking-wider uppercase border border-brand-gold/30 whitespace-nowrap"
                          >
                            Per Metre
                          </Badge>
                        )}

                        {/* Floating Wishlist Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist({
                              id: product.id,
                              name: product.name,
                              slug: product.slug,
                              division: product.division,
                              base_price: product.base_price,
                              primary_image: product.primary_image,
                              category: product.category,
                            });
                          }}
                          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-gray-600 hover:text-rose-500 transition-[transform,color] duration-150 ease-ease-out-expo shadow hover:scale-110 active:scale-[0.95] z-10"
                          aria-label={isInWishlist(product.id) ? "Remove from wishlist" : "Save to wishlist"}
                          title={isInWishlist(product.id) ? "Saved in wishlist" : "Save to wishlist"}
                        >
                          <Heart
                            className={`w-4 h-4 transition-colors ${
                              isInWishlist(product.id)
                                ? "fill-rose-500 text-rose-500"
                                : "text-gray-500"
                            }`}
                          />
                        </button>
                        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-200 flex justify-center">
                          <Button
                            asChild
                            variant="gold"
                            size="sm"
                            className="w-full uppercase text-[11px] font-semibold tracking-wider shadow"
                          >
                            <Link href={`/shop/products/${product.slug}`}>
                              <ShoppingBag className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                              View Details
                            </Link>
                          </Button>
                        </div>
                      </div>

                      <CardContent className="p-4 space-y-1.5 min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-gray-500 truncate">
                          {product.category?.name || product.division}
                        </div>
                        <h3 className="font-serif text-base font-medium text-brand-charcoal group-hover:text-brand-emerald-700 transition-colors line-clamp-1">
                          <Link href={`/shop/products/${product.slug}`}>
                            {product.name}
                          </Link>
                        </h3>
                        <div className="flex items-baseline space-x-1 pt-1">
                          <span className="text-sm font-semibold text-brand-charcoal tabular-nums">
                            {formatNaira(product.base_price)}
                          </span>
                          {product.division === "fabrics" && (
                            <span className="text-[11px] text-gray-500">
                              / metre
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {products.links.length > 3 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
                    {products.links.map((link, idx) =>
                      link.url ? (
                        <Link
                          key={idx}
                          href={link.url}
                          preserveState
                          className={`px-3 py-1.5 text-xs rounded border transition-colors tabular-nums ${
                            link.active
                              ? "bg-brand-emerald-500 text-white border-brand-emerald-500 font-semibold"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {decodePaginationLabel(link.label)}
                        </Link>
                      ) : (
                        <span
                          key={idx}
                          aria-disabled="true"
                          className="px-3 py-1.5 text-xs rounded border bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed tabular-nums"
                        >
                          {decodePaginationLabel(link.label)}
                        </span>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </StorefrontLayout>
  );
}
