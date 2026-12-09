<?php
declare(strict_types=1);

final class TradeModel
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function listPaperTrades(int $userId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM paper_trades WHERE user_id = :uid ORDER BY opened_at DESC'
        );
        $stmt->execute([':uid' => $userId]);
        return $stmt->fetchAll();
    }

    public function createPaperTrade(int $userId, array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO paper_trades
             (user_id, symbol, side, quantity, entry_price, initial_stop_loss, active_stop_loss, target_1, target_2, trailing_mode, trailing_value, status)
             VALUES (:uid, :sym, :side, :qty, :entry, :isl, :asl, :t1, :t2, :tmode, :tval, "OPEN")'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':sym' => strtoupper(trim((string) $data['symbol'])),
            ':side' => $data['side'] === 'SELL' ? 'SELL' : 'BUY',
            ':qty' => max(1, (int) $data['quantity']),
            ':entry' => (float) $data['entry_price'],
            ':isl' => (float) $data['initial_stop_loss'],
            ':asl' => (float) $data['initial_stop_loss'],
            ':t1' => (float) $data['target_1'],
            ':t2' => (float) $data['target_2'],
            ':tmode' => in_array($data['trailing_mode'] ?? 'NONE', ['NONE', 'FIXED_POINTS', 'PERCENTAGE', 'ATR'], true)
                ? $data['trailing_mode']
                : 'NONE',
            ':tval' => (float) ($data['trailing_value'] ?? 0),
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function closePaperTrade(
        int $userId,
        int $tradeId,
        float $exitPrice,
        string $reason,
        string $executionType = 'ALERT_TRIGGERED_EXIT'
    ): bool {
        $stmt = $this->pdo->prepare(
            'SELECT side, quantity, entry_price FROM paper_trades WHERE id = :id AND user_id = :uid AND status = "OPEN" LIMIT 1'
        );
        $stmt->execute([':id' => $tradeId, ':uid' => $userId]);
        $row = $stmt->fetch();
        if (!$row) {
            return false;
        }

        $pnl = $row['side'] === 'BUY'
            ? ($exitPrice - (float) $row['entry_price']) * (int) $row['quantity']
            : ((float) $row['entry_price'] - $exitPrice) * (int) $row['quantity'];

        $upd = $this->pdo->prepare(
            'UPDATE paper_trades
             SET status = "CLOSED", exit_price = :exit, realized_pnl = :pnl, exit_reason = :reason, exit_execution_type = :exec, closed_at = NOW()
             WHERE id = :id AND user_id = :uid'
        );

        return $upd->execute([
            ':exit' => $exitPrice,
            ':pnl' => round($pnl, 2),
            ':reason' => $reason,
            ':exec' => $executionType === 'BROKER_EXECUTED_EXIT' ? 'BROKER_EXECUTED_EXIT' : 'ALERT_TRIGGERED_EXIT',
            ':id' => $tradeId,
            ':uid' => $userId,
        ]);
    }

    public function addJournalEntry(int $userId, array $entry): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO trade_journal
             (user_id, symbol, side, setup_name, entry_price, exit_price, stop_loss, quantity, pnl_inr, r_multiple, rule_followed, notes, trade_date)
             VALUES (:uid, :sym, :side, :setup, :entry, :exit, :sl, :qty, :pnl, :rmult, :rf, :notes, :tdate)'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':sym' => strtoupper(trim((string) $entry['symbol'])),
            ':side' => $entry['side'] === 'SELL' ? 'SELL' : 'BUY',
            ':setup' => trim((string) $entry['setup_name']),
            ':entry' => (float) $entry['entry_price'],
            ':exit' => (float) $entry['exit_price'],
            ':sl' => (float) $entry['stop_loss'],
            ':qty' => max(1, (int) $entry['quantity']),
            ':pnl' => (float) $entry['pnl_inr'],
            ':rmult' => (float) $entry['r_multiple'],
            ':rf' => !empty($entry['rule_followed']) ? 1 : 0,
            ':notes' => (string) ($entry['notes'] ?? ''),
            ':tdate' => (string) ($entry['trade_date'] ?? date('Y-m-d')),
        ]);

        return (int) $this->pdo->lastInsertId();
    }
}
