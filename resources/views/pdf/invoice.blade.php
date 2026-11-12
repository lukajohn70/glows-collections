<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $invoice->invoice_number }} - Glows Collections</title>
    <style>
        @page {
            margin: 28px 32px;
            size: a4 portrait;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #111827;
            font-size: 11px;
            line-height: 1.4;
            background-color: #FFFFFF;
            margin: 0;
            padding: 0;
        }
        .header-table {
            width: 100%;
            border-bottom: 3px solid #C5A059;
            padding-bottom: 16px;
            margin-bottom: 20px;
        }
        .logo-title {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 26px;
            font-weight: bold;
            color: #0A5C36;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin: 0;
        }
        .logo-subtitle {
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 3px;
            color: #C5A059;
            margin-top: 2px;
        }
        .invoice-badge-title {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 24px;
            color: #0A5C36;
            text-transform: uppercase;
            text-align: right;
            margin: 0;
        }
        .invoice-number {
            font-size: 12px;
            font-weight: bold;
            color: #4B5563;
            text-align: right;
            margin-top: 4px;
        }
        .status-pill {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 6px;
        }
        .status-paid {
            background-color: #DCFCE7;
            color: #166534;
        }
        .status-unpaid {
            background-color: #FEF3C7;
            color: #92400E;
        }
        .status-partially_paid {
            background-color: #E0E7FF;
            color: #3730A3;
        }
        .meta-table {
            width: 100%;
            margin-bottom: 24px;
        }
        .meta-box-title {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: bold;
            color: #0A5C36;
            margin-bottom: 4px;
            border-bottom: 1px solid #E5E7EB;
            padding-bottom: 2px;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .items-table th {
            background-color: #0A5C36;
            color: #FFFFFF;
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 8px 10px;
            text-align: left;
        }
        .items-table td {
            padding: 8px 10px;
            border-bottom: 1px solid #E5E7EB;
            font-size: 10px;
        }
        .items-table tr:nth-child(even) {
            background-color: #FAF8F5;
        }
        .totals-table {
            width: 45%;
            margin-left: auto;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .totals-table td {
            padding: 6px 8px;
            font-size: 10px;
        }
        .totals-table tr.total-row td {
            border-top: 2px solid #C5A059;
            border-bottom: 2px solid #C5A059;
            font-size: 13px;
            font-weight: bold;
            color: #0A5C36;
        }
        .totals-table tr.balance-row td {
            background-color: #FAF8F5;
            font-size: 12px;
            font-weight: bold;
            color: #B91C1C;
        }
        .bank-info-box {
            background-color: #FAF8F5;
            border: 1px solid #E5E7EB;
            border-left: 4px solid #0A5C36;
            padding: 12px;
            border-radius: 4px;
            margin-top: 10px;
        }
        .footer-note {
            text-align: center;
            font-size: 9px;
            color: #6B7280;
            border-top: 1px solid #E5E7EB;
            padding-top: 16px;
            margin-top: 30px;
        }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td style="width: 55%; vertical-align: top;">
                <div class="logo-title">Glows Collections</div>
                <div class="logo-subtitle">Timeless Elegance, Beautifully Crafted</div>
                <div style="margin-top: 8px; color: #4B5563; font-size: 10px;">
                    Lagos, Nigeria &bull; care@glowscollections.com &bull; +234 (0) 800 000 0000
                </div>
            </td>
            <td style="width: 45%; vertical-align: top; text-align: right;">
                <div class="invoice-badge-title">INVOICE</div>
                <div class="invoice-number">{{ $invoice->invoice_number }}</div>
                <div style="margin-top: 4px;">
                    <span class="status-pill status-{{ $invoice->status }}">
                        {{ strtoupper(str_replace('_', ' ', $invoice->status)) }}
                    </span>
                </div>
            </td>
        </tr>
    </table>

    <table class="meta-table">
        <tr>
            <td style="width: 48%; vertical-align: top;">
                <div class="meta-box-title">Billed To (Customer)</div>
                <div style="font-weight: bold; font-size: 11px; color: #111827;">{{ $invoice->customer_name }}</div>
                <div>{{ $invoice->customer_email }}</div>
                <div>{{ $invoice->customer_phone }}</div>
                @if($invoice->delivery_address)
                    <div style="margin-top: 4px; color: #4B5563;">{{ $invoice->delivery_address }}</div>
                @endif
            </td>
            <td style="width: 4%;"></td>
            <td style="width: 48%; vertical-align: top;">
                <div class="meta-box-title">Invoice Information</div>
                <table style="width: 100%; font-size: 10px;">
                    <tr>
                        <td style="color: #6B7280; padding: 2px 0;">Issue Date:</td>
                        <td style="text-align: right; font-weight: bold;">{{ $invoice->issue_date ? $invoice->issue_date->format('M d, Y') : now()->format('M d, Y') }}</td>
                    </tr>
                    <tr>
                        <td style="color: #6B7280; padding: 2px 0;">Due Date:</td>
                        <td style="text-align: right; font-weight: bold;">{{ $invoice->due_date ? $invoice->due_date->format('M d, Y') : now()->addDays(3)->format('M d, Y') }}</td>
                    </tr>
                    @if($invoice->order)
                    <tr>
                        <td style="color: #6B7280; padding: 2px 0;">Order Reference:</td>
                        <td style="text-align: right; font-weight: bold;">{{ $invoice->order->order_number }}</td>
                    </tr>
                    @endif
                    <tr>
                        <td style="color: #6B7280; padding: 2px 0;">Currency:</td>
                        <td style="text-align: right; font-weight: bold;">NGN (&#8358;)</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <table class="items-table">
        <thead>
            <tr>
                <th style="width: 50%;">Description / Item</th>
                <th style="width: 15%; text-align: center;">SKU</th>
                <th style="width: 10%; text-align: center;">Qty</th>
                <th style="width: 12%; text-align: right;">Unit Price</th>
                <th style="width: 13%; text-align: right;">Amount (&#8358;)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $item)
            <tr>
                <td><strong>{{ $item->description_snapshot }}</strong></td>
                <td style="text-align: center; color: #6B7280;">{{ $item->sku_snapshot ?? '-' }}</td>
                <td style="text-align: center;">{{ (float) $item->quantity }}</td>
                <td style="text-align: right;">&#8358;{{ number_format((float) $item->unit_price, 2) }}</td>
                <td style="text-align: right; font-weight: bold;">&#8358;{{ number_format((float) $item->line_total, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals-table">
        <tr>
            <td style="color: #6B7280;">Subtotal:</td>
            <td style="text-align: right; font-weight: bold;">&#8358;{{ number_format((float) $invoice->subtotal, 2) }}</td>
        </tr>
        <tr>
            <td style="color: #6B7280;">Delivery & Shipping:</td>
            <td style="text-align: right; font-weight: bold;">&#8358;{{ number_format((float) $invoice->delivery_fee, 2) }}</td>
        </tr>
        @if((float) $invoice->discount_amount > 0)
        <tr>
            <td style="color: #6B7280;">Discount:</td>
            <td style="text-align: right; color: #166534;">-&#8358;{{ number_format((float) $invoice->discount_amount, 2) }}</td>
        </tr>
        @endif
        <tr class="total-row">
            <td>Total Invoiced:</td>
            <td style="text-align: right;">&#8358;{{ number_format((float) $invoice->total_amount, 2) }}</td>
        </tr>
        <tr>
            <td style="color: #166534; font-weight: bold;">Total Paid:</td>
            <td style="text-align: right; font-weight: bold; color: #166534;">&#8358;{{ number_format((float) $invoice->amount_paid, 2) }}</td>
        </tr>
        <tr class="balance-row">
            <td>Balance Due:</td>
            <td style="text-align: right;">&#8358;{{ number_format((float) $invoice->balance_due, 2) }}</td>
        </tr>
    </table>

    <div style="clear: both;"></div>

    @if((float) $invoice->balance_due > 0)
    <div class="bank-info-box">
        <div style="font-weight: bold; color: #0A5C36; text-transform: uppercase; font-size: 10px; letter-spacing: 1px; margin-bottom: 4px;">
            Bank Transfer Payment Details
        </div>
        <div style="font-size: 10px; line-height: 1.5;">
            <strong>Bank:</strong> Zenith Bank PLC &bull;
            <strong>Account Name:</strong> Glows Collections Limited &bull;
            <strong>Account Number:</strong> 1223456789 &bull;
            <strong>Narration:</strong> {{ $invoice->invoice_number }}
        </div>
    </div>
    @endif

    <div class="footer-note">
        Thank you for choosing Glows Collections. &bull; Timeless Elegance, Beautifully Crafted. &bull; www.glowscollections.com
    </div>
</body>
</html>
