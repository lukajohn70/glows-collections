@php
    $logoPath   = public_path('images/full-logo-sm.png');
    $logoBase64 = file_exists($logoPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath)) : '';

    /*
     * SVG geometry — Dompdf at 96dpi: A4 = 794 × 1123px
     * Header & footer bands are each 90px tall.
     */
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
        @page { margin: 0; size: A4 portrait; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            color: #111827;
            font-size: 10px;
            line-height: 1.4;
            background: #FFFFFF;
        }

        /*
         * Header: normal flow, sits at very top.
         * Footer: position:fixed bottom:0 — Dompdf pins this to
         *         the absolute bottom of every page (like a watermark).
         * Content: padding-bottom:100px so text never slides under the footer.
         */
        .header-geo {
            display: block;
            width: 100%;
            height: 90px;
        }
        .footer-geo {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 90px;
        }
        .content {
            padding: 12px 42px 100px 42px;
        }

        /* ── HEADER BLOCK ── */
        .hdr-tbl { width: 100%; border-collapse: collapse; margin-bottom: 13px; }
        .hdr-tbl td { vertical-align: top; }

        .brand-logo { width: 48px; height: 48px; object-fit: contain; display: block; margin-bottom: 3px; }
        .co-name    { font-size: 12pt; font-weight: bold; color: #111827; letter-spacing: 0.8pt; text-transform: uppercase; }
        .co-tag     { font-size: 7pt; color: #C5A059; letter-spacing: 1.2pt; text-transform: uppercase; margin-bottom: 10px; }

        .lbl-em     { font-size: 8pt; font-weight: bold; color: #0A5C36; text-transform: uppercase; letter-spacing: 0.6pt; margin-bottom: 2px; }
        .cli-name   { font-size: 11pt; font-weight: bold; color: #111827; text-transform: uppercase; margin-bottom: 1px; }
        .cli-sub    { font-size: 7.5pt; color: #6B7280; margin-bottom: 6px; }

        .m-mini     { font-size: 8.5pt; color: #4B5563; border-collapse: collapse; }
        .m-mini td  { padding: 1px 0; }
        .m-mini td:first-child { width: 50px; color: #9CA3AF; }

        .doc-title  { font-size: 28pt; font-weight: bold; color: #111827; text-align: right; text-transform: uppercase; letter-spacing: 2pt; margin-bottom: 7px; }
        .meta-tbl   { width: 240px; margin-left: auto; border-collapse: collapse; font-size: 8.5pt; margin-bottom: 10px; }
        .meta-tbl td { padding: 2px 0; white-space: nowrap; }
        .ml { color: #6B7280; width: 85px; }
        .mr { text-align: right; font-weight: 700; color: #111827; }

        .pay-lbl    { font-size: 8pt; font-weight: bold; color: #0A5C36; text-transform: uppercase; letter-spacing: 0.6pt; text-align: right; margin-bottom: 3px; }
        .pay-tbl    { width: 240px; margin-left: auto; border-collapse: collapse; font-size: 8.5pt; }
        .pay-tbl td { padding: 1px 0; white-space: nowrap; }
        .pl { color: #9CA3AF; width: 85px; }
        .pr { text-align: right; font-weight: 700; color: #111827; }

        /* ── LINE ITEMS ── */
        .items-tbl { width: 100%; border-collapse: collapse; margin-top: 4px; margin-bottom: 10px; }
        .items-tbl thead tr { background-color: #111827; }
        .items-tbl thead th {
            color: #FFF; font-size: 8.5pt; font-weight: bold;
            text-transform: uppercase; letter-spacing: 0.6pt;
            padding: 7px 10px; text-align: left;
        }
        .items-tbl thead th:first-child { border-left: 3px solid #C5A059; }
        .items-tbl thead th:last-child  { border-right: 3px solid #C5A059; text-align: right; }
        .items-tbl thead th:nth-child(2),
        .items-tbl thead th:nth-child(3) { text-align: center; }

        .items-tbl tbody tr           { border-bottom: 1px solid #C5A059; }
        .items-tbl tbody tr:last-child{ border-bottom: 2px solid #111827; }
        .items-tbl tbody td           { padding: 8px 10px; font-size: 9pt; color: #374151; vertical-align: top; }
        .items-tbl tbody td:nth-child(2) { text-align: center; }
        .items-tbl tbody td:nth-child(3) { text-align: center; font-weight: 700; }
        .items-tbl tbody td:last-child   { text-align: right; font-weight: 700; color: #111827; }
        .idesc { font-weight: 700; color: #111827; }
        .isku  { font-size: 7.5pt; color: #9CA3AF; margin-top: 2px; }

        /* ── BOTTOM: terms + totals ── */
        .bot-tbl    { width: 100%; border-collapse: collapse; }
        .bot-tbl td { vertical-align: top; }

        .terms-ttl  { font-size: 8.5pt; font-weight: bold; color: #111827; text-transform: uppercase; letter-spacing: 0.5pt; margin-bottom: 4px; }
        .terms-body { font-size: 8pt; color: #4B5563; line-height: 1.55; max-width: 220px; margin-bottom: 10px; }
        .thanks     { font-size: 8.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; color: #111827; margin-bottom: 7px; }
        .crow       { margin-bottom: 5px; font-size: 8pt; color: #374151; }
        .cbadge     {
            display: inline-block; width: 14px; height: 14px; line-height: 14px;
            border-radius: 50%; background: #0A5C36; color: #C5A059;
            text-align: center; font-size: 7.5pt; font-weight: bold;
            margin-right: 5px; vertical-align: middle;
        }

        .sum-wrap   { width: 215px; margin-left: auto; }
        .sum-tbl    { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 5px; }
        .sum-tbl td { padding: 2px 0; }
        .sl  { color: #4B5563; }
        .sr  { text-align: right; font-weight: 700; color: #111827; }
        .sr-r{ text-align: right; font-weight: 700; color: #DC2626; }
        .sr-g{ text-align: right; font-weight: 700; color: #059669; }

        .total-pill { background: #111827; border: 1.5px solid #C5A059; border-radius: 5px; padding: 6px 10px; margin-bottom: 8px; }
        .tp-tbl     { width: 100%; border-collapse: collapse; }
        .tpl { font-size: 9pt; font-weight: bold; color: #FFF; text-transform: uppercase; letter-spacing: 0.7pt; }
        .tpr { font-size: 11.5pt; font-weight: bold; color: #C5A059; text-align: right; }

        .sig      { width: 160px; margin-left: auto; text-align: center; padding-top: 14px; }
        .sig-line { border-top: 1px solid #111827; margin-bottom: 4px; }
        .sig-name { font-size: 9pt; font-weight: bold; color: #111827; text-transform: uppercase; letter-spacing: 0.5pt; }
        .sig-role { font-size: 7.5pt; color: #6B7280; text-transform: uppercase; letter-spacing: 0.9pt; }
    </style>
</head>
<body>

    <!-- HEADER GEOMETRY — normal flow, sits at top -->
    <img class="header-geo" src="data:image/svg+xml;base64,{{ $headerSvg }}" alt="">

    <!-- FOOTER GEOMETRY — fixed to page bottom in Dompdf -->
    <img class="footer-geo" src="data:image/svg+xml;base64,{{ $footerSvg }}" alt="">

    <!-- CONTENT -->
    <div class="content">

        <table class="hdr-tbl">
            <tr>
                <td style="width:52%;">
                    @if($logoBase64)
                        <img src="{{ $logoBase64 }}" class="brand-logo" alt="Glows Collections">
                    @endif
                    <div class="co-name">Glows Collections</div>
                    <div class="co-tag">Timeless Elegance, Beautifully Crafted</div>

                    <div class="lbl-em">Invoice To:</div>
                    <div class="cli-name">{{ $invoice->customer_name }}</div>
                    <div class="cli-sub">Valued Client &bull; Kaduna</div>

                    <table class="m-mini">
                        <tr><td>Phone:</td>  <td>{{ $invoice->customer_phone ?? '—' }}</td></tr>
                        <tr><td>Email:</td>  <td>{{ $invoice->customer_email ?? '—' }}</td></tr>
                        <tr><td>Address:</td><td>{{ $invoice->billing_address ?? ($invoice->order?->delivery_address ?? 'Kaduna, Nigeria') }}</td></tr>
                    </table>
                </td>
                <td style="width:48%;">
                    <div class="doc-title">INVOICE</div>
                    <table class="meta-tbl">
                        <tr><td class="ml">Invoice No:</td>  <td class="mr">#{{ $invoice->invoice_number }}</td></tr>
                        <tr><td class="ml">Invoice Date:</td><td class="mr">{{ $invoice->issue_date ? $invoice->issue_date->format('d M, Y') : now()->format('d M, Y') }}</td></tr>
                        <tr><td class="ml">Due Date:</td>    <td class="mr">{{ $invoice->due_date ? $invoice->due_date->format('d M, Y') : now()->addDays(3)->format('d M, Y') }}</td></tr>
                    </table>
                    <div class="pay-lbl">Payment Method</div>
                    <table class="pay-tbl">
                        <tr><td class="pl">Account No:</td>   <td class="pr">0123456789</td></tr>
                        <tr><td class="pl">Account Name:</td> <td class="pr">Glows Collections Ltd</td></tr>
                        <tr><td class="pl">Bank:</td>         <td class="pr" style="color:#0A5C36;">Zenith Bank / Paystack</td></tr>
                    </table>
                </td>
            </tr>
        </table>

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
                    <td colspan="4" style="text-align:center;color:#9CA3AF;padding:12px;">No items listed.</td>
                </tr>
                @endforelse
            </tbody>
        </table>

        <table class="bot-tbl">
            <tr>
                <td style="width:52%;">
                    <div class="terms-ttl">Terms and Conditions</div>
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
                        <table class="sum-tbl" style="margin-bottom:8px;">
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

    <!--
        SPACER BAND: a thin gold divider line just above the footer
        to visually bridge the white space. Sits 95px from bottom (above footer-geo).
        position:fixed lets Dompdf place it at an exact page position.
    -->
    <div style="position:fixed; bottom:90px; left:0; width:100%; height:1px; background:#C5A059; opacity:0.4;"></div>

</body>
</html>
