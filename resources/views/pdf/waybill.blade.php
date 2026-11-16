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
    <title>{{ $shipment->shipment_reference }} - Dispatch Waybill - Glows Collections</title>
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
        .hdr-tbl { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .hdr-tbl td { vertical-align: top; }

        .brand-logo { width: 44px; height: 44px; object-fit: contain; display: block; margin-bottom: 3px; }
        .co-name    { font-size: 11pt; font-weight: bold; color: #111827; letter-spacing: 0.8pt; text-transform: uppercase; }
        .co-tag     { font-size: 7pt; color: #C5A059; letter-spacing: 1.2pt; text-transform: uppercase; margin-bottom: 8px; }

        .doc-title  { font-size: 20pt; font-weight: bold; color: #111827; text-align: right; text-transform: uppercase; letter-spacing: 1.5pt; margin-bottom: 5px; }
        .doc-sub    { font-size: 8.5pt; color: #0A5C36; font-weight: bold; text-align: right; text-transform: uppercase; letter-spacing: 0.8pt; margin-bottom: 8px; }

        .meta-tbl   { width: 280px; margin-left: auto; border-collapse: collapse; font-size: 8.5pt; }
        .meta-tbl td { padding: 2px 0; white-space: nowrap; }
        .ml { color: #6B7280; width: 110px; }
        .mr { text-align: right; font-weight: 700; color: #111827; }

        /* ── TWO-COLUMN CONSIGNOR / CONSIGNEE ── */
        .addr-card {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        .addr-box {
            width: 48%;
            padding: 10px 12px;
            background: #FAF8F5;
            border: 1px solid #E5E7EB;
            border-radius: 4px;
            vertical-align: top;
        }
        .addr-spacer { width: 4%; }
        .addr-title {
            font-size: 8pt;
            font-weight: bold;
            color: #0A5C36;
            text-transform: uppercase;
            letter-spacing: 0.8pt;
            margin-bottom: 4px;
            border-bottom: 1px solid #C5A059;
            padding-bottom: 2px;
        }
        .addr-name {
            font-size: 10pt;
            font-weight: bold;
            color: #111827;
            margin-bottom: 2px;
        }
        .addr-line {
            font-size: 8.5pt;
            color: #4B5563;
            line-height: 1.35;
        }

        /* ── COURIER & LOGISTICS BANNER ── */
        .logistics-bar {
            width: 100%;
            background: #111827;
            color: #FFFFFF;
            border-left: 4px solid #C5A059;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        .logistics-bar td {
            padding: 8px 12px;
            vertical-align: middle;
        }
        .log-lbl {
            font-size: 7pt;
            text-transform: uppercase;
            color: #C5A059;
            font-weight: bold;
            letter-spacing: 0.6pt;
        }
        .log-val {
            font-size: 9pt;
            font-weight: bold;
            color: #FFFFFF;
            margin-top: 1px;
        }

        /* ── ITEMS TABLE ── */
        .items-tbl { width: 100%; border-collapse: collapse; margin-top: 6px; margin-bottom: 12px; }
        .items-tbl thead tr { background-color: #0A5C36; }
        .items-tbl thead th {
            color: #FFF; font-size: 8.5pt; font-weight: bold;
            text-transform: uppercase; letter-spacing: 0.6pt;
            padding: 6px 10px; text-align: left;
        }
        .items-tbl thead th:first-child { border-left: 3px solid #C5A059; }
        .items-tbl thead th:last-child  { border-right: 3px solid #C5A059; text-align: right; }

        .items-tbl tbody tr { border-bottom: 1px solid #E5E7EB; }
        .items-tbl tbody tr:nth-child(even) { background-color: #FAF8F5; }
        .items-tbl td { padding: 7px 10px; font-size: 8.5pt; color: #111827; vertical-align: top; }
        .td-name { font-weight: 700; color: #111827; }
        .td-sub  { font-size: 7.5pt; color: #6B7280; margin-top: 1px; }

        /* ── SIGN-OFF BLOCK ── */
        .sign-tbl {
            width: 100%;
            border-collapse: collapse;
            margin-top: 14px;
        }
        .sign-box {
            width: 48%;
            border: 1px dashed #9CA3AF;
            padding: 10px;
            border-radius: 4px;
            font-size: 8pt;
            vertical-align: top;
        }
        .sign-title {
            font-size: 7.5pt;
            font-weight: bold;
            text-transform: uppercase;
            color: #0A5C36;
            letter-spacing: 0.6pt;
            margin-bottom: 24px;
        }
        .sign-line {
            border-top: 1px solid #111827;
            padding-top: 3px;
            font-size: 7.5pt;
            color: #4B5563;
        }

        .seal-note {
            margin-top: 10px;
            font-size: 7.5pt;
            color: #6B7280;
            text-align: center;
            font-style: italic;
        }
    </style>
</head>
<body>

    {{-- Top Geometry Band --}}
    <img src="data:image/svg+xml;base64,{{ $headerSvg }}" class="header-geo" alt="">

    {{-- Bottom Geometry Band --}}
    <img src="data:image/svg+xml;base64,{{ $footerSvg }}" class="footer-geo" alt="">

    <div class="content">

        {{-- Header: Brand & Document Meta --}}
        <table class="hdr-tbl">
            <tr>
                <td style="width: 48%;">
                    @if($logoBase64)
                        <img src="{{ $logoBase64 }}" class="brand-logo" alt="Glows Collections">
                    @endif
                    <div class="co-name">Glows Collections</div>
                    <div class="co-tag">Luxury Nigerian Fashion Atelier</div>

                    <div style="font-size: 8pt; color: #4B5563; line-height: 1.4;">
                        Atelier: No. 12 Sultan Road, Kaduna, Nigeria<br>
                        Concierge: +234 807 804 3667<br>
                        Email: concierge@glowscollections.com
                    </div>
                </td>
                <td style="width: 52%; text-align: right;">
                    <div class="doc-title">Dispatch Waybill</div>
                    <div class="doc-sub">Official Parcel Packing Slip</div>

                    <table class="meta-tbl">
                        <tr>
                            <td class="ml">Waybill Ref:</td>
                            <td class="mr" style="color: #0A5C36; font-family: monospace;">{{ $shipment->shipment_reference }}</td>
                        </tr>
                        <tr>
                            <td class="ml">Order No:</td>
                            <td class="mr" style="font-family: monospace;">{{ $order->order_number }}</td>
                        </tr>
                        <tr>
                            <td class="ml">Dispatch Date:</td>
                            <td class="mr">{{ \Carbon\Carbon::parse($shipment->dispatch_date)->format('d M Y') }}</td>
                        </tr>
                        @if($shipment->estimated_delivery_date)
                        <tr>
                            <td class="ml">Estimated Arrival:</td>
                            <td class="mr">{{ \Carbon\Carbon::parse($shipment->estimated_delivery_date)->format('d M Y') }}</td>
                        </tr>
                        @endif
                    </table>
                </td>
            </tr>
        </table>

        {{-- Logistics & Courier Banner --}}
        <table class="logistics-bar">
            <tr>
                <td style="width: 35%;">
                    <div class="log-lbl">Courier Partner</div>
                    <div class="log-val">{{ $shipment->courier_name }}</div>
                </td>
                <td style="width: 40%;">
                    <div class="log-lbl">Courier Tracking / Waybill No</div>
                    <div class="log-val" style="font-family: monospace; letter-spacing: 0.5pt;">{{ $shipment->tracking_number ?? 'In-House Courier / Local Dispatch' }}</div>
                </td>
                <td style="width: 25%; text-align: right;">
                    <div class="log-lbl">Status</div>
                    <div class="log-val" style="color: #C5A059; text-transform: uppercase;">{{ strtoupper($shipment->status) }}</div>
                </td>
            </tr>
        </table>

        {{-- Consignor & Consignee Cards --}}
        <table class="addr-card">
            <tr>
                <td class="addr-box">
                    <div class="addr-title">Consignor (Sender)</div>
                    <div class="addr-name">Glows Collections Atelier</div>
                    <div class="addr-line">No. 12 Sultan Road, Kaduna, Nigeria</div>
                    <div class="addr-line">Phone: +234 807 804 3667</div>
                    <div class="addr-line">Support: concierge@glowscollections.com</div>
                </td>
                <td class="addr-spacer"></td>
                <td class="addr-box" style="border-left: 3px solid #0A5C36;">
                    <div class="addr-title">Consignee (Deliver To)</div>
                    <div class="addr-name">{{ $order->customer_name }}</div>
                    <div class="addr-line"><strong>Address:</strong> {{ $order->delivery_address }}</div>
                    <div class="addr-line"><strong>Destination:</strong> {{ $order->delivery_city }}, {{ $order->delivery_state }}</div>
                    @if($order->delivery_lga)
                        <div class="addr-line"><strong>LGA:</strong> {{ $order->delivery_lga }}</div>
                    @endif
                    @if($order->delivery_landmark)
                        <div class="addr-line"><strong>Landmark:</strong> {{ $order->delivery_landmark }}</div>
                    @endif
                    <div class="addr-line" style="font-weight: bold; color: #0A5C36; margin-top: 2px;">
                        Phone: {{ $order->customer_phone }}
                    </div>
                </td>
            </tr>
        </table>

        {{-- Parcel Contents --}}
        <div style="font-size: 8.5pt; font-weight: bold; text-transform: uppercase; color: #111827; letter-spacing: 0.6pt; margin-bottom: 2px;">
            Package Manifest & Inspection Checklist
        </div>
        <table class="items-tbl">
            <thead>
                <tr>
                    <th style="width: 8%;">#</th>
                    <th style="width: 54%;">Garment / Item Description</th>
                    <th style="width: 23%;">SKU & Attributes</th>
                    <th style="width: 15%; text-align: right;">Quantity</th>
                </tr>
            </thead>
            <tbody>
                @foreach($order->items as $idx => $item)
                    <tr>
                        <td style="color: #6B7280; font-family: monospace;">{{ $idx + 1 }}</td>
                        <td>
                            <div class="td-name">{{ $item->product_name_snapshot }}</div>
                        </td>
                        <td>
                            <div style="font-family: monospace; font-size: 7.5pt; font-weight: bold; color: #0A5C36;">{{ $item->sku_snapshot }}</div>
                            @if($item->variant_details_snapshot)
                                <div class="td-sub">{{ $item->variant_details_snapshot }}</div>
                            @endif
                            @if(!empty($item->custom_measurements))
                                @php
                                    $m = $item->custom_measurements;
                                    $u = ($m['unit'] ?? 'inches') === 'cm' ? 'cm' : 'in';
                                    $details = [];
                                    if (!empty($m['profile_name'])) $details[] = "Profile: " . $m['profile_name'];
                                    if (!empty($m['bust_chest'])) $details[] = "Chest/Bust: " . (float)$m['bust_chest'] . $u;
                                    if (!empty($m['waist'])) $details[] = "Waist: " . (float)$m['waist'] . $u;
                                    if (!empty($m['hips'])) $details[] = "Hips: " . (float)$m['hips'] . $u;
                                    if (!empty($m['shoulder_width'])) $details[] = "Shoulder: " . (float)$m['shoulder_width'] . $u;
                                    if (!empty($m['sleeve_length'])) $details[] = "Sleeve: " . (float)$m['sleeve_length'] . $u;
                                    if (!empty($m['shirt_kaftan_length'])) $details[] = "Length: " . (float)$m['shirt_kaftan_length'] . $u;
                                    if (!empty($m['trouser_length'])) $details[] = "Trouser: " . (float)$m['trouser_length'] . $u;
                                    if (!empty($m['agbada_span'])) $details[] = "Agbada Span: " . (float)$m['agbada_span'] . $u;
                                    if (!empty($m['head_circumference'])) $details[] = "Head: " . (float)$m['head_circumference'] . $u;
                                    if (!empty($m['additional_notes'])) $details[] = "Note: " . $m['additional_notes'];
                                @endphp
                                @if(count($details) > 0)
                                    <div style="margin-top: 3px; font-size: 6.8pt; color: #85580F; background: #FFF9EE; border: 1px solid #F6E5BF; padding: 2px 4px; border-radius: 3px; line-height: 1.25;">
                                        <strong>Bespoke Specs:</strong> {{ implode(' | ', $details) }}
                                    </div>
                                @endif
                            @endif
                        </td>
                        <td style="text-align: right; font-weight: bold; font-family: monospace;">
                            {{ (float) $item->quantity }}
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        @if($shipment->notes || $order->delivery_instructions)
            <div style="background: #FAF8F5; border: 1px solid #E5E7EB; border-radius: 4px; padding: 6px 10px; margin-bottom: 10px; font-size: 7.5pt;">
                <strong>Delivery & Handling Notes:</strong> {{ $shipment->notes ?? $order->delivery_instructions }}
            </div>
        @endif

        {{-- Sign-off Inspection --}}
        <table class="sign-tbl">
            <tr>
                <td class="sign-box">
                    <div class="sign-title">Atelier Quality Control Check</div>
                    <div class="sign-line">Quality Checked & Packaged By: ___________________</div>
                </td>
                <td class="addr-spacer"></td>
                <td class="sign-box">
                    <div class="sign-title">Courier Acceptance & Consignee Delivery</div>
                    <div class="sign-line">Received in Good Condition By: ___________________</div>
                </td>
            </tr>
        </table>

        <div class="seal-note">
            This shipment document was generated electronically by the Glows Collections Operations Suite.
        </div>

    </div>

</body>
</html>
