<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $receipt->receipt_number }} - Glows Collections Receipt</title>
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
            margin-bottom: 24px;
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
        .receipt-badge-title {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 22px;
            color: #0A5C36;
            text-transform: uppercase;
            text-align: right;
            margin: 0;
        }
        .receipt-number {
            font-size: 12px;
            font-weight: bold;
            color: #4B5563;
            text-align: right;
            margin-top: 4px;
        }
        .status-pill {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 6px;
            background-color: #DCFCE7;
            color: #166534;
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
        .receipt-card {
            background-color: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 8px;
            padding: 18px 24px;
            margin-bottom: 24px;
        }
        .highlight-amount {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 26px;
            font-weight: bold;
            color: #0A5C36;
            margin-top: 4px;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .details-table th {
            background-color: #0A5C36;
            color: #FFFFFF;
            text-align: left;
            padding: 8px 10px;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .details-table td {
            padding: 10px;
            border-bottom: 1px solid #E5E7EB;
            font-size: 11px;
        }
        .summary-box {
            width: 100%;
            margin-bottom: 30px;
        }
        .summary-table {
            width: 280px;
            margin-left: auto;
            border-collapse: collapse;
        }
        .summary-table td {
            padding: 4px 8px;
            font-size: 11px;
        }
        .summary-table .total-row {
            border-top: 2px solid #C5A059;
            border-bottom: 2px solid #C5A059;
            font-weight: bold;
            color: #0A5C36;
            font-size: 13px;
        }
        .footer {
            border-top: 1px solid #E5E7EB;
            padding-top: 16px;
            margin-top: 30px;
            text-align: center;
            font-size: 9px;
            color: #6B7280;
        }
        .stamp-box {
            border: 2px dashed #0A5C36;
            padding: 10px 14px;
            text-align: center;
            display: inline-block;
            border-radius: 6px;
            margin-top: 10px;
        }
    </style>
</head>
<body>

    <!-- Header -->
    <table class="header-table">
        <tr>
            <td style="vertical-align: top; width: 60%;">
                <div class="logo-title">GLOWS COLLECTIONS</div>
                <div class="logo-subtitle">Timeless Elegance, Beautifully Crafted</div>
                <div style="margin-top: 10px; color: #4B5563; font-size: 10px; line-height: 1.4;">
                    Lagos Fashion Island, Lekki Phase 1, Lagos, Nigeria<br>
                    <strong>Email:</strong> finance@glowscollections.com | <strong>Support:</strong> +234 800 000 0000<br>
                    <strong>Web:</strong> www.glowscollections.com
                </div>
            </td>
            <td style="vertical-align: top; width: 40%; text-align: right;">
                <div class="receipt-badge-title">OFFICIAL RECEIPT</div>
                <div class="receipt-number">{{ $receipt->receipt_number }}</div>
                <div>
                    <span class="status-pill">VERIFIED & PAID</span>
                </div>
            </td>
        </tr>
    </table>

    <!-- Metadata Section -->
    <table class="meta-table">
        <tr>
            <td style="width: 48%; vertical-align: top;">
                <div class="meta-box-title">Received From (Customer Details)</div>
                <div style="font-size: 12px; font-weight: bold; color: #111827; margin-bottom: 2px;">
                    {{ $receipt->invoice->customer_name }}
                </div>
                <div style="color: #4B5563;">
                    Email: {{ $receipt->invoice->customer_email }}<br>
                    Phone: {{ $receipt->invoice->customer_phone }}<br>
                    Billing Address: {{ $receipt->invoice->billing_address ?? 'On File' }}
                </div>
            </td>
            <td style="width: 4%;"></td>
            <td style="width: 48%; vertical-align: top;">
                <div class="meta-box-title">Payment & Accounting Reference</div>
                <table style="width: 100%; font-size: 10px; color: #4B5563;">
                    <tr>
                        <td style="padding: 2px 0;"><strong>Receipt Date:</strong></td>
                        <td style="text-align: right;">{{ $receipt->issued_at ? $receipt->issued_at->format('F d, Y h:i A') : now()->format('F d, Y') }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px 0;"><strong>Invoice Reference:</strong></td>
                        <td style="text-align: right; font-weight: bold; color: #0A5C36;">{{ $receipt->invoice->invoice_number }}</td>
                    </tr>
                    @if($receipt->order)
                    <tr>
                        <td style="padding: 2px 0;"><strong>Order Number:</strong></td>
                        <td style="text-align: right; font-weight: bold;">{{ $receipt->order->order_number }}</td>
                    </tr>
                    @endif
                    <tr>
                        <td style="padding: 2px 0;"><strong>Payment Method:</strong></td>
                        <td style="text-align: right; text-transform: uppercase;">{{ str_replace('_', ' ', $receipt->payment->payment_method ?? 'Bank Transfer') }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px 0;"><strong>Transaction Ref:</strong></td>
                        <td style="text-align: right; font-family: monospace;">{{ $receipt->payment->transaction_reference ?? 'N/A' }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Highlight Box -->
    <div class="receipt-card">
        <table style="width: 100%;">
            <tr>
                <td>
                    <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #64748B; font-weight: bold;">
                        Amount Received in Full / Cleared Funds:
                    </div>
                    <div class="highlight-amount">
                        ₦{{ number_format((float) $receipt->amount_received, 2) }}
                    </div>
                </td>
                <td style="text-align: right;">
                    <div class="stamp-box">
                        <span style="font-weight: bold; color: #0A5C36; font-size: 10px; letter-spacing: 1px;">GLOWS COLLECTIONS</span><br>
                        <span style="font-size: 8px; color: #059669; text-transform: uppercase;">PAYMENT VERIFIED & CLEARED</span>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <!-- Settlement Table -->
    <table class="details-table">
        <thead>
            <tr>
                <th>Description / Ledger Account</th>
                <th>Payment Date</th>
                <th>Method / Channel</th>
                <th style="text-align: right;">Amount Paid</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    <strong>Settlement for Invoice {{ $receipt->invoice->invoice_number }}</strong>
                    <div style="font-size: 9px; color: #6B7280; margin-top: 2px;">
                        Transaction Reference: {{ $receipt->payment->transaction_reference ?? 'N/A' }}
                    </div>
                </td>
                <td>{{ $receipt->issued_at ? $receipt->issued_at->format('Y-m-d') : date('Y-m-d') }}</td>
                <td style="text-transform: uppercase;">{{ str_replace('_', ' ', $receipt->payment->payment_method ?? 'Bank Transfer') }}</td>
                <td style="text-align: right; font-weight: bold; color: #0A5C36;">₦{{ number_format((float) $receipt->amount_received, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <!-- Summary Box -->
    <div class="summary-box">
        <table class="summary-table">
            <tr>
                <td>Total Invoiced:</td>
                <td style="text-align: right;">₦{{ number_format((float) $receipt->invoice->total_amount, 2) }}</td>
            </tr>
            <tr>
                <td>Total Payments Cleared:</td>
                <td style="text-align: right; color: #059669;">₦{{ number_format((float) $receipt->invoice->amount_paid, 2) }}</td>
            </tr>
            <tr class="total-row">
                <td>Remaining Balance:</td>
                <td style="text-align: right;">₦{{ number_format((float) $receipt->balance_remaining, 2) }}</td>
            </tr>
        </table>
    </div>

    <!-- Footer -->
    <div class="footer">
        <p style="font-weight: bold; color: #0A5C36; font-size: 10px; margin-bottom: 4px;">
            Thank you for choosing Glows Collections. We appreciate your valued business.
        </p>
        <p>
            This document serves as an official electronic receipt issued by Glows Collections Nigeria.<br>
            For any billing questions or order tracking, please contact our concierge team at finance@glowscollections.com or WhatsApp +234 800 000 0000.
        </p>
    </div>

</body>
</html>
