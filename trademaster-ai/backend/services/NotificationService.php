<?php
declare(strict_types=1);

final class NotificationService
{
    public function __construct(
        private readonly string $telegramBotToken,
        private readonly string $fromEmail
    ) {
    }

    public function sendTelegram(string $chatId, string $message): bool
    {
        if ($this->telegramBotToken === '' || !preg_match('/^-?[0-9]+$/', $chatId)) {
            return false;
        }

        $url = sprintf('https://api.telegram.org/bot%s/sendMessage', rawurlencode($this->telegramBotToken));
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS => json_encode([
                'chat_id' => $chatId,
                'text' => $message,
            ]),
        ]);
        $res = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        return $res !== false && $code >= 200 && $code < 300;
    }

    public function sendEmail(string $toEmail, string $subject, string $body): bool
    {
        if (!filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
            return false;
        }
        $safeSubject = str_replace(["\r", "\n"], '', $subject);
        $headers = [
            'From: ' . $this->fromEmail,
            'Content-Type: text/plain; charset=UTF-8',
        ];
        return @mail($toEmail, $safeSubject, $body, implode("\r\n", $headers));
    }
}
