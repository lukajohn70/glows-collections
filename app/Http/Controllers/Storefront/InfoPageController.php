<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\ShippingZone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InfoPageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('Storefront/Pages/About');
    }

    public function contact(): Response
    {
        return Inertia::render('Storefront/Pages/Contact');
    }

    public function faq(): Response
    {
        return Inertia::render('Storefront/Pages/Faq');
    }

    public function shippingPolicy(): Response
    {
        $zones = ShippingZone::where('is_active', true)->orderBy('base_rate')->get();

        return Inertia::render('Storefront/Pages/ShippingPolicy', [
            'zones' => $zones,
        ]);
    }

    public function returnsPolicy(): Response
    {
        return Inertia::render('Storefront/Pages/ReturnsPolicy');
    }

    public function privacyPolicy(): Response
    {
        return Inertia::render('Storefront/Pages/PrivacyPolicy');
    }

    public function terms(): Response
    {
        return Inertia::render('Storefront/Pages/Terms');
    }
}
