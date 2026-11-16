import React, { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Button } from "@/Components/ui/button";
import {
  Scissors,
  Plus,
  Star,
  Trash2,
  Edit3,
  CheckCircle2,
  Ruler,
  Info,
  X,
  AlertCircle,
} from "lucide-react";

export interface CustomerMeasurementItem {
  id: number;
  profile_name: string;
  gender: "women" | "men" | "unisex";
  unit: "inches" | "cm";
  bust_chest: string | null;
  waist: string | null;
  hips: string | null;
  shoulder_width: string | null;
  sleeve_length: string | null;
  neck: string | null;
  arm_hole_bicep: string | null;
  shirt_kaftan_length: string | null;
  trouser_length: string | null;
  thigh_circumference: string | null;
  crotch_rise: string | null;
  agbada_span: string | null;
  head_circumference: string | null;
  additional_notes: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

interface MeasurementsPageProps extends PageProps {
  measurements: CustomerMeasurementItem[];
}

export default function Measurements({ measurements }: MeasurementsPageProps) {
  const { flash } = usePage<MeasurementsPageProps>().props;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<CustomerMeasurementItem | null>(null);

  // Form State
  const initialFormData = {
    profile_name: "",
    gender: "unisex",
    unit: "inches",
    bust_chest: "",
    waist: "",
    hips: "",
    shoulder_width: "",
    sleeve_length: "",
    neck: "",
    arm_hole_bicep: "",
    shirt_kaftan_length: "",
    trouser_length: "",
    thigh_circumference: "",
    crotch_rise: "",
    agbada_span: "",
    head_circumference: "",
    additional_notes: "",
    is_default: false,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleOpenCreate = () => {
    setEditingProfile(null);
    setFormData({
      ...initialFormData,
      is_default: measurements.length === 0,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (profile: CustomerMeasurementItem) => {
    setEditingProfile(profile);
    setFormData({
      profile_name: profile.profile_name,
      gender: profile.gender,
      unit: profile.unit,
      bust_chest: profile.bust_chest ? String(parseFloat(profile.bust_chest)) : "",
      waist: profile.waist ? String(parseFloat(profile.waist)) : "",
      hips: profile.hips ? String(parseFloat(profile.hips)) : "",
      shoulder_width: profile.shoulder_width ? String(parseFloat(profile.shoulder_width)) : "",
      sleeve_length: profile.sleeve_length ? String(parseFloat(profile.sleeve_length)) : "",
      neck: profile.neck ? String(parseFloat(profile.neck)) : "",
      arm_hole_bicep: profile.arm_hole_bicep ? String(parseFloat(profile.arm_hole_bicep)) : "",
      shirt_kaftan_length: profile.shirt_kaftan_length ? String(parseFloat(profile.shirt_kaftan_length)) : "",
      trouser_length: profile.trouser_length ? String(parseFloat(profile.trouser_length)) : "",
      thigh_circumference: profile.thigh_circumference ? String(parseFloat(profile.thigh_circumference)) : "",
      crotch_rise: profile.crotch_rise ? String(parseFloat(profile.crotch_rise)) : "",
      agbada_span: profile.agbada_span ? String(parseFloat(profile.agbada_span)) : "",
      head_circumference: profile.head_circumference ? String(parseFloat(profile.head_circumference)) : "",
      additional_notes: profile.additional_notes || "",
      is_default: profile.is_default,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    if (editingProfile) {
      router.post(
        `/customer/measurements/${editingProfile.id}`,
        {
          ...formData,
          _method: "patch",
        },
        {
          preserveScroll: true,
          onSuccess: () => {
            setIsModalOpen(false);
            setSubmitting(false);
          },
          onError: (errs) => {
            setErrors(errs);
            setSubmitting(false);
          },
        }
      );
    } else {
      router.post("/customer/measurements", formData, {
        preserveScroll: true,
        onSuccess: () => {
          setIsModalOpen(false);
          setSubmitting(false);
        },
        onError: (errs) => {
          setErrors(errs);
          setSubmitting(false);
        },
      });
    }
  };

  const handleDelete = (profile: CustomerMeasurementItem) => {
    if (confirm(`Are you sure you want to remove profile "${profile.profile_name}"?`)) {
      router.delete(`/customer/measurements/${profile.id}`, {
        preserveScroll: true,
      });
    }
  };

  const handleSetDefault = (profile: CustomerMeasurementItem) => {
    router.patch(`/customer/measurements/${profile.id}/default`, {}, {
      preserveScroll: true,
    });
  };

  const unitSuffix = (unit: string) => (unit === "cm" ? "cm" : "in");

  return (
    <CustomerLayout>
      <Head title="My Bespoke Atelier Measurements — Glows Collections" />

      {/* Header Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
            <Scissors className="w-4 h-4 text-brand-gold" />
            <span>Atelier Couture Fitting</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-brand-charcoal">
            My Bespoke Measurements
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xl">
            Save custom tailoring profiles for grand Agbadas, Senator suits, boubous, kaftans, and fascinators. Selected profiles are automatically shared with our master cutters in Kaduna.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          variant="gold"
          size="sm"
          className="uppercase tracking-wider text-xs font-semibold shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Profile</span>
        </Button>
      </div>

      {/* Profiles Grid */}
      {measurements.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-300 p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-brand-emerald-50 text-brand-emerald-800 flex items-center justify-center mx-auto mb-4 border border-brand-emerald-200">
            <Ruler className="w-8 h-8 text-brand-gold" />
          </div>
          <h3 className="text-lg font-serif font-semibold text-brand-charcoal">
            No Measurement Profiles Yet
          </h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto mt-2 leading-relaxed">
            Record your personal measurements once and enjoy flawless custom tailoring on all your made-to-measure orders.
          </p>
          <Button
            onClick={handleOpenCreate}
            variant="gold"
            size="sm"
            className="mt-6 uppercase tracking-wider text-xs font-semibold"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create Your First Profile</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {measurements.map((profile) => {
            const u = unitSuffix(profile.unit);
            return (
              <div
                key={profile.id}
                className={`bg-white rounded-2xl p-6 shadow-sm border transition flex flex-col justify-between ${
                  profile.is_default
                    ? "border-brand-emerald-600 ring-1 ring-brand-emerald-600/30"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-base font-serif font-bold text-brand-charcoal">
                          {profile.profile_name}
                        </h4>
                        {profile.is_default && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-gold/15 text-brand-gold-800 border border-brand-gold/30">
                            <Star className="w-3 h-3 mr-1 fill-brand-gold text-brand-gold" />
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-medium">
                          {profile.gender}
                        </span>
                        <span className="text-gray-300">•</span>
                        <span className="text-[11px] text-brand-emerald-700 font-mono font-medium">
                          Unit: {profile.unit === "inches" ? "Inches (in)" : "Centimeters (cm)"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEdit(profile)}
                        className="p-1.5 text-gray-400 hover:text-brand-emerald-700 rounded-lg hover:bg-gray-50 transition"
                        title="Edit Profile"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(profile)}
                        className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Delete Profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Measurement Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-4">
                    {profile.bust_chest && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Bust / Chest
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.bust_chest)} {u}
                        </div>
                      </div>
                    )}

                    {profile.shoulder_width && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Shoulder Width
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.shoulder_width)} {u}
                        </div>
                      </div>
                    )}

                    {profile.sleeve_length && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Sleeve Length
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.sleeve_length)} {u}
                        </div>
                      </div>
                    )}

                    {profile.shirt_kaftan_length && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Kaftan Length
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.shirt_kaftan_length)} {u}
                        </div>
                      </div>
                    )}

                    {profile.waist && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Waist
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.waist)} {u}
                        </div>
                      </div>
                    )}

                    {profile.hips && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Hips
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.hips)} {u}
                        </div>
                      </div>
                    )}

                    {profile.trouser_length && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Trouser Length
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.trouser_length)} {u}
                        </div>
                      </div>
                    )}

                    {profile.agbada_span && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-brand-gold/30">
                        <div className="text-[10px] uppercase tracking-wider text-brand-gold-800 font-semibold">
                          Agbada Span
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-emerald-800 mt-0.5">
                          {parseFloat(profile.agbada_span)} {u}
                        </div>
                      </div>
                    )}

                    {profile.head_circumference && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-brand-gold/30">
                        <div className="text-[10px] uppercase tracking-wider text-brand-gold-800 font-semibold">
                          Head (Gele/Cap)
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-emerald-800 mt-0.5">
                          {parseFloat(profile.head_circumference)} {u}
                        </div>
                      </div>
                    )}

                    {profile.neck && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Neck
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.neck)} {u}
                        </div>
                      </div>
                    )}

                    {profile.arm_hole_bicep && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Armhole / Bicep
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.arm_hole_bicep)} {u}
                        </div>
                      </div>
                    )}

                    {profile.thigh_circumference && (
                      <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-gray-100">
                        <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                          Thigh
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-charcoal mt-0.5">
                          {parseFloat(profile.thigh_circumference)} {u}
                        </div>
                      </div>
                    )}
                  </div>

                  {profile.additional_notes && (
                    <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <span className="font-semibold text-brand-charcoal">Note:</span>{" "}
                      {profile.additional_notes}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-4 mt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400">
                    Updated {new Date(profile.updated_at).toLocaleDateString()}
                  </span>

                  {!profile.is_default && (
                    <button
                      onClick={() => handleSetDefault(profile)}
                      className="text-xs text-brand-emerald-700 hover:text-brand-emerald-800 font-semibold hover:underline"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 my-8 relative border border-gray-100 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
                <Scissors className="w-4 h-4 text-brand-gold" />
                <span>{editingProfile ? "Update Profile" : "New Fitting Profile"}</span>
              </div>
              <h3 className="text-2xl font-serif font-bold text-brand-charcoal">
                {editingProfile ? `Edit "${editingProfile.profile_name}"` : "Create Bespoke Fitting Profile"}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Fill in the measurements applicable to your style. Leave any fields blank if not required.
              </p>
            </div>

            {Object.keys(errors).length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs space-y-1">
                <div className="font-bold flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  Please correct the errors below:
                </div>
                {Object.values(errors).map((err, idx) => (
                  <div key={idx}>• {err}</div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Basics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Profile Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. My Agbada Profile"
                    value={formData.profile_name}
                    onChange={(e) => setFormData({ ...formData, profile_name: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Gender Cut
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="unisex">Unisex / Neutral</option>
                    <option value="men">Men's Tailoring</option>
                    <option value="women">Women's Couture</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Measurement Unit
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as any })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="inches">Inches (Standard Nigerian Tailoring)</option>
                    <option value="cm">Centimeters (cm)</option>
                  </select>
                </div>
              </div>

              {/* Upper Body Section */}
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-emerald-800 mb-3 flex items-center">
                  <span>Upper Body</span>
                  <span className="text-[10px] font-normal text-gray-400 ml-2">({formData.unit})</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Bust / Chest
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 42"
                      value={formData.bust_chest}
                      onChange={(e) => setFormData({ ...formData, bust_chest: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Shoulder Width
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 19"
                      value={formData.shoulder_width}
                      onChange={(e) => setFormData({ ...formData, shoulder_width: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Sleeve Length
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 25"
                      value={formData.sleeve_length}
                      onChange={(e) => setFormData({ ...formData, sleeve_length: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Neck / Collar
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 17"
                      value={formData.neck}
                      onChange={(e) => setFormData({ ...formData, neck: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Armhole / Bicep
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 16"
                      value={formData.arm_hole_bicep}
                      onChange={(e) => setFormData({ ...formData, arm_hole_bicep: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Lower Body & Garment Lengths */}
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-emerald-800 mb-3 flex items-center">
                  <span>Lower Body & Lengths</span>
                  <span className="text-[10px] font-normal text-gray-400 ml-2">({formData.unit})</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Waist
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 34"
                      value={formData.waist}
                      onChange={(e) => setFormData({ ...formData, waist: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Hips
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 44"
                      value={formData.hips}
                      onChange={(e) => setFormData({ ...formData, hips: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Shirt / Kaftan Length
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 38"
                      value={formData.shirt_kaftan_length}
                      onChange={(e) => setFormData({ ...formData, shirt_kaftan_length: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Trouser Length
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 41"
                      value={formData.trouser_length}
                      onChange={(e) => setFormData({ ...formData, trouser_length: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Thigh Circumference
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 26"
                      value={formData.thigh_circumference}
                      onChange={(e) => setFormData({ ...formData, thigh_circumference: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-600 mb-1">
                      Crotch Rise
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 13"
                      value={formData.crotch_rise}
                      onChange={(e) => setFormData({ ...formData, crotch_rise: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Nigerian Atelier Specialties */}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-gold-800 flex items-center">
                    <span>Nigerian Couture Specialties</span>
                    <span className="text-[10px] font-normal text-gray-400 ml-2">({formData.unit})</span>
                  </h4>
                  <span className="text-[10px] text-brand-gold-700 bg-brand-gold/10 px-2 py-0.5 rounded font-medium">
                    Agbadas & Headwear
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-brand-charcoal">
                        Grand Agbada Span
                      </label>
                      <span className="text-[10px] text-gray-400">Wrist-to-wrist stretch</span>
                    </div>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 64"
                      value={formData.agbada_span}
                      onChange={(e) => setFormData({ ...formData, agbada_span: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-brand-charcoal">
                        Head Circumference
                      </label>
                      <span className="text-[10px] text-gray-400">For Auto-Gele, Caps, Fascinators</span>
                    </div>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="e.g. 22.5"
                      value={formData.head_circumference}
                      onChange={(e) => setFormData({ ...formData, head_circumference: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Atelier Fitting Notes & Preferences
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Prefer relaxed agbada drape, slim senator trouser taper, or specific neckline depth."
                  value={formData.additional_notes}
                  onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                  className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
              </div>

              {/* Set as Default Checkbox */}
              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="is_default"
                  checked={formData.is_default}
                  onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                  className="rounded border-gray-300 text-brand-emerald-700 focus:ring-brand-emerald-500"
                />
                <label htmlFor="is_default" className="text-xs text-gray-700 select-none cursor-pointer">
                  Set this as my default measurement profile for new bespoke orders
                </label>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="gold"
                  size="sm"
                  disabled={submitting}
                  className="uppercase tracking-wider text-xs font-semibold"
                >
                  {submitting ? "Saving..." : editingProfile ? "Update Profile" : "Save Profile"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
