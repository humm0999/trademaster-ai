<?php
declare(strict_types=1);

final class AlertController
{
    public function __construct(
        private readonly AlertModel $alertModel,
        private readonly NotificationService $notifier
    ) {
    }

    public function index(int $userId): void
    {
        echo json_encode([
            'rules' => $this->alertModel->listByUser($userId),
            'history' => $this->alertModel->getHistory($userId, 50),
        ]);
    }

    public function store(int $userId): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input) || empty($input['symbol']) || empty($input['condition_type'])) {
            http_response_code(400);
            echo json_encode(['error' => 'symbol and condition_type are required']);
            return;
        }

        $id = $this->alertModel->create($userId, $input);
        http_response_code(201);
        echo json_encode(['id' => $id, 'status' => 'created']);
    }

    public function dispatch(int $userId): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input) || empty($input['symbol']) || empty($input['message_en'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid alert dispatch payload']);
            return;
        }

        $this->alertModel->logHistory($userId, $input);

        $tgSent = false;
        if (!empty($input['telegram_chat_id'])) {
            $tgSent = $this->notifier->sendTelegram(
                (string) $input['telegram_chat_id'],
                "TRADEMASTER AI [{$input['symbol']}] {$input['message_en']}"
            );
        }

        echo json_encode([
            'logged' => true,
            'telegramSent' => $tgSent,
        ]);
    }
}
