<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - REST API Router
 */
function dispatchApiRoute(array $config, PDO $pdo): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $path = preg_replace('#^.*/api#', '', $uriPath) ?: '/';
    $path = '/' . trim($path, '/');

    $upstox = new UpstoxService(
        $config['upstox']['client_id'],
        $config['upstox']['client_secret'],
        $config['upstox']['redirect_uri'],
        $config['security']['token_encryption_key'],
        $config['security']['allow_live_orders']
    );
    $marketService = new MarketDataService($config['market']['provider'], $upstox);
    $notifier = new NotificationService(
        $config['notifications']['telegram_bot_token'],
        $config['notifications']['smtp_from_email']
    );

    $marketCtrl = new MarketController($marketService, $upstox);
    $userModel = new UserModel($pdo);
    $alertCtrl = new AlertController(new AlertModel($pdo), $notifier);
    $tradeCtrl = new TradeController(new TradeModel($pdo));

    AuthMiddleware::enforceRateLimit($pdo, $path, 90, 60);

    // Public endpoints
    if ($method === 'GET' && ($path === '/health' || $path === '/')) {
        $marketCtrl->health();
        return;
    }
    if ($method === 'GET' && $path === '/csrf') {
        echo json_encode(['csrfToken' => AuthMiddleware::getCsrfToken()]);
        return;
    }
    if ($method === 'GET' && $path === '/market/overview') {
        $marketCtrl->overview();
        return;
    }
    if ($method === 'GET' && $path === '/market/intraday') {
        $marketCtrl->intraday();
        return;
    }

    // Auth endpoints
    if ($method === 'POST' && $path === '/auth/register') {
        AuthMiddleware::verifyCsrf();
        $body = json_decode((string) file_get_contents('php://input'), true) ?: [];
        if (empty($body['email']) || empty($body['password']) || empty($body['full_name'])) {
            http_response_code(400);
            echo json_encode(['error' => 'email, full_name, and password are required']);
            return;
        }
        $uid = $userModel->create((string) $body['email'], (string) $body['full_name'], (string) $body['password'], (string) ($body['lang'] ?? 'en'));
        $_SESSION['user_id'] = $uid;
        http_response_code(201);
        echo json_encode(['user' => $userModel->findById($uid)]);
        return;
    }

    if ($method === 'POST' && $path === '/auth/login') {
        AuthMiddleware::verifyCsrf();
        $body = json_decode((string) file_get_contents('php://input'), true) ?: [];
        $user = $userModel->authenticate((string) ($body['email'] ?? ''), (string) ($body['password'] ?? ''));
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
            return;
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        echo json_encode(['user' => $user]);
        return;
    }

    // Protected endpoints
    $userId = AuthMiddleware::requireUserId();
    if ($method !== 'GET') {
        AuthMiddleware::verifyCsrf();
    }

    if ($method === 'GET' && $path === '/alerts') {
        $alertCtrl->index($userId);
        return;
    }
    if ($method === 'POST' && $path === '/alerts') {
        $alertCtrl->store($userId);
        return;
    }
    if ($method === 'POST' && $path === '/alerts/dispatch') {
        $alertCtrl->dispatch($userId);
        return;
    }
    if ($method === 'GET' && $path === '/trades/paper') {
        $tradeCtrl->index($userId);
        return;
    }
    if ($method === 'POST' && $path === '/trades/paper') {
        $tradeCtrl->createPaperTrade($userId);
        return;
    }
    if ($method === 'POST' && $path === '/trades/paper/close') {
        $tradeCtrl->closePaperTrade($userId);
        return;
    }
    if ($method === 'GET' && $path === '/brokers/upstox/authorize') {
        if (!$upstox->isConfigured()) {
            http_response_code(400);
            echo json_encode(['error' => 'Upstox OAuth credentials not configured on server.']);
            return;
        }
        $state = bin2hex(random_bytes(16));
        $_SESSION['upstox_oauth_state'] = $state;
        echo json_encode(['authorizationUrl' => $upstox->buildOAuthAuthorizationUrl($state)]);
        return;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Route not found']);
}
