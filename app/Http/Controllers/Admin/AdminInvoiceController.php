<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Invoices\GenerateInvoiceSequenceAction;
use App\Http\Controllers\Controller;
use App\Mail\InvoiceGeneratedMailable;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminInvoiceController extends Controller
{
    public function __construct(
        protected GenerateInvoiceSequenceAction $invoiceSequenceAction
    ) {}

    /**
     * Display all invoices with filters.
     */
    public function index(Request $request): Response
    {
        $query = Invoice::with(['order', 'payments']);

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_email', 'like', "%{$search}%");
            });
        }

        $invoices = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('Admin/Invoices/Index', [
            'invoices' => $invoices,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    /**
     * Form to create an assisted invoice (e.g. for a WhatsApp inquiry or custom quotation).
     */
    public function create(): Response
    {
        $products = Product::with('activeVariants')->where('status', 'active')->get();

        return Inertia::render('Admin/Invoices/Create', [
            'products' => $products,
        ]);
    }

    /**
     * Store an administrator-created independent invoice.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'required|email|max:255',
            'customer_phone' => 'required|string|max:25',
            'delivery_address' => 'nullable|string|max:500',
            'delivery_fee' => 'nullable|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
            'invoice_type' => 'required|in:standard,admin_assisted,pro_forma',
            'due_date' => 'required|date',
            'notes' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.sku' => 'nullable|string|max:100',
            'items.*.quantity' => 'required|numeric|min:0.1',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $year = (int) date('Y');
        $deliveryFee = (float) ($validated['delivery_fee'] ?? 0);
        $discountAmount = (float) ($validated['discount_amount'] ?? 0);

        $invoice = DB::transaction(function () use ($validated, $year, $deliveryFee, $discountAmount, $request) {
            $subtotal = 0.00;
            foreach ($validated['items'] as $item) {
                $subtotal += ((float) $item['quantity']) * ((float) $item['unit_price']);
            }
            $totalAmount = max(0, $subtotal + $deliveryFee - $discountAmount);

            $invoiceNumber = $this->invoiceSequenceAction->execute($year);

            $invoice = Invoice::create([
                'uuid' => (string) Str::uuid(),
                'invoice_number' => $invoiceNumber,
                'invoice_type' => $validated['invoice_type'],
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'],
                'delivery_address' => $validated['delivery_address'] ?? null,
                'billing_address' => $validated['delivery_address'] ?? null,
                'currency' => 'NGN',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'discount_amount' => $discountAmount,
                'tax_amount' => 0.00,
                'total_amount' => $totalAmount,
                'amount_paid' => 0.00,
                'balance_due' => $totalAmount,
                'status' => 'unpaid',
                'issue_date' => now(),
                'due_date' => $validated['due_date'],
                'notes' => $validated['notes'] ?? null,
                'created_by' => $request->user()?->id,
            ]);

            foreach ($validated['items'] as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'description_snapshot' => $item['description'],
                    'sku_snapshot' => $item['sku'] ?? null,
                    'quantity' => (float) $item['quantity'],
                    'unit_price' => (float) $item['unit_price'],
                    'line_total' => ((float) $item['quantity']) * ((float) $item['unit_price']),
                ]);
            }

            return $invoice;
        });

        // Dispatch Invoice Email with A4 PDF attachment
        if (!empty($invoice->customer_email)) {
            try {
                Mail::to($invoice->customer_email)->send(new InvoiceGeneratedMailable($invoice));
            } catch (\Throwable $e) {
                Log::warning("Invoice email could not be sent: {$e->getMessage()}");
            }
        }

        return redirect()->route('invoices.show', $invoice->uuid)
            ->with('success', "Invoice {$invoice->invoice_number} created and emailed successfully. You can also share the link on WhatsApp!");
    }

    /**
     * Resend the luxury A4 PDF invoice to the customer email.
     */
    public function resendEmail(Request $request, int $id): RedirectResponse
    {
        $invoice = Invoice::with(['items', 'order'])->findOrFail($id);

        if (empty($invoice->customer_email)) {
            return back()->with('error', 'This invoice does not have a customer email address.');
        }

        try {
            Mail::to($invoice->customer_email)->send(new InvoiceGeneratedMailable($invoice));
            return back()->with('success', "Invoice {$invoice->invoice_number} has been emailed to {$invoice->customer_email} with PDF attached.");
        } catch (\Throwable $e) {
            Log::error("Failed to resend invoice email: {$e->getMessage()}");
            return back()->with('error', "Could not send email: {$e->getMessage()}");
        }
    }
}
