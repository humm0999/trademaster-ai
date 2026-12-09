<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - Configuration Loader
 * Loads environment variables securely from backend/.env without exposing secrets.
 */

date_default_timezone_set('Asia/Kolkata');

$envPath = dirname(__DIR__) . '/.env';
if (is_file($envPath) && is_readable($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines !== false) {
        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                continue;
            }
            $parts = explode('=', $trimmed, 2);
            if (count($parts) === 2) {
                $key = trim($parts[0]);
                $val = trim($parts[1], " \t\n\r\0\x0B\"'");
                if ($key !== '' && getenv($key) === false) {
                    putenv("{$key}={$val}");
                    $_ENV[$key] = $val;
                }
            }
        }
    }
}

function envValue(string $key, string $default = ''): string
{
    $val = getenv($key);
    return $val === false ? $default : (string) $val;
}

return [
    'app' => [
        'env' => envValue('APP_ENV', 'production'),
        'debug' => envValue('APP_DEBUG', 'false') === 'true',
        'timezone' => envValue('APP_TIMEZONE', 'Asia/Kolkata'),
        'url' => envValue('APP_URL', 'http://localhost:8080'),
    ],
    'cors' => [
        'allowed_origins' => array_values(array_filter(array_map(
            'trim',
            explode(',', envValue('CORS_ALLOWED_ORIGINS', 'http://localhost:3000,http://localhost:5173'))
        ))),
    ],
    'db' => [
        'host' => envValue('DB_HOST', '127.0.0.1'),
        'port' => (int) envValue('DB_PORT', '3306'),
        'name' => envValue('DB_NAME', 'trademaster_ai'),
        'user' => envValue('DB_USER', 'root'),
        'pass' => envValue('DB_PASS', ''),
    ],
    'security' => [
        'token_encryption_key' => envValue('TOKEN_ENCRYPTION_KEY', ''),
        'allow_live_orders' => envValue('ALLOW_LIVE_ORDERS', 'false') === 'true',
    ],
    'market' => [
        'provider' => envValue('MARKET_DATA_PROVIDER', 'DEMO'),
    ],
    'upstox' => [
        'client_id' => envValue('UPSTOX_CLIENT_ID', ''),
        'client_secret' => envValue('UPSTOX_CLIENT_SECRET', ''),
        'redirect_uri' => envValue('UPSTOX_REDIRECT_URI', ''),
    ],
    'notifications' => [
        'telegram_bot_token' => envValue('TELEGRAM_BOT_TOKEN', ''),
        'smtp_from_email' => envValue('SMTP_FROM_EMAIL', 'alerts@trademaster-ai.local'),
    ],
];
