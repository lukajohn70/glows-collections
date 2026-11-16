<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\CustomerMeasurement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerMeasurementController extends Controller
{
    /**
     * Display the customer's measurement profiles.
     */
    public function index(Request $request): Response
    {
        $measurements = $request->user()
            ->measurements()
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return Inertia::render('Customer/Measurements', [
            'measurements' => $measurements,
        ]);
    }

    /**
     * Store a new measurement profile.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'profile_name' => 'required|string|max:100',
            'gender' => 'required|in:women,men,unisex',
            'unit' => 'required|in:inches,cm',
            'bust_chest' => 'nullable|numeric|min:0|max:200',
            'waist' => 'nullable|numeric|min:0|max:200',
            'hips' => 'nullable|numeric|min:0|max:200',
            'shoulder_width' => 'nullable|numeric|min:0|max:200',
            'sleeve_length' => 'nullable|numeric|min:0|max:200',
            'neck' => 'nullable|numeric|min:0|max:200',
            'arm_hole_bicep' => 'nullable|numeric|min:0|max:200',
            'shirt_kaftan_length' => 'nullable|numeric|min:0|max:200',
            'trouser_length' => 'nullable|numeric|min:0|max:200',
            'thigh_circumference' => 'nullable|numeric|min:0|max:200',
            'crotch_rise' => 'nullable|numeric|min:0|max:200',
            'agbada_span' => 'nullable|numeric|min:0|max:300',
            'head_circumference' => 'nullable|numeric|min:0|max:200',
            'additional_notes' => 'nullable|string|max:1000',
            'is_default' => 'nullable|boolean',
        ]);

        $user = $request->user();
        $isFirst = $user->measurements()->count() === 0;
        $isDefault = $request->boolean('is_default') || $isFirst;

        if ($isDefault) {
            $user->measurements()->update(['is_default' => false]);
        }

        $validated['user_id'] = $user->id;
        $validated['is_default'] = $isDefault;

        CustomerMeasurement::create($validated);

        return back()->with('success', "Measurement profile '{$validated['profile_name']}' created successfully.");
    }

    /**
     * Update an existing measurement profile.
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $measurement = $request->user()->measurements()->findOrFail($id);

        $validated = $request->validate([
            'profile_name' => 'required|string|max:100',
            'gender' => 'required|in:women,men,unisex',
            'unit' => 'required|in:inches,cm',
            'bust_chest' => 'nullable|numeric|min:0|max:200',
            'waist' => 'nullable|numeric|min:0|max:200',
            'hips' => 'nullable|numeric|min:0|max:200',
            'shoulder_width' => 'nullable|numeric|min:0|max:200',
            'sleeve_length' => 'nullable|numeric|min:0|max:200',
            'neck' => 'nullable|numeric|min:0|max:200',
            'arm_hole_bicep' => 'nullable|numeric|min:0|max:200',
            'shirt_kaftan_length' => 'nullable|numeric|min:0|max:200',
            'trouser_length' => 'nullable|numeric|min:0|max:200',
            'thigh_circumference' => 'nullable|numeric|min:0|max:200',
            'crotch_rise' => 'nullable|numeric|min:0|max:200',
            'agbada_span' => 'nullable|numeric|min:0|max:300',
            'head_circumference' => 'nullable|numeric|min:0|max:200',
            'additional_notes' => 'nullable|string|max:1000',
            'is_default' => 'nullable|boolean',
        ]);

        if ($request->boolean('is_default') && ! $measurement->is_default) {
            $request->user()->measurements()->update(['is_default' => false]);
            $validated['is_default'] = true;
        }

        $measurement->update($validated);

        return back()->with('success', "Measurement profile '{$measurement->profile_name}' updated successfully.");
    }

    /**
     * Delete a measurement profile.
     */
    public function destroy(Request $request, int $id): RedirectResponse
    {
        $measurement = $request->user()->measurements()->findOrFail($id);
        $name = $measurement->profile_name;
        $wasDefault = $measurement->is_default;

        $measurement->delete();

        // If default was deleted, assign another as default if any exist
        if ($wasDefault) {
            $next = $request->user()->measurements()->first();
            if ($next) {
                $next->update(['is_default' => true]);
            }
        }

        return back()->with('success', "Measurement profile '{$name}' removed.");
    }

    /**
     * Set a profile as the default measurement.
     */
    public function setDefault(Request $request, int $id): RedirectResponse
    {
        $measurement = $request->user()->measurements()->findOrFail($id);

        $request->user()->measurements()->update(['is_default' => false]);
        $measurement->update(['is_default' => true]);

        return back()->with('success', "'{$measurement->profile_name}' is now your default measurement profile.");
    }
}
