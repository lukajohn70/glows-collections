<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;

class Setting extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'value',
        'is_encrypted',
        'group',
    ];

    protected $casts = [
        'is_encrypted' => 'boolean',
    ];

    /**
     * Get a setting by key with optional default fallback.
     */
    public static function get(string $key, $default = null)
    {
        $setting = Cache::remember("glows_setting_{$key}", 3600, function () use ($key) {
            return static::where('key', $key)->first();
        });

        if (! $setting || is_null($setting->value)) {
            return $default;
        }

        if ($setting->is_encrypted) {
            try {
                return Crypt::decryptString($setting->value);
            } catch (\Throwable $e) {
                return $default;
            }
        }

        return $setting->value;
    }

    /**
     * Store or update a setting.
     */
    public static function set(string $key, $value, bool $isEncrypted = false, string $group = 'general'): self
    {
        $storedValue = $value;
        if ($isEncrypted && ! is_null($value) && $value !== '') {
            $storedValue = Crypt::encryptString((string) $value);
        }

        $setting = static::updateOrCreate(
            ['key' => $key],
            [
                'value' => $storedValue,
                'is_encrypted' => $isEncrypted,
                'group' => $group,
            ]
        );

        Cache::forget("glows_setting_{$key}");

        return $setting;
    }

    /**
     * Check if a setting exists and is not empty.
     */
    public static function has(string $key): bool
    {
        $val = static::get($key);
        return ! is_null($val) && $val !== '';
    }

    /**
     * Mask a sensitive secret key for UI display.
     */
    public static function mask(?string $secret, int $visible = 4): string
    {
        if (empty($secret)) {
            return '';
        }

        $len = strlen($secret);
        if ($len <= $visible * 2) {
            return str_repeat('•', $len);
        }

        $prefix = substr($secret, 0, min(8, $visible + 4));
        $suffix = substr($secret, -$visible);
        $maskLength = max(8, $len - strlen($prefix) - strlen($suffix));

        return $prefix . str_repeat('•', $maskLength) . $suffix;
    }
}
