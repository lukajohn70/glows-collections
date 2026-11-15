import React, { useState, useRef } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import {
  Tag,
  Plus,
  Edit,
  CheckCircle,
  X,
  Upload,
  ImageIcon,
  Eye,
  EyeOff,
  Package,
} from "lucide-react";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  is_active: boolean;
  products_count: number;
}

interface CategoriesProps {
  categories: Category[];
}

type FormMode = "create" | "edit" | null;

export default function Categories({ categories }: CategoriesProps) {
  const [mode, setMode] = useState<FormMode>(null);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, setData, post, processing, errors, reset } = useForm({
    name: "",
    description: "",
    image_file: null as File | null,
    image_url: "",
    is_active: true,
  });

  const openCreate = () => {
    reset();
    setImagePreview(null);
    setEditTarget(null);
    setMode("create");
  };

  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setData({
      name: cat.name,
      description: cat.description || "",
      image_file: null,
      image_url: cat.image || "",
      is_active: cat.is_active,
    });
    setImagePreview(cat.image);
    setMode("edit");
  };

  const closeForm = () => {
    setMode(null);
    setEditTarget(null);
    setImagePreview(null);
    reset();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setData("image_file", file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "create") {
      post("/admin/categories", {
        forceFormData: true,
        onSuccess: closeForm,
      });
    } else if (editTarget) {
      post(`/admin/categories/${editTarget.id}`, {
        forceFormData: true,
        onSuccess: closeForm,
      });
    }
  };

  const toggleStatus = (cat: Category) => {
    router.patch(`/admin/categories/${cat.id}/toggle-status`, {}, { preserveScroll: true });
  };

  return (
    <AdminLayout title="Categories">
      <Head title="Category Management — Glows Collections Admin" />

      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-serif text-brand-charcoal flex items-center">
              <Tag className="w-6 h-6 mr-2.5 text-brand-emerald-800" />
              Category Management
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Organise the product catalogue into browsable luxury categories.
            </p>
          </div>
          {mode === null && (
            <Button variant="gold" size="sm" onClick={openCreate} className="font-semibold">
              <Plus className="w-4 h-4 mr-1.5" />
              New Category
            </Button>
          )}
        </div>

        {/* Inline Form Panel */}
        {mode !== null && (
          <div className="bg-white rounded-xl shadow-sm border border-brand-emerald-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-brand-emerald-800 uppercase tracking-wider flex items-center">
                <Tag className="w-4 h-4 mr-2 text-brand-gold" />
                {mode === "create" ? "New Category" : `Editing: ${editTarget?.name}`}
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
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={data.name}
                      onChange={(e) => setData("name", e.target.value)}
                      placeholder="e.g. Boubous & Kaftans"
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                    />
                    {errors.name && <p className="text-rose-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={data.description}
                      onChange={(e) => setData("description", e.target.value)}
                      placeholder="Short description shown on the storefront category page…"
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500"
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="checkbox"
                      id="cat_is_active"
                      checked={data.is_active}
                      onChange={(e) => setData("is_active", e.target.checked)}
                      className="rounded text-brand-emerald-700 focus:ring-brand-emerald-500"
                    />
                    <label htmlFor="cat_is_active" className="font-semibold text-gray-700">
                      Visible on storefront
                    </label>
                  </div>
                </div>

                {/* Right Column — Image */}
                <div className="space-y-3">
                  <label className="block font-semibold text-gray-700">
                    Category Cover Image
                  </label>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 hover:border-brand-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-gray-50/50"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-32 h-24 object-cover rounded-lg shadow-sm mx-auto border border-gray-200"
                        />
                        <span className="text-[10px] text-brand-emerald-700 font-semibold block mt-1.5">
                          Click to replace
                        </span>
                      </div>
                    ) : (
                      <div className="py-4">
                        <Upload className="w-7 h-7 mx-auto text-gray-400 mb-2" />
                        <p className="text-xs font-semibold text-gray-500">Upload Cover Photo</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WebP — max 3 MB</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Or paste image URL
                    </label>
                    <input
                      type="url"
                      value={data.image_url}
                      onChange={(e) => {
                        setData("image_url", e.target.value);
                        if (e.target.value && !data.image_file) setImagePreview(e.target.value);
                      }}
                      placeholder="https://..."
                      className="w-full text-xs rounded-lg border-gray-200 focus:border-brand-emerald-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-gray-100">
                <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                  Cancel
                </Button>
                <Button type="submit" disabled={processing} variant="gold" size="sm" className="font-semibold shadow-sm">
                  <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                  {processing
                    ? "Saving…"
                    : mode === "create"
                    ? "Create Category"
                    : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Categories Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-brand-charcoal">
                {categories.length} Categories
              </span>
              <span className="text-xs text-gray-400 ml-2">
                ({categories.filter((c) => c.is_active).length} active)
              </span>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <Tag className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="font-semibold">No categories yet.</p>
              <p className="text-xs mt-1">Create your first category to organise the catalogue.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Slug</th>
                    <th className="py-3 px-4 text-center">Products</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50/50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          {cat.image ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-10 h-10 object-cover rounded-lg border border-gray-100 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <ImageIcon className="w-4 h-4 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-800">{cat.name}</p>
                            {cat.description && (
                              <p className="text-[10px] text-gray-400 line-clamp-1 max-w-xs mt-0.5">
                                {cat.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-500 text-[11px]">
                        {cat.slug}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center text-[11px] font-semibold text-gray-700">
                          <Package className="w-3 h-3 mr-1 text-gray-400" />
                          {cat.products_count}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => toggleStatus(cat)}
                          title="Click to toggle"
                          className="cursor-pointer"
                        >
                          {cat.is_active ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Hidden</Badge>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(cat)}
                          className="text-[11px] h-7 px-2"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(cat)}
                          className="text-gray-400 hover:text-brand-emerald-700 inline-flex items-center text-[11px] p-1 transition"
                          title={cat.is_active ? "Hide category" : "Activate category"}
                        >
                          {cat.is_active ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
