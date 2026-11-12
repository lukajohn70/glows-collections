@php
    $logoPath = public_path('images/full-logo-sm.png');
    $logoBase64 = file_exists($logoPath) ? base64_encode(file_get_contents($logoPath)) : '';
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $invoice->invoice_number }} - Glows Collections</title>
    <style>
        @page {
            margin: 0;
            size: a4 portrait;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            color: #111827;
            font-size: 10px;
            line-height: 1.4;
            background-color: #FFFFFF;
            margin: 0;
            padding: 0;
        }

        /* Top geometric corner accents matching the template */
        .top-decor-container {
            width: 100%;
            height: 70px;
            position: relative;
            overflow: hidden;
            margin-bottom: 5px;
        }
        .top-black-bar {
            background-color: #111827;
            height: 32px;
            width: 58%;
            float: left;
        }
        .top-right-triangle {
            float: right;
            width: 0;
            height: 0;
            border-top: 65px solid #111827;
            border-left: 170px solid transparent;
        }
        .top-stripe-emerald {
            background-color: #0A5C36;
            height: 7px;
            width: 190px;
            clear: both;
            margin-top: 6px;
        }
        .top-stripe-gold {
            background-color: #C5A059;
            height: 5px;
            width: 125px;
            margin-top: 5px;
        }

        /* Main Content Container */
        .content {
            padding: 0 42px;
        }

        /* Header Two-Column Block */
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 22px;
        }
        .header-table td {
            vertical-align: top;
        }
        .brand-logo {
            width: 105px;
            height: 105px;
            object-fit: contain;
            margin-bottom: 2px;
            margin-left: -5px;
        }
        .company-name {
            font-size: 16px;
            font-weight: bold;
            color: #0A5C36;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin: 0;
        }
        .company-tagline {
            font-size: 8px;
            color: #C5A059;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-bottom: 12px;
        }
        .section-label {
            font-size: 9px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            margin-bottom: 4px;
        }
        .client-name {
            font-size: 13px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            margin-bottom: 2px;
        }
        .client-info-table {
            font-size: 9.5px;
            color: #4B5563;
            border-collapse: collapse;
        }
        .client-info-table td {
            padding: 1.5px 0;
        }

        /* Top Right: INVOICE title and metadata */
        .doc-title {
            font-size: 32px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            text-align: right;
            margin: 0 0 10px 0;
        }
        .meta-table {
            width: 250px;
            margin-left: auto;
            border-collapse: collapse;
            font-size: 9.5px;
            margin-bottom: 14px;
        }
        .meta-table td {
            padding: 2.5px 0;
        }
        .meta-label {
            color: #4B5563;
        }
        .meta-val {
            text-align: right;
            font-weight: bold;
            color: #111827;
        }

        /* Payment Method Block */
        .payment-method-box {
            width: 250px;
            margin-left: auto;
            text-align: left;
        }
        .payment-method-title {
            font-size: 9px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            margin-bottom: 4px;
            text-align: right;
        }
        .payment-method-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9px;
            color: #4B5563;
        }
        .payment-method-table td {
            padding: 1.5px 0;
        }

        /* Line Items Table */
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 20px;
        }
        .items-header-row {
            background-color: #0A5C36;
        }
        .items-header-row th {
            color: #FFFFFF;
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 9px 12px;
            text-align: left;
        }
        .items-header-row th:first-child {
            border-top-left-radius: 6px;
            border-bottom-left-radius: 6px;
        }
        .items-header-row th:last-child {
            border-top-right-radius: 6px;
            border-bottom-right-radius: 6px;
            text-align: right;
        }
        .items-table td {
            padding: 9px 12px;
            border-bottom: 1px solid #E5E7EB;
            font-size: 9.5px;
            color: #374151;
        }
        .items-table tr:last-child td {
            border-bottom: 2px solid #0A5C36;
        }
        .item-desc {
            font-weight: bold;
            color: #111827;
        }
        .item-subtext {
            font-size: 8px;
            color: #6B7280;
            margin-top: 2px;
        }

        /* Bottom Section: Terms & Summary */
        .bottom-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        .bottom-table td {
            vertical-align: top;
        }

        /* Terms & Contact */
        .terms-title {
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #111827;
            margin-bottom: 5px;
        }
        .terms-text {
            font-size: 8.5px;
            color: #4B5563;
            line-height: 1.45;
            max-width: 290px;
            margin-bottom: 14px;
        }
        .thanks-title {
            font-size: 9.5px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #0A5C36;
            margin-bottom: 10px;
        }
        .contact-list {
            font-size: 9px;
            color: #374151;
            line-height: 1.8;
        }
        .contact-circle {
            display: inline-block;
            width: 14px;
            height: 14px;
            line-height: 14px;
            border-radius: 7px;
            background-color: #0A5C36;
            color: #FFFFFF;
            text-align: center;
            font-size: 8px;
            margin-right: 6px;
        }

        /* Summary & Total Bar */
        .summary-table {
            width: 260px;
            margin-left: auto;
            border-collapse: collapse;
            font-size: 9.5px;
        }
        .summary-table td {
            padding: 3px 0;
        }
        .summary-label {
            color: #4B5563;
        }
        .summary-val {
            text-align: right;
            font-weight: bold;
            color: #111827;
        }
        .total-pill-bar {
            background-color: #0A5C36;
            color: #FFFFFF;
            border-radius: 6px;
            padding: 8px 12px;
            margin-top: 8px;
            margin-bottom: 24px;
        }
        .total-pill-table {
            width: 100%;
            border-collapse: collapse;
            color: #FFFFFF;
        }
        .total-pill-label {
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .total-pill-val {
            font-size: 12.5px;
            font-weight: bold;
            text-align: right;
        }

        /* Sign-off Signature */
        .signature-box {
            width: 200px;
            margin-left: auto;
            text-align: center;
            margin-top: 10px;
        }
        .signature-line {
            border-top: 1px solid #9CA3AF;
            margin-bottom: 6px;
        }
        .signatory-name {
            font-size: 9.5px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .signatory-role {
            font-size: 7.5px;
            color: #6B7280;
            text-transform: uppercase;
            letter-spacing: 1.5px;
        }

        /* Bottom geometric corner accents */
        .bottom-decor-container {
            width: 100%;
            height: 70px;
            position: absolute;
            bottom: 0;
            left: 0;
            overflow: hidden;
        }
        .bottom-left-triangle {
            float: left;
            width: 0;
            height: 0;
            border-bottom: 70px solid #111827;
            border-right: 170px solid transparent;
        }
        .bottom-right-decor {
            float: right;
            text-align: right;
        }
        .bottom-stripe-gold {
            background-color: #C5A059;
            height: 5px;
            width: 110px;
            float: right;
            clear: both;
            margin-bottom: 5px;
        }
        .bottom-stripe-emerald {
            background-color: #0A5C36;
            height: 7px;
            width: 180px;
            float: right;
            clear: both;
            margin-bottom: 6px;
        }
        .bottom-right-triangle {
            float: right;
            width: 0;
            height: 0;
            border-bottom: 65px solid #111827;
            border-left: 170px solid transparent;
            clear: both;
        }
    </style>
</head>
<body>

    <!-- TOP GEOMETRIC ACCENTS -->
    <div class="top-decor-container">
        <div class="top-black-bar"></div>
        <div class="top-right-triangle"></div>
        <div class="top-stripe-emerald"></div>
        <div class="top-stripe-gold"></div>
    </div>

    <!-- MAIN INVOICE CONTENT -->
    <div class="content">

        <!-- HEADER: Brand & Customer Info (Left) + Invoice Metadata & Payment Method (Right) -->
        <table class="header-table">
            <tr>
                <!-- LEFT COLUMN: Identity & Customer -->
                <td style="width: 55%;">
                    @if($logoBase64)
                        <img src="data:image/png;base64,{{ $logoBase64 }}" class="brand-logo" alt="Glows Collections">
                    @else
                        <div class="company-name">Glows Collections</div>
                        <div class="company-tagline">Timeless Elegance, Beautifully Crafted</div>
                    @endif

                    <div style="margin-top: 6px;">
                        <div class="section-label">INVOICE TO:</div>
                        <div class="client-name">{{ $invoice->customer_name }}</div>
                        <table class="client-info-table">
                            <tr>
                                <td style="width: 50px;">Phone:</td>
                                <td>{{ $invoice->customer_phone ?? 'N/A' }}</td>
                            </tr>
                            <tr>
                                <td>Email:</td>
                                <td>{{ $invoice->customer_email }}</td>
                            </tr>
                            <tr>
                                <td>Address:</td>
                                <td>{{ $invoice->billing_address ?? ($invoice->order?->delivery_address ?? 'Lagos, Nigeria') }}</td>
                            </tr>
                        </table>
                    </div>
                </td>

                <!-- RIGHT COLUMN: Invoice Title, Metadata, Payment Account -->
                <td style="width: 45%; text-align: right;">
                    <div class="doc-title">INVOICE</div>

                    <table class="meta-table">
                        <tr>
                            <td class="meta-label">Invoice No:</td>
                            <td class="meta-val">#{{ $invoice->invoice_number }}</td>
                        </tr>
                        <tr>
                            <td class="meta-label">Due Date:</td>
                            <td class="meta-val">{{ $invoice->due_date ? $invoice->due_date->format('d M, Y') : now()->addDays(3)->format('d M, Y') }}</td>
                        </tr>
                        <tr>
                            <td class="meta-label">Invoice Date:</td>
                            <td class="meta-val">{{ $invoice->issue_date ? $invoice->issue_date->format('d M, Y') : now()->format('d M, Y') }}</td>
                        </tr>
                    </table>

                    <div class="payment-method-box">
                        <div class="payment-method-title">PAYMENT METHOD</div>
                        <table class="payment-method-table">
                            <tr>
                                <td style="color: #4B5563;">Account No:</td>
                                <td style="text-align: right; font-weight: bold; color: #111827;">0123456789</td>
                            </tr>
                            <tr>
                                <td style="color: #4B5563;">Account Name:</td>
                                <td style="text-align: right; font-weight: bold; color: #111827;">Glows Collections Ltd</td>
                            </tr>
                            <tr>
                                <td style="color: #4B5563;">Bank / Channel:</td>
                                <td style="text-align: right; font-weight: bold; color: #0A5C36;">Zenith Bank / Paystack</td>
                            </tr>
                        </table>
                    </div>
                </td>
            </tr>
        </table>

        <!-- LINE ITEMS TABLE -->
        <table class="items-table">
            <thead>
                <tr class="items-header-row">
                    <th style="width: 50%;">DESCRIPTION</th>
                    <th style="width: 17%; text-align: center;">PRICE</th>
                    <th style="width: 13%; text-align: center;">QTY</th>
                    <th style="width: 20%; text-align: right;">SUBTOTAL</th>
                </tr>
            </thead>
            <tbody>
                @forelse($invoice->items as $item)
                    <tr>
                        <td>
                            <div class="item-desc">{{ $item->description_snapshot }}</div>
                            @if($item->sku_snapshot)
                                <div class="item-subtext">SKU: {{ $item->sku_snapshot }}</div>
                            @endif
                        </td>
                        <td style="text-align: center;">
                            &#8358;{{ number_format((float) $item->unit_price, 2) }}
                        </td>
                        <td style="text-align: center; font-weight: bold;">
                            {{ fmod((float)$item->quantity, 1) === 0.0 ? (int)$item->quantity : number_format((float)$item->quantity, 2) }}
                        </td>
                        <td style="text-align: right; font-weight: bold; color: #111827;">
                            &#8358;{{ number_format((float) $item->line_total, 2) }}
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="4" style="text-align: center; color: #9CA3AF; padding: 16px;">
                            No invoice items listed.
                        </td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <!-- BOTTOM SECTION: Terms & Contacts (Left) + Totals & Signature (Right) -->
        <table class="bottom-table">
            <tr>
                <!-- Left: Terms & Contact Details -->
                <td style="width: 55%;">
                    <div class="terms-title">TERMS AND CONDITIONS</div>
                    <div class="terms-text">
                        {{ $invoice->terms ?? 'Please transfer or settle payment within the due date stated above. Bank transfers require automated or finance desk ledger confirmation prior to courier parcel dispatch.' }}
                    </div>

                    <div class="thanks-title">THANK YOU FOR YOUR BUSINESS</div>
                    <div class="contact-list">
                        <div>
                            <span class="contact-circle">&#9742;</span>
                            <span>+234 (0) 800 000 0000</span>
                        </div>
                        <div>
                            <span class="contact-circle">&#9993;</span>
                            <span>care@glowscollections.com</span>
                        </div>
                        <div>
                            <span class="contact-circle">&#127760;</span>
                            <span>www.glowscollections.com</span>
                        </div>
                    </div>
                </td>

                <!-- Right: Summary Totals & Sign-off -->
                <td style="width: 45%;">
                    <table class="summary-table">
                        <tr>
                            <td class="summary-label">Sub-total :</td>
                            <td class="summary-val">&#8358;{{ number_format((float) $invoice->subtotal, 2) }}</td>
                        </tr>
                        @if((float) $invoice->discount_amount > 0)
                        <tr>
                            <td class="summary-label">Discount :</td>
                            <td class="summary-val" style="color: #DC2626;">-&#8358;{{ number_format((float) $invoice->discount_amount, 2) }}</td>
                        </tr>
                        @endif
                        <tr>
                            <td class="summary-label">Delivery Fee :</td>
                            <td class="summary-val">&#8358;{{ number_format((float) $invoice->delivery_fee, 2) }}</td>
                        </tr>
                    </table>

                    <!-- Rounded Pill Total Bar -->
                    <div class="total-pill-bar">
                        <table class="total-pill-table">
                            <tr>
                                <td class="total-pill-label">Total :</td>
                                <td class="total-pill-val">&#8358;{{ number_format((float) $invoice->total_amount, 2) }}</td>
                            </tr>
                        </table>
                    </div>

                    @if((float) $invoice->amount_paid > 0)
                    <table class="summary-table" style="margin-top: -16px; margin-bottom: 16px;">
                        <tr>
                            <td class="summary-label" style="color: #059669;">Amount Paid :</td>
                            <td class="summary-val" style="color: #059669;">&#8358;{{ number_format((float) $invoice->amount_paid, 2) }}</td>
                        </tr>
                        <tr>
                            <td class="summary-label" style="font-weight: bold;">Balance Due :</td>
                            <td class="summary-val" style="color: #DC2626;">&#8358;{{ number_format((float) $invoice->balance_due, 2) }}</td>
                        </tr>
                    </table>
                    @endif

                    <!-- Sign-off Block -->
                    <div class="signature-box">
                        <div class="signature-line"></div>
                        <div class="signatory-name">GLOWS COLLECTIONS</div>
                        <div class="signatory-role">AUTHORIZED SIGNATORY</div>
                    </div>
                </td>
            </tr>
        </table>

    </div>

    <!-- BOTTOM GEOMETRIC ACCENTS -->
    <div class="bottom-decor-container">
        <div class="bottom-left-triangle"></div>
        <div class="bottom-right-decor">
            <div class="bottom-stripe-gold"></div>
            <div class="bottom-stripe-emerald"></div>
            <div class="bottom-right-triangle"></div>
        </div>
    </div>

</body>
</html>
