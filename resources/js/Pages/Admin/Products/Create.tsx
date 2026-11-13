import React, { useState, useRef } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Scissors,
  Sparkles,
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

interface VariantInput {
  sku: string;
  size: string;
  color: string;
  color_hex: string;
  stock_quantity: number | string;
  length_meters: number | string;
  price_override: number | string;
}

interface CreateProductProps {
  categories: Category[];
  collections: Collection[];
}

export default function Create({ categories, collections }: CreateProductProps) {
  const primaryFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const [primaryPreview, setPrimaryPreview] = useState<string | null>(null);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  const { data, setData, post, processing, errors } = useForm({
    name: "",
    sku: "GC-",
    division: "women",
    category_id: categories.length > 0 ? String(categories[0].id) : "",
    collection_id: "",
    product_type: "ready-to-wear",
    description: "",
    base_price: "",
    sale_price: "",
    materials: "100% Premium Silk & Metallic Weft",
    fit: "Tailored Luxury Fit",
    care_instructions: "Dry clean only. Gentle steam press.",
    is_featured: false,
    is_new_arrival: true,
    primary_image_file: null as File | null,
    primary_image_url: "",
    gallery_files: [] as File[],
    gallery_urls: [] as string[],
    variants: [
      {
        sku: "GC-VAR-001",
        size: "M",
        color: "Emerald Green",
        color_hex: "#0A5C36",
        stock_quantity: 5,
        length_meters: "",
        price_override: "",
      },
    ] as VariantInput[],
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
          setGalleryPreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeGalleryPreview = (index: number) => {
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
    setData(
      "gallery_files",
      data.gallery_files.filter((_, i) => i !== index)
    );
  };

  const addVariantRow = () => {
    const nextIndex = data.variants.length + 1;
    const baseSku = data.sku.trim() || "GC-VAR";
    setData("variants", [
      ...data.variants,
      {
        sku: `${baseSku}-${String(nextIndex).padStart(2, "0")}`,
        size: "L",
        color: "Champagne Gold",
        color_hex: "#C5A059",
        stock_quantity: 5,
        length_meters: "",
        price_override: "",
      },
    ]);
  };

  const removeVariantRow = (index: number) => {
    if (data.variants.length <= 1) {
      alert("At least one variant is required for every product.");
      return;
    }
    setData(
      "variants",
      data.variants.filter((_, i) => i !== index)
    );
  };

  const updateVariant = (index: number, field: keyof VariantInput, value: any) => {
    const updated = [...data.variants];
    updated[index] = { ...updated[index], [field]: value };
    setData("variants", updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post("/admin/products", {
      forceFormData: true,
    });
  };

  const isFabricDivision = data.division === "fabrics";

  return (
    <AdminLayout title="Create Product">
      <Head title="Create New Product — Glows Collections Admin" />

      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        <div className="flex items-center space-x-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/products">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Products
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold font-serif text-brand-charcoal">
              Add New Luxury Item to Catalogue
            </h1>
            <p className="text-xs text-gray-500">
              Upload high-resolution photography, configure decimal stock, and establish variant parameters.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Basic Details Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-brand-gold" />
              1. Basic Information & Classification
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Emerald Accordion Maxi Skirt"
                  value={data.name}
                  onChange={(e) => {
                    setData("name", e.target.value);
                    if (data.sku === "GC-" && e.target.value.length > 3) {
                      const prefix = e.target.value
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 4);
                      setData("sku", `GC-${data.division.toUpperCase().slice(0, 3)}-${prefix}`);
                    }
                  }}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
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
                  placeholder="e.g. GC-PLT-001"
                  value={data.sku}
                  onChange={(e) => setData("sku", e.target.value.toUpperCase())}
                  className="w-full text-xs rounded-lg border-gray-200 uppercase font-mono focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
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
                {errors.division && <p className="text-rose-600 mt-1">{errors.division}</p>}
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
                {errors.category_id && <p className="text-rose-600 mt-1">{errors.category_id}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Silhouette / Product Type *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. pleated-skirt, boubou, agbada, fascinator, brocade"
                  value={data.product_type}
                  onChange={(e) => setData("product_type", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
                {errors.product_type && <p className="text-rose-600 mt-1">{errors.product_type}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Collection (Optional)
                </label>
                <select
                  value={data.collection_id}
                  onChange={(e) => setData("collection_id", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                >
                  <option value="">None / Signature Atelier Line</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs pt-2">
              <label className="block font-semibold text-gray-700 mb-1">
                Product Description *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe the fabric weave, silhouette, tailoring details, and styling recommendations..."
                value={data.description}
                onChange={(e) => setData("description", e.target.value)}
                className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
              />
              {errors.description && <p className="text-rose-600 mt-1">{errors.description}</p>}
            </div>
          </div>

          {/* 2. Pricing & Flags Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <Scissors className="w-4 h-4 mr-2 text-brand-gold" />
              2. Pricing & Highlights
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
                  placeholder="e.g. 45000"
                  value={data.base_price}
                  onChange={(e) => setData("base_price", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-semibold"
                />
                {errors.base_price && <p className="text-rose-600 mt-1">{errors.base_price}</p>}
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
                  id="is_featured"
                  checked={data.is_featured}
                  onChange={(e) => setData("is_featured", e.target.checked)}
                  className="rounded text-brand-emerald-700 focus:ring-brand-emerald-500"
                />
                <label htmlFor="is_featured" className="font-semibold text-gray-700 text-xs">
                  Feature on Homepage
                </label>
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="is_new_arrival"
                  checked={data.is_new_arrival}
                  onChange={(e) => setData("is_new_arrival", e.target.checked)}
                  className="rounded text-brand-emerald-700 focus:ring-brand-emerald-500"
                />
                <label htmlFor="is_new_arrival" className="font-semibold text-gray-700 text-xs">
                  Mark as New Arrival
                </label>
              </div>
            </div>
          </div>

          {/* 3. Media & Multi-Image Uploader */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800 border-b pb-2 flex items-center">
              <ImageIcon className="w-4 h-4 mr-2 text-brand-gold" />
              3. Photography & Media Uploads
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Image Upload */}
              <div className="space-y-3">
                <label className="block font-semibold text-gray-700 text-xs">
                  Primary Cover Photo (Square or Editorial Portrait)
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
                        Click to change photo
                      </span>
                    </div>
                  ) : (
                    <div className="py-6">
                      <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <div className="text-xs font-semibold text-gray-700">
                        Upload Primary Photo
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">
                        JPG, PNG, WEBP up to 5MB
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-gray-500">
                  <span>Or enter external CDN image URL:</span>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={data.primary_image_url}
                    onChange={(e) => {
                      setData("primary_image_url", e.target.value);
                      if (e.target.value.startsWith("http")) {
                        setPrimaryPreview(e.target.value);
                      }
                    }}
                    className="w-full text-xs rounded-lg border-gray-200 mt-1 focus:border-brand-emerald-500"
                  />
                </div>
              </div>

              {/* Gallery Multi-Photos Upload */}
              <div className="space-y-3">
                <label className="block font-semibold text-gray-700 text-xs">
                  Additional Gallery Views (Angles, Close-up Textures)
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
                  <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <div className="text-xs font-semibold text-gray-700">
                    Upload Multiple Gallery Photos
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    Select multiple files at once (JPG, PNG, WEBP)
                  </div>
                </div>

                {/* Gallery Previews Grid */}
                {galleryPreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {galleryPreviews.map((src, idx) => (
                      <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200">
                        <img
                          src={src}
                          alt={`Gallery ${idx + 1}`}
                          className="w-full h-16 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryPreview(idx)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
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

          {/* 4. Atelier Craftsmanship Details */}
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
                  placeholder="e.g. 100% Cotton Swiss Voile with Hand-Placed Pearls"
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
                  placeholder="e.g. European Structured Tailored Fit"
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
                  placeholder="e.g. Professional dry clean only"
                  value={data.care_instructions}
                  onChange={(e) => setData("care_instructions", e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* 5. Variant Matrix & Decimal Stock Builder */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-brand-emerald-800">
                  5. Variant Matrix & Inventory Quantities
                </h2>
                <p className="text-[11px] text-gray-500">
                  Configure sizes, color swatches, and stock quantities (supports decimals for fabric metres).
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
                      placeholder="e.g. M, L, XL or 2.5m"
                      value={v.size}
                      onChange={(e) => updateVariant(index, "size", e.target.value)}
                      className="w-full text-xs rounded border-gray-200 focus:border-brand-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      Color Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Emerald Green"
                      value={v.color}
                      onChange={(e) => updateVariant(index, "color", e.target.value)}
                      className="w-full text-xs rounded border-gray-200 focus:border-brand-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                      Color Hex Swatch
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
                        value={v.color_hex}
                        onChange={(e) => updateVariant(index, "color_hex", e.target.value)}
                        placeholder="#0A5C36"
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
                        value={v.price_override}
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
              {processing ? "Publishing Catalogue Item..." : "Publish Product to Storefront"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
