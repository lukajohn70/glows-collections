<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class HealthCheckController extends Controller
{
    /**
     * Provide comprehensive production health telemetry.
     */
    public function __invoke(): JsonResponse
    {
        $startTime = microtime(true);
        $checks = [];
        $overallHealthy = true;

        // 1. Database Connectivity & Ping Latency
        try {
            $dbStart = microtime(true);
            DB::select('SELECT 1');
            $dbLatencyMs = round((microtime(true) - $dbStart) * 1000, 2);
            $checks['database'] = [
                'status' => 'healthy',
                'latency_ms' => $dbLatencyMs,
                'connection' => config('database.default'),
            ];
        } catch (\Throwable $e) {
            $overallHealthy = false;
            $checks['database'] = [
                'status' => 'unhealthy',
                'error' => $e->getMessage(),
            ];
        }

        // 2. Cache Read/Write Test
        try {
            $cacheKey = 'health_ping_' . uniqid();
            Cache::put($cacheKey, 'ok', 10);
            $cachedVal = Cache::get($cacheKey);
            Cache::forget($cacheKey);

            $checks['cache'] = [
                'status' => $cachedVal === 'ok' ? 'healthy' : 'degraded',
                'driver' => config('cache.default'),
            ];
        } catch (\Throwable $e) {
            $overallHealthy = false;
            $checks['cache'] = [
                'status' => 'unhealthy',
                'error' => $e->getMessage(),
            ];
        }

        // 3. Private File Storage Write & Read
        try {
            $testFile = 'health_test_' . uniqid() . '.txt';
            Storage::put($testFile, 'glows_health_check');
            $storageOk = Storage::exists($testFile);
            Storage::delete($testFile);

            $checks['storage'] = [
                'status' => $storageOk ? 'healthy' : 'unhealthy',
                'disk' => config('filesystems.default'),
            ];
        } catch (\Throwable $e) {
            $overallHealthy = false;
            $checks['storage'] = [
                'status' => 'unhealthy',
                'error' => $e->getMessage(),
            ];
        }

        // 4. Memory & Runtime Telemetry
        $memoryUsageMb = round(memory_get_usage(true) / 1024 / 1024, 2);
        $memoryPeakMb = round(memory_get_peak_usage(true) / 1024 / 1024, 2);

        $checks['runtime'] = [
            'php_version' => PHP_VERSION,
            'laravel_version' => app()->version(),
            'environment' => config('app.env'),
            'debug_mode' => config('app.debug'),
            'memory_usage_mb' => $memoryUsageMb,
            'memory_peak_mb' => $memoryPeakMb,
        ];

        $totalDurationMs = round((microtime(true) - $startTime) * 1000, 2);

        return response()->json([
            'status' => $overallHealthy ? 'healthy' : 'degraded',
            'timestamp' => now()->toIso8601String(),
            'response_time_ms' => $totalDurationMs,
            'checks' => $checks,
        ], $overallHealthy ? 200 : 503);
    }
}
