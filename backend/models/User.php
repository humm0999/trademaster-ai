<?php
declare(strict_types=1);

final class UserModel
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function create(string $email, string $fullName, string $plainPassword, string $lang = 'en'): int
    {
        $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
        $hash = password_hash($plainPassword, $algo);

        $stmt = $this->pdo->prepare(
            'INSERT INTO users (email, full_name, password_hash, preferred_lang) VALUES (:email, :name, :hash, :lang)'
        );
        $stmt->execute([
            ':email' => strtolower(trim($email)),
            ':name' => trim($fullName),
            ':hash' => $hash,
            ':lang' => in_array($lang, ['en', 'mr'], true) ? $lang : 'en',
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function authenticate(string $email, string $plainPassword): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, email, full_name, password_hash, preferred_lang, capital_inr, risk_per_trade_pct, daily_max_loss_inr, live_orders_unlocked
             FROM users WHERE email = :email LIMIT 1'
        );
        $stmt->execute([':email' => strtolower(trim($email))]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($plainPassword, $user['password_hash'])) {
            return null;
        }

        unset($user['password_hash']);
        return $user;
    }

    public function findById(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, email, full_name, preferred_lang, capital_inr, risk_per_trade_pct, daily_max_loss_inr, live_orders_unlocked
             FROM users WHERE id = :id LIMIT 1'
        );
        $stmt->execute([':id' => $userId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }
}
