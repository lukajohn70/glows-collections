<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class AdminSettingsController extends Controller
{
    /**
     * Display the settings and payment gateway console.
     */
    public function index(): Response
    {
        $rawSecretKey = Setting::get('paystack_secret_key', config('services.paystack.secret_key', ''));

        return Inertia::render('Admin/Settings/Index', [
            'paystack' => [
                'public_key' => Setting::get('paystack_public_key', config('services.paystack.public_key', '')),
                'secret_key_masked' => Setting::mask($rawSecretKey),
                'has_secret_key' => ! empty($rawSecretKey),
                'mode' => Setting::get('paystack_mode', 'test'),
                'enabled' => filter_var(Setting::get('paystack_enabled', true), FILTER_VALIDATE_BOOLEAN),
                'webhook_url' => url('/webhooks/paystack'),
            ],
            'store' => [
                'bank_name' => Setting::get('bank_name', 'Zenith Bank PLC'),
                'account_name' => Setting::get('account_name', 'Glows Collections Limited'),
                'account_number' => Setting::get('account_number', '1223456789'),
                'sort_code' => Setting::get('sort_code', '057150013'),
                'bank_instructions' => Setting::get('bank_instructions', 'Please include your Invoice Number as the transfer narration for swift verification.'),
                'atelier_phone' => Setting::get('atelier_phone', '+234 807 804 3667'),
                'concierge_email' => Setting::get('concierge_email', 'concierge@glowscollections.com'),
            ],
            'system' => [
                'app_env' => config('app.env'),
                'app_debug' => (bool) config('app.debug'),
                'app_url' => config('app.url'),
            ],
        ]);
    }

    /**
     * Update Paystack gateway credentials and toggle live/test mode.
     */
    public function updatePaystack(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'paystack_public_key' => 'nullable|string|max:255',
            'paystack_secret_key' => 'nullable|string|max:255',
            'paystack_mode' => 'required|in:test,live',
            'paystack_enabled' => 'required|boolean',
        ]);

        Setting::set('paystack_public_key', trim((string) ($validated['paystack_public_key'] ?? '')), false, 'payments');
        Setting::set('paystack_mode', $validated['paystack_mode'], false, 'payments');
        Setting::set('paystack_enabled', $validated['paystack_enabled'] ? '1' : '0', false, 'payments');

        // Only update secret key if non-empty and not masked with bullet points
        $secretKeyInput = $validated['paystack_secret_key'] ?? null;
        if (! is_null($secretKeyInput) && $secretKeyInput !== '') {
            if (! str_contains($secretKeyInput, '•')) {
                Setting::set('paystack_secret_key', trim($secretKeyInput), true, 'payments');
            }
        } elseif ($request->has('paystack_secret_key') && $secretKeyInput === '') {
            // User explicitly cleared the secret key
            Setting::set('paystack_secret_key', '', true, 'payments');
        }

        return redirect()->route('admin.settings.index')
            ->with('success', 'Paystack payment gateway configuration updated securely.');
    }

    /**
     * Test the Paystack API connection directly using configured credentials.
     */
    public function testPaystackConnection(Request $request): RedirectResponse
    {
        $secretKey = $request->input('secret_key');

        if (empty($secretKey) || str_contains($secretKey, '•')) {
            $secretKey = Setting::get('paystack_secret_key', config('services.paystack.secret_key', ''));
        }

        if (empty($secretKey)) {
            return redirect()->route('admin.settings.index')
                ->with('error', 'No Paystack secret key configured. Please enter your secret key and save.');
        }

        if (str_starts_with($secretKey, 'dummy') || $secretKey === 'sk_test_placeholder') {
            return redirect()->route('admin.settings.index')
                ->with('success', 'Local dev sandbox mode detected: Key format is valid for simulated test flows.');
        }

        try {
            $response = Http::withToken($secretKey)
                ->timeout(10)
                ->get('https://api.paystack.co/balance');

            $data = $response->json();

            if ($response->successful() && ($data['status'] ?? false)) {
                $balances = collect($data['data'] ?? [])
                    ->map(fn ($b) => ($b['currency'] ?? 'NGN') . ' ' . number_format(($b['balance'] ?? 0) / 100, 2))
                    ->join(', ');

                $msg = 'Paystack API connected successfully! Live merchant balance: ' . ($balances ?: 'NGN 0.00');

                return redirect()->route('admin.settings.index')
                    ->with('success', $msg);
            }

            $errorMsg = $data['message'] ?? 'Paystack authentication failed. Check your Secret Key.';

            return redirect()->route('admin.settings.index')
                ->with('error', 'Paystack Connection Error: ' . $errorMsg);
        } catch (\Throwable $e) {
            Log::error('Paystack API test error: ' . $e->getMessage());

            return redirect()->route('admin.settings.index')
                ->with('error', 'Unable to reach Paystack servers: ' . $e->getMessage());
        }
    }

    /**
     * Update Atelier Store contact and Bank Transfer details.
     */
    public function updateStore(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'bank_name' => 'required|string|max:100',
            'account_name' => 'required|string|max:150',
            'account_number' => 'required|string|max:30',
            'sort_code' => 'nullable|string|max:30',
            'bank_instructions' => 'nullable|string|max:500',
            'atelier_phone' => 'required|string|max:30',
            'concierge_email' => 'required|email|max:100',
        ]);

        Setting::set('bank_name', trim($validated['bank_name']), false, 'banking');
        Setting::set('account_name', trim($validated['account_name']), false, 'banking');
        Setting::set('account_number', trim($validated['account_number']), false, 'banking');
        Setting::set('sort_code', trim((string) ($validated['sort_code'] ?? '')), false, 'banking');
        Setting::set('bank_instructions', trim((string) ($validated['bank_instructions'] ?? '')), false, 'banking');
        Setting::set('atelier_phone', trim($validated['atelier_phone']), false, 'store');
        Setting::set('concierge_email', trim($validated['concierge_email']), false, 'store');

        return redirect()->route('admin.settings.index')
            ->with('success', 'Atelier store contact and banking details updated successfully.');
    }
}
