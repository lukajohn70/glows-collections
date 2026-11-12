import React, { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import { Plus, Trash2, ArrowLeft, ShieldCheck } from "lucide-react";

interface Product {
  id: number;
  name: string;
  sku: string;
  base_price: string;
  active_variants: {
    id: number;
    sku: string;
    size: string | null;
    color: string | null;
    stock_quantity: string;
  }[];
}

interface CreateInvoiceProps {
  products: Product[];
}

export default function Create({ products }: CreateInvoiceProps) {
  const [items, setItems] = useState([
    { description: "", sku: "", quantity: 1, unit_price: 0 },
  ]);

  const { data, setData, post, processing, errors } = useForm({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    delivery_address: "",
    delivery_fee: "0",
    discount_amount: "0",
    invoice_type: "admin_assisted",
    due_date: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
    notes: "Assisted order created for customer via WhatsApp inquiry.",
    items: items,
  });

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
    setData("items", updated);
  };

  const handleSelectProduct = (index: number, productId: string) => {
    const prod = products.find((p) => p.id === parseInt(productId));
    if (prod) {
      const updated = [...items];
      updated[index].description = prod.name;
      updated[index].sku = prod.sku;
      updated[index].unit_price = parseFloat(prod.base_price);
      setItems(updated);
      setData("items", updated);
    }
  };

  const addItemRow = () => {
    const updated = [...items, { description: "", sku: "", quantity: 1, unit_price: 0 }];
    setItems(updated);
    setData("items", updated);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    setData("items", updated);
  };

  const subtotal = items.reduce(
    (acc, item) => acc + (parseFloat(item.quantity as any) || 0) * (parseFloat(item.unit_price as any) || 0),
    0
  );
  const deliveryFee = parseFloat(data.delivery_fee) || 0;
  const discountAmount = parseFloat(data.discount_amount) || 0;
  const totalAmount = Math.max(0, subtotal + deliveryFee - discountAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post("/admin/invoices");
  };

  return (
    <AdminLayout title="Create Assisted Invoice (WhatsApp & Special Orders)">
      <Head title="Create Invoice — Glows Collections Admin" />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin/invoices"
            className="text-xs text-brand-emerald-700 hover:underline flex items-center font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Invoices
          </Link>
          <span className="text-[11px] text-gray-500">
            Generates safe sequential invoice number upon creation
          </span>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-8">
          {/* Customer Info */}
          <div className="space-y-4">
            <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-2">
              Customer & Invoicing Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={data.customer_name}
                  onChange={(e) => setData("customer_name", e.target.value)}
                  placeholder="e.g. Chief Adeleke"
                  className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
                {errors.customer_name && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.customer_name}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Customer Email *
                </label>
                <input
                  type="email"
                  required
                  value={data.customer_email}
                  onChange={(e) => setData("customer_email", e.target.value)}
                  placeholder="e.g. adeleke@example.com"
                  className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
                {errors.customer_email && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.customer_email}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Customer Phone (WhatsApp) *
                </label>
                <input
                  type="tel"
                  required
                  value={data.customer_phone}
                  onChange={(e) => setData("customer_phone", e.target.value)}
                  placeholder="e.g. 08012345678"
                  className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
                {errors.customer_phone && (
                  <p className="text-[11px] text-rose-600 mt-1">{errors.customer_phone}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Invoice Type *
                </label>
                <select
                  value={data.invoice_type}
                  onChange={(e) => setData("invoice_type", e.target.value as any)}
                  className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                >
                  <option value="admin_assisted">WhatsApp Assisted Order</option>
                  <option value="standard">Standard Direct Invoice</option>
                  <option value="pro_forma">Pro-Forma Quotation</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-gray-700 font-semibold mb-1">
                  Delivery Address in Nigeria
                </label>
                <input
                  type="text"
                  value={data.delivery_address}
                  onChange={(e) => setData("delivery_address", e.target.value)}
                  placeholder="Plot 15, Victoria Island, Lagos"
                  className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Line Items Builder */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                Invoice Line Items
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItemRow}
                className="text-xs h-7"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Line Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-12 sm:col-span-3">
                    <label className="block text-[10px] text-gray-500 uppercase mb-0.5">Quick Pick Catalogue</label>
                    <select
                      onChange={(e) => handleSelectProduct(index, e.target.value)}
                      className="w-full text-xs rounded border-gray-300 py-1"
                    >
                      <option value="">Select from catalogue...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-12 sm:col-span-4">
                    <label className="block text-[10px] text-gray-500 uppercase mb-0.5">Description *</label>
                    <input
                      type="text"
                      required
                      placeholder="Product description / variant"
                      value={item.description}
                      onChange={(e) => handleItemChange(index, "description", e.target.value)}
                      className="w-full text-xs rounded border-gray-300 py-1"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="block text-[10px] text-gray-500 uppercase mb-0.5">Qty / Metres</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                      className="w-full text-xs rounded border-gray-300 py-1"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-2">
                    <label className="block text-[10px] text-gray-500 uppercase mb-0.5">Unit Price (₦)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={item.unit_price}
                      onChange={(e) => handleItemChange(index, "unit_price", e.target.value)}
                      className="w-full text-xs rounded border-gray-300 py-1 text-right font-semibold"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={() => removeItemRow(index)}
                      className="text-gray-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Charges & Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t">
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Delivery Fee (₦)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={data.delivery_fee}
                  onChange={(e) => setData("delivery_fee", e.target.value)}
                  className="w-48 text-xs rounded-md border-gray-300"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Special Discount (₦)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={data.discount_amount}
                  onChange={(e) => setData("discount_amount", e.target.value)}
                  className="w-48 text-xs rounded-md border-gray-300"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Payment Due Date
                </label>
                <input
                  type="date"
                  required
                  value={data.due_date}
                  onChange={(e) => setData("due_date", e.target.value)}
                  className="w-48 text-xs rounded-md border-gray-300"
                />
              </div>
            </div>

            {/* Calculations Box */}
            <div className="p-6 bg-brand-cream rounded-xl border border-brand-gold/30 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-brand-charcoal">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge:</span>
                <span className="font-semibold text-brand-charcoal">{formatNaira(deliveryFee)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-{formatNaira(discountAmount)}</span>
                </div>
              )}
              <div className="pt-2 border-t flex justify-between font-bold text-base text-brand-charcoal">
                <span>Total Amount:</span>
                <span className="text-brand-emerald-800">{formatNaira(totalAmount)}</span>
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={processing}
                  variant="gold"
                  size="lg"
                  className="w-full uppercase text-xs tracking-wider font-semibold shadow"
                >
                  {processing ? "Generating..." : "Generate Official Invoice"}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
