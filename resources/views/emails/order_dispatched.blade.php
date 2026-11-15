<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Dispatched - Glows Collections</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #FAF8F5;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #111827;
            -webkit-font-smoothing: antialiased;
        }
        table {
            border-collapse: collapse;
        }
        .container {
            max-width: 620px;
            margin: 24px auto;
            background: #FFFFFF;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
            border: 1px solid #E5E7EB;
        }
        .header {
            background-color: #0A5C36;
            background: linear-gradient(135deg, #0A5C36 0%, #073B22 100%);
            padding: 32px 28px;
            text-align: center;
            border-bottom: 3px solid #C5A059;
        }
        .brand-title {
            color: #FAF8F5;
            font-family: Georgia, 'Playfair Display', serif;
            font-size: 24px;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin: 0;
            font-weight: 700;
        }
        .brand-tagline {
            color: #C5A059;
            font-size: 11px;
            letter-spacing: 2.5px;
            text-transform: uppercase;
            margin-top: 6px;
        }
        .content {
            padding: 32px 28px;
        }
        .greeting {
            font-size: 16px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 12px;
        }
        .lead-text {
            font-size: 14px;
            line-height: 1.6;
            color: #4B5563;
            margin-bottom: 24px;
        }
        .shipment-card {
            background-color: #FAF8F5;
            border: 1px solid #E5E7EB;
            border-left: 4px solid #C5A059;
            border-radius: 6px;
            padding: 18px 20px;
            margin-bottom: 24px;
        }
        .shipment-card table {
            width: 100%;
        }
        .shipment-card td {
            padding: 4px 0;
            font-size: 13px;
        }
        .shipment-card .label {
            color: #6B7280;
            width: 40%;
        }
        .shipment-card .value {
            font-weight: 600;
            color: #111827;
            text-align: right;
        }
        .items-table {
            width: 100%;
            margin-bottom: 24px;
            border-top: 1px solid #E5E7EB;
        }
        .items-table th {
            text-align: left;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #6B7280;
            padding: 10px 8px;
            border-bottom: 1px solid #E5E7EB;
        }
        .items-table td {
            padding: 10px 8px;
            font-size: 13px;
            border-bottom: 1px solid #F3F4F6;
        }
        .item-name {
            font-weight: 600;
            color: #111827;
        }
        .item-sub {
            font-size: 11px;
            color: #6B7280;
            margin-top: 2px;
        }
        .cta-btn {
            display: inline-block;
            background-color: #0A5C36;
            color: #FFFFFF !important;
            text-decoration: none;
            padding: 14px 32px;
            border-radius: 6px;
            font-weight: 600;
            font-size: 14px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }
        .pdf-notice {
            background: #F0FDF4;
            border: 1px solid #BBF7D0;
            border-radius: 6px;
            padding: 12px 16px;
            margin-top: 24px;
            font-size: 12px;
            color: #166534;
        }
        .footer {
            background-color: #111827;
            padding: 24px 28px;
            text-align: center;
            color: #9CA3AF;
            font-size: 12px;
            line-height: 1.5;
        }
        .footer a {
            color: #C5A059;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Brand Header -->
        <div class="header">
            <h1 class="brand-title">Glows Collections</h1>
            <div class="brand-tagline">Timeless Elegance, Beautifully Crafted</div>
        </div>

        <!-- Body Content -->
        <div class="content">
            <div class="greeting">Dear {{ $order->customer_name }},</div>
            <p class="lead-text">
                Your order <strong>{{ $order->order_number }}</strong> has been carefully inspected, packaged in our atelier gift boxing, and officially handed over to our courier partner for delivery to you.
            </p>

            <!-- Shipment Logistics Details -->
            <div class="shipment-card">
                <table>
                    <tr>
                        <td class="label">Courier Partner:</td>
                        <td class="value">{{ $shipment->courier_name }}</td>
                    </tr>
                    @if($shipment->tracking_number)
                    <tr>
                        <td class="label">Waybill / Tracking No:</td>
                        <td class="value" style="font-family: monospace; color: #0A5C36;">{{ $shipment->tracking_number }}</td>
                    </tr>
                    @endif
                    <tr>
                        <td class="label">Shipment Reference:</td>
                        <td class="value" style="font-family: monospace;">{{ $shipment->shipment_reference }}</td>
                    </tr>
                    <tr>
                        <td class="label">Dispatch Date:</td>
                        <td class="value">{{ \Carbon\Carbon::parse($shipment->dispatch_date)->format('F d, Y') }}</td>
                    </tr>
                    @if($shipment->estimated_delivery_date)
                    <tr>
                        <td class="label">Estimated Delivery:</td>
                        <td class="value">{{ \Carbon\Carbon::parse($shipment->estimated_delivery_date)->format('F d, Y') }}</td>
                    </tr>
                    @endif
                    <tr>
                        <td class="label">Delivery Destination:</td>
                        <td class="value">{{ $order->delivery_city }}, {{ $order->delivery_state }}</td>
                    </tr>
                </table>
            </div>

            <!-- Items Dispatched -->
            <div style="font-size: 13px; font-weight: 600; color: #111827; margin-bottom: 8px;">
                Items in This Shipment:
            </div>
            <table class="items-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th style="text-align: right;">Quantity</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($order->items as $item)
                        <tr>
                            <td>
                                <div class="item-name">{{ $item->product_name_snapshot }}</div>
                                @if($item->variant_details_snapshot)
                                    <div class="item-sub">{{ $item->variant_details_snapshot }}</div>
                                @endif
                            </td>
                            <td style="text-align: right; font-weight: 600; font-family: monospace;">
                                {{ (float) $item->quantity }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0;">
                <a href="{{ url('/orders/track/' . $order->uuid) }}" class="cta-btn">
                    Track Your Shipment
                </a>
            </div>

            <!-- PDF Attachment Notice -->
            <div class="pdf-notice">
                <strong>📎 Official Waybill Attached:</strong> An official A4 Dispatch Waybill & Packing Slip (<code>{{ $shipment->shipment_reference }}-waybill.pdf</code>) is attached to this email for your records and delivery verification.
            </div>

            <p style="font-size: 13px; color: #6B7280; line-height: 1.6; margin-top: 24px;">
                If you have any questions or delivery instructions for the dispatch driver, please contact our atelier concierge via WhatsApp at <strong>+234 807 804 3667</strong>.
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div style="font-weight: 600; color: #FAF8F5; margin-bottom: 4px;">Glows Collections Atelier</div>
            <div>No. 12 Sultan Road, Kaduna, Nigeria</div>
            <div style="margin-top: 8px;">
                Concierge: <a href="tel:+2348078043667">+234 807 804 3667</a> |
                <a href="https://wa.me/2348078043667">WhatsApp Atelier</a>
            </div>
            <div style="margin-top: 12px; font-size: 11px; color: #6B7280;">
                &copy; {{ date('Y') }} Glows Collections. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
