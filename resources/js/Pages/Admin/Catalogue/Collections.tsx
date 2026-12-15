import React, { useState, useRef } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import {
  Sparkles,
  Plus,
  Edit,
  CheckCircle,
  X,
  Upload,
  ImageIcon,
  Eye,
  EyeOff,
  Package,
  ExternalLink,
} from "lucide-react";

interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  banner_image: string | null;
  is_active: boolean;
  products_count: number;
}

interface CollectionsProps {
  collections: Collection[];
}

type FormMode = "create" | "edit" | null;

export default function Collections({ collections }: CollectionsProps) {
  const [mode, setMode] = useState<FormMode>(null);
  const [editTarget, setEditTarget] = useState<Collection | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, setData, post, processing, errors, reset } = useForm({
    name: "",
    description: "",
    banner_file: null as File | null,
    banner_url: "",
    is_active: true,
  });

  const openCreate = () => {
    reset();
    setBannerPreview(null);
    setEditTarget(null);
    setMode("create");
  };

  const openEdit = (col: Collection) => {
    setEditTarget(col);
    setData({
      name: col.name,
      description: col.description || "",
      banner_file: null,
      banner_url: col.banner_image || "",
      is_active: col.is_active,
    });
    setBannerPreview(col.banner_image);
    setMode("edit");
  };

  const closeForm = () => {
    setMode(null);
    setEditTarget(null);
    setBannerPreview(null);
    reset();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setData("banner_file", file);
      const reader = new FileReader();
      reader.onloadend = () => setBannerPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "create") {
      post("/admin/collections", {
        forceFormData: true,
        onSuccess: closeForm,
      });
    } else if (editTarget) {
      post(`/admin/collections/${editTarget.id}`, {
        forceFormData: true,
        onSuccess: closeForm,
      });
    }
  };

  const toggleStatus = (col: Collection) => {
    router.patch(`/admin/collections/${col.id}/toggle-status`, {}, { preserveScroll: true });
  };

  return (
    <AdminLayout title="Collections & Drops">
      <Head title="Seasonal Collections — Glows Collections Admin" />

      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-serif text-brand-charcoal flex items-center">
              <Sparkles className="w-6 h-6 mr-2.5 text-brand-gold" />
              Collections & Seasonal Drops
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Curate editorial collections — group products into seasonal drops, capsule ranges,
              and limited releases shown prominently on the storefront.
            </p>
          </div>
          {mode === null && (
            <Button variant="gold" size="sm" onClick={openCreate} className="font-semibold">
              <Plus className="w-4 h-4 mr-1.5" />
              New Collection
            </Button>
          )}
        </div>

        {/* Inline Form Panel */}
        {mode !== null && (
          <div className="bg-white rounded-xl shadow-sm border border-brand-gold/40 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-brand-charcoal uppercase tracking-wider flex items-center">
                <Sparkles className="w-4 h-4 mr-2 text-brand-gold" />
                {mode === "create" ? "Launch New Collection" : `Editing: ${editTarget?.name}`}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Collection Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={data.name}
                      onChange={(e) => setData("name", e.target.value)}
                      placeholder="e.g. Harmattan Luxe 2026"
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-gold"
                    />
                    {errors.name && <p className="text-rose-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Collection Description
                    </label>
                    <textarea
                      rows={4}
                      value={data.description}
                      onChange={(e) => setData("description", e.target.value)}
                      placeholder="Tell the story of this drop — season, inspiration, design heritage…"
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-gold"
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="checkbox"
                      id="col_is_active"
                      checked={data.is_active}
                      onChange={(e) => setData("is_active", e.target.checked)}
                      className="rounded text-brand-emerald-700 focus:ring-brand-gold"
                    />
                    <label htmlFor="col_is_active" className="font-semibold text-gray-700">
                      Publish to storefront
                    </label>
                  </div>
                </div>

                {/* Right Column — Banner */}
                <div className="space-y-3">
                  <label className="block font-semibold text-gray-700">
                    Hero Banner Image{" "}
                    <span className="text-gray-400 font-normal">(Recommended: 1600 × 600px)</span>
                  </label>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 hover:border-brand-gold rounded-xl p-4 text-center cursor-pointer transition bg-gray-50/50"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {bannerPreview ? (
                      <div className="relative">
                        <img
                          src={bannerPreview}
                          alt="Banner Preview"
                          className="w-full h-28 object-cover rounded-lg shadow-sm border border-gray-200"
                        />
                        <span className="text-[10px] text-brand-gold font-semibold block mt-1.5">
                          Click to replace banner
                        </span>
                      </div>
                    ) : (
                      <div className="py-4">
                        <Upload className="w-7 h-7 mx-auto text-gray-400 mb-2" />
                        <p className="text-xs font-semibold text-gray-500">Upload Hero Banner</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          JPG, PNG, WebP — max 5 MB
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Or paste banner URL
                    </label>
                    <input
                      type="url"
                      value={data.banner_url}
                      onChange={(e) => {
                        setData("banner_url", e.target.value);
                        if (e.target.value && !data.banner_file)
                          setBannerPreview(e.target.value);
                      }}
                      placeholder="https://..."
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-gold font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-gray-100">
                <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={processing}
                  variant="gold"
                  size="sm"
                  className="font-semibold shadow-sm"
                >
                  <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                  {processing
                    ? "Saving…"
                    : mode === "create"
                    ? "Launch Collection"
                    : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Collections Grid */}
        {collections.length === 0 && mode === null ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 py-20 text-center text-gray-400">
            <Sparkles className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="font-semibold text-gray-500">No collections launched yet.</p>
            <p className="text-xs mt-1">
              Create your first seasonal drop to curate products on the storefront.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <span className="text-sm font-bold text-brand-charcoal">
                {collections.length} Collections
              </span>
              <span className="text-xs text-gray-400 ml-2">
                ({collections.filter((c) => c.is_active).length} published)
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {collections.map((col) => (
                <div key={col.id} className="flex items-center gap-4 p-4 hover:bg-gray-50/50 transition">
                  {/* Banner thumbnail */}
                  <div className="flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border border-gray-100 bg-gray-100">
                    {col.banner_image ? (
                      <img
                        src={col.banner_image}
                        alt={col.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-0.5">
                      <p className="font-semibold text-gray-800 text-sm">{col.name}</p>
                      {col.is_active ? (
                        <Badge variant="success" className="text-[10px]">Published</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Hidden</Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 font-mono">{col.slug}</p>
                    {col.description && (
                      <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5 max-w-lg">
                        {col.description}
                      </p>
                    )}
                  </div>

                  {/* Product count */}
                  <div className="flex-shrink-0 text-center">
                    <div className="text-lg font-bold font-serif text-brand-emerald-800">
                      {col.products_count}
                    </div>
                    <div className="text-[10px] text-gray-400 font-semibold uppercase">
                      Products
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex items-center space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(col)}
                      className="text-[11px] h-7 px-2"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(col)}
                      className="text-gray-400 hover:text-brand-emerald-700 transition p-1"
                      title={col.is_active ? "Hide collection" : "Publish collection"}
                    >
                      {col.is_active ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={`/shop?collection=${col.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-brand-emerald-700 transition p-1"
                      title="Preview on storefront"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
