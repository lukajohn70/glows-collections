import React, { useState, useRef } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle,
  Scissors,
  Sparkles,
  ExternalLink,
} from "lucide-react";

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
  id?: number;
  sku: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  stock_quantity: number | string;
  length_meters?: number | string | null;
  price_override?: number | string | null;
}

interface VariantForm {
  id?: number;
  sku: string;
  size: string;
  color: string;
  color_hex: string;
  stock_quantity: number | string;
  length_meters: number | string;
  price_override: number | string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  division: string;
  category_id: number;
  collection_id: number | null;
  product_type: string;
  description: string;
  base_price: string;
  sale_price: string | null;
  primary_image: string;
  images: string[] | null;
  is_featured: boolean;
  is_new_arrival: boolean;
  status: string;
  materials: string | null;
  fit: string | null;
  care_instructions: string | null;
  variants: Variant[];
}

interface EditProductProps {
  product: Product;
  categories: Category[];
  collections: Collection[];
}

export default function Edit({ product, categories, collections }: EditProductProps) {
  const primaryFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const [primaryPreview, setPrimaryPreview] = useState<string | null>(product.primary_image);
  const [existingGallery, setExistingGallery] = useState<string[]>(
    Array.isArray(product.images) ? product.images : []
  );
  const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([]);

  const { data, setData, post, processing, errors } = useForm({
    _method: "POST",
    name: product.name,
    sku: product.sku,
    division: product.division,
    category_id: String(product.category_id),
    collection_id: product.collection_id ? String(product.collection_id) : "",
    product_type: product.product_type,
    description: product.description || "",
    base_price: product.base_price,
    sale_price: product.sale_price || "",
    materials: product.materials || "",
    fit: product.fit || "",
    care_instructions: product.care_instructions || "",
    is_featured: Boolean(product.is_featured),
    is_new_arrival: Boolean(product.is_new_arrival),
    status: product.status,
    primary_image_file: null as File | null,
    primary_image_url: product.primary_image || "",
    existing_gallery_urls: (Array.isArray(product.images) ? product.images : []) as string[],
    gallery_files: [] as File[],
    variants: (product.variants || []).map((v): VariantForm => ({
      id: v.id,
      sku: v.sku,
      size: v.size || "",
      color: v.color || "",
      color_hex: v.color_hex || "#0A5C36",
      stock_quantity: v.stock_quantity,
      length_meters: v.length_meters || "",
      price_override: v.price_override || "",
    })),
  });

  const handlePrimaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setData("primary_image_file", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPrimaryPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setData("gallery_files", [...data.gallery_files, ...newFiles]);

      newFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewGalleryPreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeNewGalleryPreview = (index: number) => {
    setNewGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
    setData(
      "gallery_files",
      data.gallery_files.filter((_, i) => i !== index)
    );
  };

  const removeExistingGallery = (index: number) => {
    const updated = existingGallery.filter((_, i) => i !== index);
    setExistingGallery(updated);
    setData("existing_gallery_urls", updated);
  };

  const addVariantRow = () => {
    const nextIndex = data.variants.length + 1;
    const baseSku = data.sku.trim() || "GC-VAR";
    const newVariant: VariantForm = {
      id: undefined,
      sku: `${baseSku}-${String(nextIndex).padStart(2, "0")}`,
      size: "L",
      color: "Champagne Gold",
      color_hex: "#C5A059",
      stock_quantity: 5,
      length_meters: "",
      price_override: "",
    };
    setData("variants", [...data.variants, newVariant]);
  };

  const removeVariantRow = (index: number) => {
    if (data.variants.length <= 1) {
      alert("At least one variant must remain on this product.");
      return;
    }
    setData(
      "variants",
      data.variants.filter((_, i) => i !== index)
    );
  };

  const updateVariant = (index: number, field: string, value: any) => {
    const updated = [...data.variants];
    updated[index] = { ...updated[index], [field]: value };
    setData("variants", updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(`/admin/products/${product.id}`, {
      forceFormData: true,
    });
  };

  const isFabricDivision = data.division === "fabrics";

  return (
    <AdminLayout title={`Edit ${product.name}`}>
      <Head title={`Edit ${product.name} — Glows Collections Admin`} />

      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/products">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back to Products
              </Link>
            </Button>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold font-serif text-brand-charcoal">
                  Edit: {product.name}
                </h1>
                <Badge variant={product.status === "active" ? "success" : "secondary"}>
                  {product.status}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">SKU: {product.sku}</p>
            </div>
          </div>

          <a
            href={`/shop/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-xs font-semibold text-brand-emerald-800 bg-white border border-brand-emerald-300 px-3 py-1.5 rounded-md hover:bg-brand-emerald-50 transition shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1" />
            View Live on Storefront
          </a>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Basic Details Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-brand-gold" />
              1. Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={data.name}
                  onChange={(e) => setData("name", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
                {errors.name && <p className="text-rose-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Master SKU *
                </label>
                <input
                  type="text"
                  required
                  value={data.sku}
                  onChange={(e) => setData("sku", e.target.value.toUpperCase())}
                  className="w-full text-xs rounded-lg border-gray-200 uppercase font-mono focus:border-brand-emerald-500"
                />
                {errors.sku && <p className="text-rose-600 mt-1">{errors.sku}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Division *
                </label>
                <select
                  value={data.division}
                  onChange={(e) => setData("division", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                >
                  <option value="pleats">Pleated Skirts</option>
                  <option value="fabrics">Fabrics & Textiles (Per Metre)</option>
                  <option value="headwear">Fascinators & Pre-Tied Auto-Gele</option>
                  <option value="women">Women's Fashion (Boubous & Kaftans)</option>
                  <option value="men">Men's Fashion (Agbadas & Senators)</option>
                  <option value="accessories">Accessories</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  value={data.category_id}
                  onChange={(e) => setData("category_id", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Silhouette / Product Type *
                </label>
                <input
                  type="text"
                  required
                  value={data.product_type}
                  onChange={(e) => setData("product_type", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Catalogue Status *
                </label>
                <select
                  value={data.status}
                  onChange={(e) => setData("status", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-semibold"
                >
                  <option value="active">Active (Visible on Storefront)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="text-xs pt-2">
              <label className="block font-semibold text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                required
                rows={3}
                value={data.description}
                onChange={(e) => setData("description", e.target.value)}
                className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
              />
            </div>
          </div>

          {/* 2. Pricing & Highlights */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <Scissors className="w-4 h-4 mr-2 text-brand-gold" />
              2. Pricing & Visibility
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Base Price (₦) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={data.base_price}
                  onChange={(e) => setData("base_price", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Sale Price (₦) (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 38000"
                  value={data.sale_price}
                  onChange={(e) => setData("sale_price", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-semibold text-emerald-700"
                />
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="edit_is_featured"
                  checked={data.is_featured}
                  onChange={(e) => setData("is_featured", e.target.checked)}
                  className="rounded text-brand-emerald-700 focus:ring-brand-emerald-500"
                />
                <label htmlFor="edit_is_featured" className="font-semibold text-gray-700 text-xs">
                  Feature on Homepage
                </label>
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="edit_is_new_arrival"
                  checked={data.is_new_arrival}
                  onChange={(e) => setData("is_new_arrival", e.target.checked)}
                  className="rounded text-brand-emerald-700 focus:ring-brand-emerald-500"
                />
                <label htmlFor="edit_is_new_arrival" className="font-semibold text-gray-700 text-xs">
                  New Arrival
                </label>
              </div>
            </div>
          </div>

          {/* 3. Media & Multi-Image Uploads */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <ImageIcon className="w-4 h-4 mr-2 text-brand-gold" />
              3. Photography & Media
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Image */}
              <div className="space-y-3">
                <label className="block font-semibold text-gray-700 text-xs">
                  Primary Cover Photo
                </label>

                <div
                  onClick={() => primaryFileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 hover:border-brand-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-gray-50/50 hover:bg-emerald-50/20"
                >
                  <input
                    ref={primaryFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePrimaryFileChange}
                    className="hidden"
                  />
                  {primaryPreview ? (
                    <div className="relative inline-block">
                      <img
                        src={primaryPreview}
                        alt="Primary Preview"
                        className="w-36 h-48 object-cover rounded-lg shadow-sm mx-auto border border-gray-200"
                      />
                      <span className="text-[10px] text-brand-emerald-700 font-semibold block mt-1">
                        Click to upload replacement cover photo
                      </span>
                    </div>
                  ) : (
                    <div className="py-6">
                      <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <div className="text-xs font-semibold text-gray-700">
                        Upload Cover Photo
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Gallery Images */}
              <div className="space-y-3">
                <label className="block font-semibold text-gray-700 text-xs">
                  Gallery Views
                </label>

                <div
                  onClick={() => galleryFileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 hover:border-brand-gold rounded-xl p-4 text-center cursor-pointer transition bg-gray-50/50 hover:bg-amber-50/20"
                >
                  <input
                    ref={galleryFileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleGalleryFilesChange}
                    className="hidden"
                  />
                  <Upload className="w-7 h-7 mx-auto text-gray-400 mb-1" />
                  <div className="text-xs font-semibold text-gray-700">
                    Add More Gallery Photos
                  </div>
                </div>

                {/* Previews */}
                {(existingGallery.length > 0 || newGalleryPreviews.length > 0) && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {existingGallery.map((src, idx) => (
                      <div key={`ex-${idx}`} className="relative group rounded-lg overflow-hidden border border-gray-200">
                        <img src={src} alt="Gallery" className="w-full h-16 object-cover" />
                        <button
                          type="button"
                          onClick={() => removeExistingGallery(idx)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                          title="Remove image"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {newGalleryPreviews.map((src, idx) => (
                      <div key={`new-${idx}`} className="relative group rounded-lg overflow-hidden border border-emerald-400 ring-1 ring-emerald-400">
                        <img src={src} alt="New upload" className="w-full h-16 object-cover" />
                        <button
                          type="button"
                          onClick={() => removeNewGalleryPreview(idx)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                          title="Remove new image"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Atelier Craftsmanship Specifications */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2">
              4. Atelier Craftsmanship Specifications
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Materials & Weave
                </label>
                <input
                  type="text"
                  value={data.materials}
                  onChange={(e) => setData("materials", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Fit & Cut
                </label>
                <input
                  type="text"
                  value={data.fit}
                  onChange={(e) => setData("fit", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Care Instructions
                </label>
                <input
                  type="text"
                  value={data.care_instructions}
                  onChange={(e) => setData("care_instructions", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* 5. Variant Matrix & Stock Quantities */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800">
                  5. Variant Matrix & Stock Quantities
                </h2>
                <p className="text-[11px] text-gray-500">
                  Adjust available inventory or add new size/color specifications. Stock changes are logged in the audit ledger.
                </p>
              </div>

              <Button
                type="button"
                onClick={addVariantRow}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Plus className="w-3.5 h-3.5 mr-1 text-brand-emerald-700" />
                Add Variant Row
              </Button>
            </div>

            <div className="space-y-3">
              {data.variants.map((v, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg border border-gray-100 bg-gray-50/50 grid grid-cols-1 sm:grid-cols-6 gap-3 items-center text-xs"
                >
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      Variant SKU *
                    </label>
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) => updateVariant(index, "sku", e.target.value.toUpperCase())}
                      className="w-full text-xs font-mono font-semibold rounded border-gray-200 focus:border-brand-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      {isFabricDivision ? "Bolt / Cut Name" : "Size"}
                    </label>
                    <input
                      type="text"
                      value={v.size || ""}
                      onChange={(e) => updateVariant(index, "size", e.target.value)}
                      className="w-full text-xs rounded border-gray-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      Color
                    </label>
                    <input
                      type="text"
                      value={v.color || ""}
                      onChange={(e) => updateVariant(index, "color", e.target.value)}
                      className="w-full text-xs rounded border-gray-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      Color Hex
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="color"
                        value={v.color_hex || "#0A5C36"}
                        onChange={(e) => updateVariant(index, "color_hex", e.target.value)}
                        className="w-7 h-7 rounded border border-gray-300 p-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={v.color_hex || ""}
                        onChange={(e) => updateVariant(index, "color_hex", e.target.value)}
                        className="w-full text-xs font-mono rounded border-gray-200 uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      {isFabricDivision ? "Stock (Metres)" : "Stock Quantity"} *
                    </label>
                    <input
                      type="number"
                      step={isFabricDivision ? "0.25" : "1"}
                      min="0"
                      required
                      value={v.stock_quantity}
                      onChange={(e) => updateVariant(index, "stock_quantity", e.target.value)}
                      className="w-full text-xs font-semibold rounded border-gray-200 focus:border-brand-emerald-500"
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-3 sm:pt-0">
                    <div className="flex-1">
                      <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                        Price Override
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Optional ₦"
                        value={v.price_override || ""}
                        onChange={(e) => updateVariant(index, "price_override", e.target.value)}
                        className="w-full text-xs rounded border-gray-200"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => removeVariantRow(index)}
                      className="text-gray-400 hover:text-rose-600 p-1.5 rounded transition mt-3"
                      title="Remove variant"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-4">
            <Button asChild variant="outline">
              <Link href="/admin/products">Cancel</Link>
            </Button>

            <Button
              type="submit"
              disabled={processing}
              variant="gold"
              size="lg"
              className="px-8 shadow-md"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {processing ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
