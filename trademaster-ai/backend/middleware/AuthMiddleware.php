<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - Security Middleware
 * Handles CORS allowlist, secure sessions, CSRF validation, and rate limiting.
 */
final class AuthMiddleware
{
    public static function applyCors(array $allowedOrigins): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Access-Control-Allow-Credentials: true');
            header('Vary: Origin');
        }
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
        header('Content-Type: application/json; charset=utf-8');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }

    public static function startSecureSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => $isHttps ? 'None' : 'Lax',
        ]);
        session_start();

        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
    }

    public static function getCsrfToken(): string
    {
        self::startSecureSession();
        return (string) $_SESSION['csrf_token'];
    }

    public static function verifyCsrf(): void
    {
        self::startSecureSession();
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            return;
        }
        $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $sessionToken = $_SESSION['csrf_token'] ?? '';
        if ($headerToken === '' || $sessionToken === '' || !hash_equals($sessionToken, $headerToken)) {
            http_response_code(403);
            echo json_encode(['error' => 'Invalid or missing CSRF token']);
            exit;
        }
    }

    public static function requireUserId(): int
    {
        self::startSecureSession();
        $uid = $_SESSION['user_id'] ?? null;
        if (!is_int($uid) && !ctype_digit((string) $uid)) {
            http_response_code(401);
            echo json_encode(['error' => 'Authentication required']);
            exit;
        }
        return (int) $uid;
    }

    public static function enforceRateLimit(PDO $pdo, string $bucket, int $maxHits = 90, int $windowSec = 60): void
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $key = hash('sha256', "{$bucket}:{$ip}");
        $now = time();

        $stmt = $pdo->prepare('SELECT hits, window_start FROM api_rate_limits WHERE rate_key = :key LIMIT 1');
        $stmt->execute([':key' => $key]);
        $row = $stmt->fetch();

        if (!$row || ($now - (int) $row['window_start']) >= $windowSec) {
            $upsert = $pdo->prepare(
                'INSERT INTO api_rate_limits (rate_key, hits, window_start) VALUES (:key, 1, :ws)
                 ON DUPLICATE KEY UPDATE hits = 1, window_start = :ws2'
            );
            $upsert->execute([':key' => $key, ':ws' => $now, ':ws2' => $now]);
            return;
        }

        $hits = (int) $row['hits'] + 1;
        if ($hits > $maxHits) {
            http_response_code(429);
            echo json_encode(['error' => 'Rate limit exceeded. Retry shortly.']);
            exit;
        }

        $upd = $pdo->prepare('UPDATE api_rate_limits SET hits = :hits WHERE rate_key = :key');
        $upd->execute([':hits' => $hits, ':key' => $key]);
    }
}
