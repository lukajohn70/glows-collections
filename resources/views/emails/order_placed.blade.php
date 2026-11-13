<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation & Invoice - Glows Collections</title>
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
        .order-meta-box {
            background-color: #FAF8F5;
            border: 1px solid #E5E7EB;
            border-left: 4px solid #0A5C36;
            border-radius: 4px;
            padding: 16px;
            margin-bottom: 24px;
        }
        .meta-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            margin-bottom: 6px;
        }
        .meta-label {
            color: #6B7280;
            font-weight: 500;
        }
        .meta-val {
            color: #111827;
            font-weight: 600;
        }
        .items-table {
            width: 100%;
            margin-bottom: 24px;
            border-top: 1px solid #E5E7EB;
        }
        .items-table th {
            text-align: left;
            padding: 10px 8px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #6B7280;
            border-bottom: 1px solid #E5E7EB;
            background: #F9FAFB;
        }
        .items-table td {
            padding: 12px 8px;
            font-size: 13px;
            border-bottom: 1px solid #F3F4F6;
            vertical-align: top;
        }
        .summary-table {
            width: 100%;
            margin-bottom: 24px;
        }
        .summary-table td {
            padding: 6px 8px;
            font-size: 13px;
        }
        .total-row td {
            font-size: 15px;
            font-weight: 700;
            color: #0A5C36;
            border-top: 2px solid #E5E7EB;
            border-bottom: 2px solid #E5E7EB;
            padding: 10px 8px;
        }
        .bank-box {
            background-color: #F0FDF4;
            border: 1px solid #BBF7D0;
            border-radius: 6px;
            padding: 18px;
            margin-bottom: 24px;
        }
        .bank-title {
            color: #0A5C36;
            font-weight: 700;
            font-size: 14px;
            margin-top: 0;
            margin-bottom: 10px;
        }
        .cta-btn {
            display: inline-block;
            background-color: #0A5C36;
            color: #FFFFFF !important;
            text-decoration: none;
            padding: 13px 26px;
            border-radius: 4px;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            text-align: center;
        }
        .footer {
            background-color: #111827;
            padding: 24px;
            text-align: center;
            color: #9CA3AF;
            font-size: 11px;
            line-height: 1.6;
        }
        .footer a {
            color: #C5A059;
            text-decoration: none;
        }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 9999px;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .badge-pending {
            background-color: #FEF3C7;
            color: #92400E;
        }
        .badge-paid {
            background-color: #D1FAE5;
            color: #065F46;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- BRAND HEADER -->
        <div class="header">
            <h1 class="brand-title">Glows Collections</h1>
            <div class="brand-tagline">Timeless Elegance, Beautifully Crafted</div>
        </div>

        <!-- MAIN BODY CONTENT -->
        <div class="content">
            <div class="greeting">Dear {{ $order->customer_name }},</div>
            <p class="lead-text">
                Thank you for shopping with Glows Collections. We have received your order <strong>#{{ $order->order_number }}</strong>.
                Your official <strong>A4 PDF Invoice</strong> is attached to this email for your records.
            </p>

            <!-- ORDER METADATA -->
            <table class="order-meta-box" width="100%">
                <tr>
                    <td style="padding: 4px 0;"><span class="meta-label">Order Number:</span></td>
                    <td style="padding: 4px 0; text-align: right;"><span class="meta-val">#{{ $order->order_number }}</span></td>
                </tr>
                <tr>
                    <td style="padding: 4px 0;"><span class="meta-label">Invoice Number:</span></td>
                    <td style="padding: 4px 0; text-align: right;"><span class="meta-val">{{ $invoice->invoice_number ?? 'Pending' }}</span></td>
                </tr>
                <tr>
                    <td style="padding: 4px 0;"><span class="meta-label">Order Date:</span></td>
                    <td style="padding: 4px 0; text-align: right;"><span class="meta-val">{{ $order->created_at->format('M d, Y h:i A') }}</span></td>
                </tr>
                <tr>
                    <td style="padding: 4px 0;"><span class="meta-label">Order Status:</span></td>
                    <td style="padding: 4px 0; text-align: right;">
                        <span class="badge {{ $order->order_status === 'processing' ? 'badge-paid' : 'badge-pending' }}">
                            {{ strtoupper(str_replace('_', ' ', $order->order_status)) }}
                        </span>
                    </td>
                </tr>
                <tr>
                    <td style="padding: 4px 0;"><span class="meta-label">Delivery Destination:</span></td>
                    <td style="padding: 4px 0; text-align: right;"><span class="meta-val">{{ $order->delivery_city }}, {{ $order->delivery_state }}</span></td>
                </tr>
            </table>

            <!-- ITEMS TABLE -->
            <table class="items-table">
                <thead>
                    <tr>
                        <th>Item & Details</th>
                        <th style="text-align: center;">Qty</th>
                        <th style="text-align: right;">Unit Price</th>
                        <th style="text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($order->items as $item)
                        <tr>
                            <td>
                                <strong style="color: #111827;">{{ $item->product_name_snapshot }}</strong>
                                @if(!empty($item->variant_details_snapshot))
                                    <div style="font-size: 11px; color: #6B7280; margin-top: 2px;">{{ $item->variant_details_snapshot }}</div>
                                @endif
                                @if(!empty($item->sku_snapshot))
                                    <div style="font-size: 10px; color: #9CA3AF;">SKU: {{ $item->sku_snapshot }}</div>
                                @endif
                            </td>
                            <td style="text-align: center; color: #4B5563;">{{ rtrim(rtrim(number_format((float) $item->quantity, 2), '0'), '.') }}</td>
                            <td style="text-align: right; color: #4B5563;">&#8358;{{ number_format((float) $item->unit_price, 2) }}</td>
                            <td style="text-align: right; font-weight: 600; color: #111827;">&#8358;{{ number_format((float) $item->line_total, 2) }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <!-- TOTALS SUMMARY -->
            <table class="summary-table">
                <tr>
                    <td style="color: #6B7280;">Subtotal</td>
                    <td style="text-align: right; font-weight: 500;">&#8358;{{ number_format((float) $order->subtotal, 2) }}</td>
                </tr>
                <tr>
                    <td style="color: #6B7280;">Nationwide Delivery ({{ $order->delivery_state }})</td>
                    <td style="text-align: right; font-weight: 500;">&#8358;{{ number_format((float) $order->delivery_fee, 2) }}</td>
                </tr>
                @if((float) $order->discount_amount > 0)
                    <tr>
                        <td style="color: #059669;">Special Discount</td>
                        <td style="text-align: right; font-weight: 500; color: #059669;">-&#8358;{{ number_format((float) $order->discount_amount, 2) }}</td>
                    </tr>
                @endif
                <tr class="total-row">
                    <td>Total Due</td>
                    <td style="text-align: right;">&#8358;{{ number_format((float) $order->total_amount, 2) }}</td>
                </tr>
            </table>

            <!-- BANK TRANSFER INSTRUCTIONS IF UNPAID -->
            @if($invoice && $invoice->status !== 'paid' && (float) $invoice->balance_due > 0)
                <div class="bank-box">
                    <h3 class="bank-title">Bank Transfer Payment Instructions</h3>
                    <p style="font-size: 12px; color: #374151; margin-top: 0; margin-bottom: 12px;">
                        Kindly make payment of <strong>&#8358;{{ number_format((float) $invoice->balance_due, 2) }}</strong> to the official Glows Collections account below:
                    </p>
                    <table width="100%" style="font-size: 12px; margin-bottom: 12px;">
                        <tr>
                            <td style="color: #4B5563; padding: 2px 0;"><strong>Bank Name:</strong></td>
                            <td style="text-align: right; font-weight: 600; color: #111827;">Zenith Bank PLC</td>
                        </tr>
                        <tr>
                            <td style="color: #4B5563; padding: 2px 0;"><strong>Account Name:</strong></td>
                            <td style="text-align: right; font-weight: 600; color: #111827;">Glows Collections</td>
                        </tr>
                        <tr>
                            <td style="color: #4B5563; padding: 2px 0;"><strong>Account Number:</strong></td>
                            <td style="text-align: right; font-weight: 700; color: #0A5C36; font-size: 14px;">1018273645</td>
                        </tr>
                        <tr>
                            <td style="color: #4B5563; padding: 2px 0;"><strong>Payment Reference:</strong></td>
                            <td style="text-align: right; font-weight: 600; color: #C5A059;">{{ $invoice->invoice_number }}</td>
                        </tr>
                    </table>
                    <p style="font-size: 11px; color: #6B7280; margin: 0;">
                        After making the transfer, please visit your invoice link below to submit your payment reference or receipt slip for immediate verification.
                    </p>
                </div>
            @endif

            <!-- CALL TO ACTION -->
            @if($invoice)
                <div style="text-align: center; margin: 28px 0 12px 0;">
                    <a href="{{ route('invoices.show', $invoice->uuid) }}" class="cta-btn">
                        View & Manage Invoice Online
                    </a>
                </div>
            @endif

            <p style="font-size: 12px; color: #6B7280; text-align: center; margin-top: 20px;">
                Need styling advice or bespoke tailoring assistance? Chat with our Kaduna atelier concierge on WhatsApp at 
                <a href="https://wa.me/2348078043667" style="color: #0A5C36; font-weight: 600; text-decoration: underline;">+234 807 804 3667</a>.
            </p>
        </div>

        <!-- FOOTER -->
        <div class="footer">
            <strong style="color: #F3F4F6; letter-spacing: 1px;">GLOWS COLLECTIONS ATELIER</strong><br>
            Kaduna, Nigeria • Phone/WhatsApp: +234 807 804 3667<br>
            <span style="color: #6B7280;">Bespoke Pleats • Luxury Fabrics • Royal Auto-Gele & Millinery • Ready-to-Wear</span><br><br>
            <a href="{{ url('/') }}">Visit Our Storefront</a> &nbsp;|&nbsp; 
            <a href="{{ route('terms') }}">Terms & Conditions</a> &nbsp;|&nbsp; 
            <a href="{{ route('privacy') }}">Privacy Policy</a>
        </div>
    </div>
</body>
</html>
