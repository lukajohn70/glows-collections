<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Low Stock Alert — Glows Collections</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #FAF8F5;
            color: #111827;
            margin: 0;
            padding: 30px 15px;
        }
        .container {
            max-width: 640px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
            border: 1px solid #E5E7EB;
        }
        .header {
            background-color: #0A5C36;
            color: #FFFFFF;
            padding: 28px;
            text-align: center;
            border-bottom: 3px solid #C5A059;
        }
        .header h1 {
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
        }
        .header p {
            margin: 6px 0 0;
            font-size: 13px;
            color: #F3E8D0;
        }
        .content {
            padding: 28px;
        }
        .warning-pill {
            display: inline-block;
            background-color: #FEF3C7;
            color: #92400E;
            padding: 6px 12px;
            border-radius: 9999px;
            font-size: 12px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0 24px;
        }
        .table th {
            background-color: #F9FAFB;
            color: #4B5563;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 10px 12px;
            text-align: left;
            border-bottom: 1px solid #E5E7EB;
        }
        .table td {
            padding: 12px;
            border-bottom: 1px solid #F3F4F6;
            font-size: 13px;
        }
        .sku {
            font-family: monospace;
            color: #0A5C36;
            font-weight: 600;
            font-size: 11px;
        }
        .stock-critical {
            color: #DC2626;
            font-weight: 700;
        }
        .btn {
            display: inline-block;
            background-color: #0A5C36;
            color: #FFFFFF !important;
            padding: 12px 24px;
            border-radius: 6px;
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .footer {
            background-color: #F9FAFB;
            padding: 20px 28px;
            text-align: center;
            font-size: 11px;
            color: #6B7280;
            border-top: 1px solid #E5E7EB;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Glows Collections</h1>
            <p>Atelier Inventory & Stock Audit Notification</p>
        </div>

        <div class="content">
            <span class="warning-pill">⚠️ Low Inventory Threshold Reached</span>
            <h2 style="font-size: 18px; margin: 0 0 10px; color: #111827;">Inventory Restock Required</h2>
            <p style="font-size: 13px; line-height: 1.5; color: #4B5563; margin: 0 0 16px;">
                The following product variant(s) have fallen to or below their low-stock reorder thresholds at the Kaduna atelier.
                @if($orderNumber)
                    Triggered following customer sale on order <strong>{{ $orderNumber }}</strong>.
                @endif
            </p>

            <table class="table">
                <thead>
                    <tr>
                        <th>Item & Specs</th>
                        <th>SKU</th>
                        <th style="text-align: right;">Remaining</th>
                        <th style="text-align: right;">Threshold</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($lowStockItems as $item)
                        <tr>
                            <td>
                                <strong>{{ $item['variant']->product->name ?? 'Product' }}</strong>
                                <div style="font-size: 11px; color: #6B7280;">
                                    {{ $item['variant']->size ?? '' }} {{ $item['variant']->color ?? '' }}
                                </div>
                            </td>
                            <td>
                                <span class="sku">{{ $item['variant']->sku }}</span>
                            </td>
                            <td style="text-align: right;" class="stock-critical">
                                {{ (float) $item['remaining'] }} {{ ($item['variant']->product->division ?? '') === 'fabrics' ? 'm' : 'units' }}
                            </td>
                            <td style="text-align: right; color: #6B7280;">
                                {{ (float) $item['threshold'] }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <div style="text-align: center; margin-top: 24px;">
                <a href="{{ config('app.url') }}/admin/inventory" class="btn">
                    Open Stock Audit Console
                </a>
            </div>
        </div>

        <div class="footer">
            <p style="margin: 0;">Glows Collections Limited &bull; No. 12 Sultan Road, Kaduna, Nigeria</p>
            <p style="margin: 4px 0 0;">Automated Inventory Alert &bull; Confidential Internal Record</p>
        </div>
    </div>
</body>
</html>
