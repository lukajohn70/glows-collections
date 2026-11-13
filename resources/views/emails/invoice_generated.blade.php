<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice - Glows Collections</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #FAF8F5;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #111827;
            -webkit-font-smoothing: antialiased;
        }
        table { border-collapse: collapse; }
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
        .content { padding: 32px 28px; }
        .greeting { font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 12px; }
        .lead-text { font-size: 14px; line-height: 1.6; color: #4B5563; margin-bottom: 24px; }
        .meta-box {
            background-color: #FAF8F5;
            border: 1px solid #E5E7EB;
            border-left: 4px solid #0A5C36;
            border-radius: 4px;
            padding: 16px;
            margin-bottom: 24px;
        }
        .meta-label { color: #6B7280; font-size: 13px; font-weight: 500; }
        .meta-val { color: #111827; font-size: 13px; font-weight: 600; text-align: right; }
        .items-table { width: 100%; margin-bottom: 24px; border-top: 1px solid #E5E7EB; }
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
        }
        .total-row td {
            font-size: 15px;
            font-weight: 700;
            color: #0A5C36;
            border-top: 2px solid #E5E7EB;
            border-bottom: 2px solid #E5E7EB;
            padding: 10px 8px;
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
        .footer a { color: #C5A059; text-decoration: none; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="brand-title">Glows Collections</h1>
            <div class="brand-tagline">Timeless Elegance, Beautifully Crafted</div>
        </div>

        <div class="content">
            <div class="greeting">Dear {{ $invoice->customer_name }},</div>
            <p class="lead-text">
                Your official invoice <strong>{{ $invoice->invoice_number }}</strong> has been prepared by the Glows Collections atelier team.
                Your official <strong>A4 PDF Invoice</strong> is attached to this email.
            </p>

            <table class="meta-box" width="100%">
                <tr>
                    <td class="meta-label">Invoice Number:</td>
                    <td class="meta-val">{{ $invoice->invoice_number }}</td>
                </tr>
                <tr>
                    <td class="meta-label">Issue Date:</td>
                    <td class="meta-val">{{ $invoice->issue_date ? $invoice->issue_date->format('M d, Y') : now()->format('M d, Y') }}</td>
                </tr>
                <tr>
                    <td class="meta-label">Due Date:</td>
                    <td class="meta-val">{{ $invoice->due_date ? $invoice->due_date->format('M d, Y') : 'Due upon receipt' }}</td>
                </tr>
                <tr>
                    <td class="meta-label">Status:</td>
                    <td class="meta-val" style="color: {{ $invoice->status === 'paid' ? '#059669' : '#D97706' }};">
                        {{ strtoupper($invoice->status) }}
                    </td>
                </tr>
            </table>

            <table class="items-table">
                <thead>
                    <tr>
                        <th>Item Description</th>
                        <th style="text-align: center;">Qty</th>
                        <th style="text-align: right;">Unit Price</th>
                        <th style="text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($invoice->items as $item)
                        <tr>
                            <td>
                                <strong>{{ $item->description_snapshot }}</strong>
                                @if(!empty($item->sku_snapshot))
                                    <div style="font-size: 10px; color: #9CA3AF;">SKU: {{ $item->sku_snapshot }}</div>
                                @endif
                            </td>
                            <td style="text-align: center;">{{ rtrim(rtrim(number_format((float) $item->quantity, 2), '0'), '.') }}</td>
                            <td style="text-align: right;">&#8358;{{ number_format((float) $item->unit_price, 2) }}</td>
                            <td style="text-align: right; font-weight: 600;">&#8358;{{ number_format((float) $item->line_total, 2) }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <table width="100%" style="margin-bottom: 24px;">
                <tr>
                    <td style="color: #6B7280; font-size: 13px; padding: 4px 8px;">Subtotal</td>
                    <td style="text-align: right; font-size: 13px; font-weight: 500; padding: 4px 8px;">&#8358;{{ number_format((float) $invoice->subtotal, 2) }}</td>
                </tr>
                @if((float) $invoice->delivery_fee > 0)
                    <tr>
                        <td style="color: #6B7280; font-size: 13px; padding: 4px 8px;">Delivery Fee</td>
                        <td style="text-align: right; font-size: 13px; font-weight: 500; padding: 4px 8px;">&#8358;{{ number_format((float) $invoice->delivery_fee, 2) }}</td>
                    </tr>
                @endif
                @if((float) $invoice->discount_amount > 0)
                    <tr>
                        <td style="color: #059669; font-size: 13px; padding: 4px 8px;">Discount</td>
                        <td style="text-align: right; font-size: 13px; font-weight: 500; color: #059669; padding: 4px 8px;">-&#8358;{{ number_format((float) $invoice->discount_amount, 2) }}</td>
                    </tr>
                @endif
                <tr class="total-row">
                    <td>Total Due</td>
                    <td style="text-align: right;">&#8358;{{ number_format((float) $invoice->total_amount, 2) }}</td>
                </tr>
            </table>

            <div style="text-align: center; margin: 28px 0 12px 0;">
                <a href="{{ route('invoices.show', $invoice->uuid) }}" class="cta-btn">
                    View & Pay Invoice Online
                </a>
            </div>

            <p style="font-size: 12px; color: #6B7280; text-align: center; margin-top: 20px;">
                Kaduna Atelier Concierge: <a href="https://wa.me/2348078043667" style="color: #0A5C36; font-weight: 600;">+234 807 804 3667</a>
            </p>
        </div>

        <div class="footer">
            <strong style="color: #F3F4F6;">GLOWS COLLECTIONS ATELIER</strong><br>
            Kaduna, Nigeria • Phone/WhatsApp: +234 807 804 3667<br>
            <a href="{{ url('/') }}">Visit Storefront</a>
        </div>
    </div>
</body>
</html>
