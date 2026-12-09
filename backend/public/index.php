<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - PHP 8.2+ REST API Front Controller
 */

$config = require dirname(__DIR__) . '/config/config.php';

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/middleware/AuthMiddleware.php';
require_once dirname(__DIR__) . '/models/User.php';
require_once dirname(__DIR__) . '/models/Alert.php';
require_once dirname(__DIR__) . '/models/Trade.php';
require_once dirname(__DIR__) . '/services/UpstoxService.php';
require_once dirname(__DIR__) . '/services/MarketDataService.php';
require_once dirname(__DIR__) . '/services/SignalEngine.php';
require_once dirname(__DIR__) . '/services/NotificationService.php';
require_once dirname(__DIR__) . '/routes/api.php';

AuthMiddleware::applyCors($config['cors']['allowed_origins']);

try {
    $pdo = Database::connect($config['db']);
    dispatchApiRoute($config, $pdo);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'error' => $config['app']['debug'] ? $e->getMessage() : 'Internal server error',
    ]);
}
