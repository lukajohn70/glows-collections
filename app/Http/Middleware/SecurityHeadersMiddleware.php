<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeadersMiddleware
{
    /**
     * Handle an incoming request and attach OWASP recommended defensive headers.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Vite::useCspNonce();

        $response = $next($request);

        // Security headers according to OWASP Secure Headers Project
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-XSS-Protection', '0');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        if (app()->environment('production') && $request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        // Content Security Policy compatible with Vite, Ziggy, Google Fonts, Unsplash, and Paystack
        $isLocal = app()->environment('local');
        $devHttp = $isLocal ? ' http://localhost:5173 http://127.0.0.1:5173' : '';
        $devWs = $isLocal ? ' ws://localhost:5173 ws://127.0.0.1:5173' : '';

        $cspDirectives = [
            "default-src 'self'",
            "base-uri 'self'",
            "object-src 'none'",
            "frame-ancestors 'self'",
            "script-src 'self' 'nonce-{$nonce}'{$devHttp}",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com{$devHttp}",
            "font-src 'self' https://fonts.gstatic.com data:",
            "img-src 'self' data: blob: https://images.unsplash.com",
            "connect-src 'self' https://api.paystack.co{$devHttp}{$devWs}",
            "frame-src 'self' https://checkout.paystack.com https://standard.paystack.com",
            "form-action 'self' https://checkout.paystack.com https://standard.paystack.com",
        ];

        if (app()->environment('production') && $request->isSecure()) {
            $cspDirectives[] = 'upgrade-insecure-requests';
        }

        $response->headers->set('Content-Security-Policy', implode('; ', $cspDirectives));

        return $response;
    }
}
