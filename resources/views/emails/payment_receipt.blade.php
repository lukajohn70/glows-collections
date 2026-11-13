<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Official Payment Receipt - Glows Collections</title>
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
        .verified-stamp {
            display: inline-block;
            background-color: #ECFDF5;
            border: 2px solid #059669;
            color: #065F46;
            font-weight: 800;
            font-size: 13px;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            padding: 6px 14px;
            border-radius: 4px;
            margin-bottom: 20px;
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
        .receipt-summary-box {
            background-color: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-top: 3px solid #0A5C36;
            border-radius: 6px;
            padding: 18px;
            margin-bottom: 24px;
        }
        .summary-label {
            color: #64748B;
            font-size: 12px;
            font-weight: 500;
            padding: 4px 0;
        }
        .summary-val {
            color: #0F172A;
            font-size: 13px;
            font-weight: 600;
            padding: 4px 0;
            text-align: right;
        }
        .amount-highlight {
            font-size: 24px;
            font-weight: 800;
            color: #0A5C36;
        }
        .balance-box {
            background-color: #FAF8F5;
            border: 1px dashed #D1D5DB;
            border-radius: 6px;
            padding: 16px;
            margin-bottom: 24px;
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
    </style>
</head>
<body>
    <div class="container">
        <!-- BRAND HEADER -->
        <div class="header">
            <h1 class="brand-title">Glows Collections</h1>
            <div class="brand-tagline">Official Verified Payment Receipt</div>
        </div>

        <!-- MAIN BODY CONTENT -->
        <div class="content">
            <div style="text-align: center;">
                <div class="verified-stamp">&#10003; PAYMENT VERIFIED</div>
            </div>

            <div class="greeting">Dear {{ $invoice->customer_name ?? $order->customer_name ?? 'Valued Client' }},</div>
            <p class="lead-text">
                We are pleased to confirm that your payment has been successfully received, verified, and posted to your account.
                Your official <strong>A4 Payment Receipt PDF</strong> is attached to this email.
            </p>

            <!-- AMOUNT HERO -->
            <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 24px;">
                <div style="font-size: 12px; color: #166534; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Amount Received & Verified</div>
                <div class="amount-highlight">&#8358;{{ number_format((float) $receipt->amount_received, 2) }}</div>
                <div style="font-size: 11px; color: #15803D; margin-top: 4px;">Posted on {{ $receipt->issued_at->format('M d, Y h:i A') }}</div>
            </div>

            <!-- RECEIPT DETAILS -->
            <table class="receipt-summary-box" width="100%">
                <tr>
                    <td class="summary-label">Receipt Number:</td>
                    <td class="summary-val">{{ $receipt->receipt_number }}</td>
                </tr>
                <tr>
                    <td class="summary-label">Invoice Number:</td>
                    <td class="summary-val">{{ $invoice->invoice_number }}</td>
                </tr>
                @if($order)
                    <tr>
                        <td class="summary-label">Order Reference:</td>
                        <td class="summary-val">#{{ $order->order_number }}</td>
                    </tr>
                @endif
                <tr>
                    <td class="summary-label">Payment Method:</td>
                    <td class="summary-val">{{ strtoupper(str_replace('_', ' ', $payment->payment_method ?? 'Payment')) }}</td>
                </tr>
                @if(!empty($payment->transaction_reference))
                    <tr>
                        <td class="summary-label">Transaction Reference:</td>
                        <td class="summary-val" style="font-family: monospace; font-size: 12px;">{{ $payment->transaction_reference }}</td>
                    </tr>
                @endif
            </table>

            <!-- ACCOUNT BALANCE POSITION -->
            <table class="balance-box" width="100%">
                <tr>
                    <td style="color: #6B7280; font-size: 13px; padding: 3px 0;">Total Invoice Amount:</td>
                    <td style="text-align: right; font-weight: 600; font-size: 13px; padding: 3px 0;">&#8358;{{ number_format((float) $invoice->total_amount, 2) }}</td>
                </tr>
                <tr>
                    <td style="color: #6B7280; font-size: 13px; padding: 3px 0;">Total Verified to Date:</td>
                    <td style="text-align: right; font-weight: 600; font-size: 13px; padding: 3px 0; color: #059669;">&#8358;{{ number_format((float) $invoice->amount_paid, 2) }}</td>
                </tr>
                <tr>
                    <td style="color: #111827; font-size: 13px; font-weight: 700; padding: 6px 0 3px 0; border-top: 1px solid #E5E7EB;">Balance Remaining:</td>
                    <td style="text-align: right; font-weight: 700; font-size: 14px; padding: 6px 0 3px 0; border-top: 1px solid #E5E7EB; color: {{ (float) $receipt->balance_remaining <= 0 ? '#059669' : '#DC2626' }};">
                        @if((float) $receipt->balance_remaining <= 0)
                            &#8358;0.00 (PAID IN FULL)
                        @else
                            &#8358;{{ number_format((float) $receipt->balance_remaining, 2) }}
                        @endif
                    </td>
                </tr>
            </table>

            @if((float) $receipt->balance_remaining <= 0)
                <div style="background-color: #ECFDF5; border-left: 4px solid #059669; padding: 12px 16px; border-radius: 4px; margin-bottom: 24px; font-size: 13px; color: #065F46;">
                    <strong>Order Confirmed & In Production:</strong> Your payment has settled this invoice in full. Your garments are now being prepared for dispatch by our atelier team.
                </div>
            @endif

            <!-- CALL TO ACTION -->
            @if($invoice)
                <div style="text-align: center; margin: 28px 0 12px 0;">
                    <a href="{{ route('invoices.show', $invoice->uuid) }}" class="cta-btn">
                        View Invoice & Tracking Details
                    </a>
                </div>
            @endif

            <p style="font-size: 12px; color: #6B7280; text-align: center; margin-top: 20px;">
                Have questions regarding delivery or custom measurements? Reach out directly via WhatsApp at 
                <a href="https://wa.me/2348078043667" style="color: #0A5C36; font-weight: 600; text-decoration: underline;">+234 807 804 3667</a>.
            </p>
        </div>

        <!-- FOOTER -->
        <div class="footer">
            <strong style="color: #F3F4F6; letter-spacing: 1px;">GLOWS COLLECTIONS ATELIER</strong><br>
            Kaduna, Nigeria • Phone/WhatsApp: +234 807 804 3667<br>
            <span style="color: #6B7280;">Bespoke Pleats • Luxury Fabrics • Royal Auto-Gele & Millinery • Ready-to-Wear</span><br><br>
            <a href="{{ url('/') }}">Visit Our Storefront</a> &nbsp;|&nbsp; 
            <a href="{{ route('invoices.show', $invoice->uuid) }}">Online Invoice</a> &nbsp;|&nbsp; 
            <a href="{{ route('tracking.index') }}">Track Order</a>
        </div>
    </div>
</body>
</html>
