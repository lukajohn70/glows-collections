@php
    $iconPath    = public_path('images/icon-sm.png');
    $iconBase64  = file_exists($iconPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($iconPath)) : '';

    $logoPath    = public_path('images/full-logo-sm.png');
    $logoBase64  = file_exists($logoPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath)) : '';

    /* ---- SVG geometry (A4 portrait = 794pt wide) ---- */
    $headerSvg = base64_encode('<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="794" height="90" viewBox="0 0 794 90">
  <polygon points="380,0 794,0 794,90 452,90" fill="#111827"/>
  <polygon points="0,0 346,0 400,55 0,55" fill="#0A5C36"/>
  <polygon points="0,63 185,63 196,73 0,73" fill="#C5A059"/>
  <polygon points="0,78 124,78 131,85 0,85" fill="#0A5C36"/>
</svg>');

    $footerSvg = base64_encode('<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="794" height="90" viewBox="0 0 794 90">
  <polygon points="0,0 348,0 457,90 0,90" fill="#111827"/>
  <polygon points="414,35 794,35 794,90 342,90" fill="#0A5C36"/>
  <polygon points="609,12 794,12 794,24 621,24" fill="#C5A059"/>
  <polygon points="672,0 794,0 794,8 679,8" fill="#0A5C36"/>
</svg>');
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $invoice->invoice_number }} - Glows Collections</title>
    <style>
        @page {
            margin: 0;
            size: A4 portrait;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            color: #111827;
            font-size: 10px;
            line-height: 1.4;
            background: #FFFFFF;
        }

        /* Full-page wrapper using absolute footer trick via @page */
        .page-wrap {
            width: 100%;
        }

        /* ===== GEOMETRY BARS ===== */
        .header-geo {
            display: block;
            width: 100%;
            height: 86pt;
        }
        .footer-geo {
            display: block;
            width: 100%;
            height: 86pt;
            margin-top: 20pt;
        }

        /* ===== CONTENT AREA ===== */
        .content {
            padding: 10pt 40pt 0 40pt;
        }

        /* ===== HEADER: Brand | Invoice Title ===== */
        .hdr-tbl {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14pt;
        }
        .hdr-tbl td { vertical-align: top; }

        .brand-logo {
            width: 50pt; height: 50pt;
            object-fit: contain;
            display: block;
            margin-bottom: 4pt;
        }
        .company-name {
            font-size: 12.5pt;
            font-weight: bold;
            color: #111827;
            letter-spacing: 1pt;
            text-transform: uppercase;
        }
        .company-tagline {
            font-size: 7pt;
            color: #C5A059;
            letter-spacing: 1.2pt;
            text-transform: uppercase;
            margin-bottom: 10pt;
        }
        .label-em {
            font-size: 8pt;
            font-weight: bold;
            color: #0A5C36;
            text-transform: uppercase;
            letter-spacing: 0.7pt;
            margin-bottom: 2pt;
        }
        .client-name {
            font-size: 11.5pt;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            margin-bottom: 1pt;
        }
        .client-sub {
            font-size: 7.5pt; color: #6B7280; margin-bottom: 7pt;
        }
        .meta-mini { font-size: 8.5pt; color: #4B5563; border-collapse: collapse; }
        .meta-mini td { padding: 1.5pt 0; }
        .meta-mini td:first-child { width: 52pt; color: #9CA3AF; }

        /* Right column */
        .doc-title {
            font-size: 30pt; font-weight: bold;
            color: #111827; text-align: right;
            text-transform: uppercase; letter-spacing: 2pt;
            margin-bottom: 8pt;
        }
        .meta-tbl {
            width: 210pt; margin-left: auto;
            border-collapse: collapse; font-size: 9pt;
            margin-bottom: 12pt;
        }
        .meta-tbl td { padding: 2pt 0; }
        .ml { color: #6B7280; }
        .mr { text-align: right; font-weight: 700; color: #111827; }

        .pay-label {
            font-size: 8pt; font-weight: bold;
            color: #0A5C36; text-transform: uppercase;
            letter-spacing: 0.7pt; text-align: right;
            margin-bottom: 3pt;
        }
        .pay-tbl {
            width: 210pt; margin-left: auto;
            border-collapse: collapse; font-size: 8.5pt;
        }
        .pay-tbl td { padding: 1.5pt 0; }
        .pl { color: #9CA3AF; }
        .pr { text-align: right; font-weight: 700; color: #111827; }

        /* ===== LINE ITEMS ===== */
        .items-tbl {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4pt; margin-bottom: 12pt;
        }
        .items-tbl thead tr { background-color: #111827; }
        .items-tbl thead th {
            color: #FFF; font-size: 8.5pt;
            font-weight: bold; text-transform: uppercase;
            letter-spacing: 0.7pt; padding: 7pt 10pt;
            text-align: left;
        }
        .items-tbl thead th:first-child { border-left: 3pt solid #C5A059; }
        .items-tbl thead th:last-child  { border-right: 3pt solid #C5A059; text-align: right; }
        .items-tbl thead th:nth-child(2),
        .items-tbl thead th:nth-child(3) { text-align: center; }

        .items-tbl tbody tr { border-bottom: 1pt solid #C5A059; }
        .items-tbl tbody tr:last-child { border-bottom: 2pt solid #111827; }
        .items-tbl tbody td {
            padding: 8pt 10pt; font-size: 9pt;
            color: #374151; vertical-align: top;
        }
        .items-tbl tbody td:nth-child(2) { text-align: center; }
        .items-tbl tbody td:nth-child(3) { text-align: center; font-weight: 700; }
        .items-tbl tbody td:last-child    { text-align: right; font-weight: 700; color: #111827; }
        .idesc  { font-weight: 700; color: #111827; }
        .isku   { font-size: 7.5pt; color: #9CA3AF; margin-top: 2pt; }

        /* ===== BOTTOM SECTION ===== */
        .bot-tbl { width: 100%; border-collapse: collapse; }
        .bot-tbl td { vertical-align: top; }

        .terms-title {
            font-size: 8.5pt; font-weight: bold;
            color: #111827; text-transform: uppercase;
            letter-spacing: 0.6pt; margin-bottom: 4pt;
        }
        .terms-body {
            font-size: 8pt; color: #4B5563;
            line-height: 1.55; max-width: 215pt;
            margin-bottom: 12pt;
        }
        .thanks { font-size: 8.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.6pt; color: #111827; margin-bottom: 8pt; }
        .crow   { margin-bottom: 5pt; font-size: 8pt; color: #374151; }
        .cbadge {
            display: inline-block; width: 14pt; height: 14pt;
            line-height: 14pt; border-radius: 50%;
            background: #0A5C36; color: #C5A059;
            text-align: center; font-size: 7.5pt;
            font-weight: bold; margin-right: 5pt;
            vertical-align: middle;
        }

        /* Summary */
        .sum-wrap { width: 210pt; margin-left: auto; }
        .sum-tbl  { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 5pt; }
        .sum-tbl td { padding: 2pt 0; }
        .sl  { color: #4B5563; }
        .sr  { text-align: right; font-weight: 700; color: #111827; }
        .sr-r{ text-align: right; font-weight: 700; color: #DC2626; }
        .sr-g{ text-align: right; font-weight: 700; color: #059669; }

        /* Total pill */
        .total-pill {
            background: #111827; border: 1.5pt solid #C5A059;
            border-radius: 5pt; padding: 6pt 10pt;
            margin-bottom: 12pt;
        }
        .tp-tbl { width: 100%; border-collapse: collapse; }
        .tpl { font-size: 9.5pt; font-weight: bold; color: #FFF; text-transform: uppercase; letter-spacing: 0.8pt; }
        .tpr { font-size: 12pt; font-weight: bold; color: #C5A059; text-align: right; }

        /* Paid stamp */
        .paid-stamp {
            border: 2.5pt solid #059669; color: #059669;
            font-size: 11pt; font-weight: bold;
            text-transform: uppercase; letter-spacing: 2pt;
            padding: 4pt 10pt; border-radius: 3pt;
            display: inline-block;
        }

        /* Signature */
        .sig { width: 160pt; margin-left: auto; text-align: center; padding-top: 18pt; }
        .sig-line { border-top: 1pt solid #111827; margin-bottom: 4pt; }
        .sig-name { font-size: 9pt; font-weight: bold; color: #111827; text-transform: uppercase; letter-spacing: 0.6pt; }
        .sig-role { font-size: 7.5pt; color: #6B7280; text-transform: uppercase; letter-spacing: 1pt; }
    </style>
</head>
<body>
<div class="page-wrap">

    <!-- HEADER GEOMETRY -->
    <img class="header-geo" src="data:image/svg+xml;base64,{{ $headerSvg }}" alt="">

    <!-- MAIN CONTENT -->
    <div class="content">

        <!-- HEADER ROW: Brand+Client Left | Title+Meta Right -->
        <table class="hdr-tbl">
            <tr>
                <td style="width: 52%;">
                    @if($logoBase64)
                        <img src="{{ $logoBase64 }}" class="brand-logo" alt="Glows Collections">
                    @endif
                    <div class="company-name">Glows Collections</div>
                    <div class="company-tagline">Timeless Elegance, Beautifully Crafted</div>

                    <div class="label-em">Invoice To:</div>
                    <div class="client-name">{{ $invoice->customer_name }}</div>
                    <div class="client-sub">Valued Client &bull; Kaduna</div>

                    <table class="meta-mini">
                        <tr><td>Phone:</td><td>{{ $invoice->customer_phone ?? '—' }}</td></tr>
                        <tr><td>Email:</td><td>{{ $invoice->customer_email ?? '—' }}</td></tr>
                        <tr><td>Address:</td><td>{{ $invoice->billing_address ?? ($invoice->order?->delivery_address ?? 'Kaduna, Nigeria') }}</td></tr>
                    </table>
                </td>
                <td style="width: 48%;">
                    <div class="doc-title">INVOICE</div>

                    <table class="meta-tbl">
                        <tr><td class="ml">Invoice No:</td>  <td class="mr">#{{ $invoice->invoice_number }}</td></tr>
                        <tr><td class="ml">Invoice Date:</td><td class="mr">{{ $invoice->issue_date ? $invoice->issue_date->format('d M, Y') : now()->format('d M, Y') }}</td></tr>
                        <tr><td class="ml">Due Date:</td>    <td class="mr">{{ $invoice->due_date ? $invoice->due_date->format('d M, Y') : now()->addDays(3)->format('d M, Y') }}</td></tr>
                    </table>

                    <div class="pay-label">Payment Method</div>
                    <table class="pay-tbl">
                        <tr><td class="pl">Account No:</td>   <td class="pr">0123456789</td></tr>
                        <tr><td class="pl">Account Name:</td> <td class="pr">Glows Collections Ltd</td></tr>
                        <tr><td class="pl">Bank:</td>         <td class="pr" style="color:#0A5C36;">Zenith Bank / Paystack</td></tr>
                    </table>
                </td>
            </tr>
        </table>

        <!-- LINE ITEMS -->
        <table class="items-tbl">
            <thead>
                <tr>
                    <th style="width:50%;">Description</th>
                    <th style="width:18%; text-align:center;">Price</th>
                    <th style="width:10%; text-align:center;">Qty</th>
                    <th style="width:22%; text-align:right;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                @forelse($invoice->items as $item)
                <tr>
                    <td>
                        <div class="idesc">{{ $item->description_snapshot }}</div>
                        @if($item->sku_snapshot)
                            <div class="isku">SKU: {{ $item->sku_snapshot }}</div>
                        @endif
                    </td>
                    <td>&#8358;{{ number_format((float)$item->unit_price, 2) }}</td>
                    <td>{{ fmod((float)$item->quantity, 1) === 0.0 ? (int)$item->quantity : number_format((float)$item->quantity, 2) }}</td>
                    <td>&#8358;{{ number_format((float)$item->line_total, 2) }}</td>
                </tr>
                @empty
                <tr>
                    <td colspan="4" style="text-align:center;color:#9CA3AF;padding:12pt;">No items listed.</td>
                </tr>
                @endforelse
            </tbody>
        </table>

        <!-- BOTTOM: Terms + Contact Left | Totals + Signature Right -->
        <table class="bot-tbl">
            <tr>
                <td style="width:52%;">
                    <div class="terms-title">Terms and Conditions</div>
                    <div class="terms-body">{{ $invoice->terms ?? 'Please send payment within 3 days of receiving this invoice. Confirmed orders are dispatched immediately upon payment verification to your delivery destination in Kaduna or nationwide.' }}</div>

                    <div class="thanks">Thank You For Your Business</div>

                    <div class="crow"><span class="cbadge">T</span><span>08078043667</span></div>
                    <div class="crow"><span class="cbadge">@</span><span>care@glowscollections.com</span></div>
                    <div class="crow"><span class="cbadge">W</span><span>Kaduna, Nigeria &bull; www.glowscollections.com</span></div>
                </td>

                <td style="width:48%;">
                    <div class="sum-wrap">
                        <table class="sum-tbl">
                            <tr>
                                <td class="sl">Sub-total :</td>
                                <td class="sr">&#8358;{{ number_format((float)$invoice->subtotal, 2) }}</td>
                            </tr>
                            @if((float)$invoice->discount_amount > 0)
                            <tr>
                                <td class="sl">Discount :</td>
                                <td class="sr-r">-&#8358;{{ number_format((float)$invoice->discount_amount, 2) }}</td>
                            </tr>
                            @endif
                            <tr>
                                <td class="sl">Delivery Fee :</td>
                                <td class="sr">&#8358;{{ number_format((float)$invoice->delivery_fee, 2) }}</td>
                            </tr>
                        </table>

                        <div class="total-pill">
                            <table class="tp-tbl">
                                <tr>
                                    <td class="tpl">Total :</td>
                                    <td class="tpr">&#8358;{{ number_format((float)$invoice->total_amount, 2) }}</td>
                                </tr>
                            </table>
                        </div>

                        @if((float)$invoice->amount_paid > 0)
                        <table class="sum-tbl" style="margin-bottom:10pt;">
                            <tr>
                                <td class="sl" style="color:#059669;">Amount Paid :</td>
                                <td class="sr-g">&#8358;{{ number_format((float)$invoice->amount_paid, 2) }}</td>
                            </tr>
                            <tr>
                                <td class="sl" style="font-weight:700;">Balance Due :</td>
                                @if((float)$invoice->balance_due <= 0)
                                    <td class="sr-g">&#8358;0.00</td>
                                @else
                                    <td class="sr-r">&#8358;{{ number_format((float)$invoice->balance_due, 2) }}</td>
                                @endif
                            </tr>
                        </table>
                        @endif

                        @if($invoice->status === 'paid')
                        <div style="text-align:right; margin-bottom:8pt;">
                            <span class="paid-stamp">PAID</span>
                        </div>
                        @endif

                        <div class="sig">
                            <div class="sig-line"></div>
                            <div class="sig-name">Glows Collections</div>
                            <div class="sig-role">Company CEO</div>
                        </div>
                    </div>
                </td>
            </tr>
        </table>

    </div><!-- /content -->

    <!-- FOOTER GEOMETRY -->
    <img class="footer-geo" src="data:image/svg+xml;base64,{{ $footerSvg }}" alt="">

</div><!-- /page-wrap -->
</body>
</html>
