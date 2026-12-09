<?php
declare(strict_types=1);

final class AlertModel
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function listByUser(int $userId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM alert_rules WHERE user_id = :uid ORDER BY created_at DESC'
        );
        $stmt->execute([':uid' => $userId]);
        return $stmt->fetchAll();
    }

    public function create(int $userId, array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO alert_rules
             (user_id, symbol, condition_type, threshold_value, frequency, cooldown_minutes, channel_browser, channel_sound, channel_telegram, channel_email)
             VALUES (:uid, :sym, :cond, :thresh, :freq, :cool, :cb, :cs, :ct, :ce)'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':sym' => strtoupper(trim((string) $data['symbol'])),
            ':cond' => trim((string) $data['condition_type']),
            ':thresh' => trim((string) $data['threshold_value']),
            ':freq' => in_array($data['frequency'] ?? 'ONCE', ['ONCE', 'EVERY_5M', 'EVERY_15M'], true)
                ? $data['frequency']
                : 'ONCE',
            ':cool' => max(1, (int) ($data['cooldown_minutes'] ?? 15)),
            ':cb' => !empty($data['channel_browser']) ? 1 : 0,
            ':cs' => !empty($data['channel_sound']) ? 1 : 0,
            ':ct' => !empty($data['channel_telegram']) ? 1 : 0,
            ':ce' => !empty($data['channel_email']) ? 1 : 0,
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function logHistory(int $userId, array $entry): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO alert_history
             (user_id, alert_rule_id, symbol, condition_type, message_en, message_mr, trigger_price, exit_execution_type)
             VALUES (:uid, :rid, :sym, :cond, :men, :mmr, :price, :exec)'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':rid' => $entry['alert_rule_id'] ?? null,
            ':sym' => $entry['symbol'],
            ':cond' => $entry['condition_type'],
            ':men' => $entry['message_en'],
            ':mmr' => $entry['message_mr'],
            ':price' => (float) $entry['trigger_price'],
            ':exec' => $entry['exit_execution_type'] ?? null,
        ]);
    }

    public function getHistory(int $userId, int $limit = 50): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM alert_history WHERE user_id = :uid ORDER BY triggered_at DESC LIMIT :lim'
        );
        $stmt->bindValue(':uid', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':lim', max(1, min(200, $limit)), PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
