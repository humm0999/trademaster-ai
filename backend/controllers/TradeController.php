<?php
declare(strict_types=1);

final class TradeController
{
    public function __construct(private readonly TradeModel $tradeModel)
    {
    }

    public function index(int $userId): void
    {
        echo json_encode([
            'trades' => $this->tradeModel->listPaperTrades($userId),
            'executionMode' => 'PAPER_ONLY_LIVE_DISABLED',
        ]);
    }

    public function createPaperTrade(int $userId): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input) || empty($input['symbol']) || empty($input['entry_price']) || empty($input['initial_stop_loss'])) {
            http_response_code(400);
            echo json_encode(['error' => 'symbol, entry_price, and initial_stop_loss are required']);
            return;
        }

        $id = $this->tradeModel->createPaperTrade($userId, $input);
        http_response_code(201);
        echo json_encode(['id' => $id, 'status' => 'OPEN', 'mode' => 'PAPER']);
    }

    public function closePaperTrade(int $userId): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input) || empty($input['trade_id']) || empty($input['exit_price'])) {
            http_response_code(400);
            echo json_encode(['error' => 'trade_id and exit_price are required']);
            return;
        }

        $ok = $this->tradeModel->closePaperTrade(
            $userId,
            (int) $input['trade_id'],
            (float) $input['exit_price'],
            (string) ($input['reason'] ?? 'Manual Paper Exit'),
            (string) ($input['exit_execution_type'] ?? 'ALERT_TRIGGERED_EXIT')
        );

        if (!$ok) {
            http_response_code(404);
            echo json_encode(['error' => 'Open paper trade not found']);
            return;
        }

        echo json_encode(['status' => 'CLOSED']);
    }
}
