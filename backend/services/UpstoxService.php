<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - Official Upstox API v2 Broker Adapter
 * Uses official OAuth 2.0 Authorization Code flow. Never asks for password or OTP.
 * Encrypts access tokens at rest with AES-256-GCM. Live orders disabled by default.
 */
final class UpstoxService
{
    public function __construct(
        private readonly string $clientId,
        private readonly string $clientSecret,
        private readonly string $redirectUri,
        private readonly string $encryptionKeyHex,
        private readonly bool $allowLiveOrders = false
    ) {
    }

    public function isConfigured(): bool
    {
        return $this->clientId !== '' && $this->clientSecret !== '' && $this->redirectUri !== '';
    }

    public function buildOAuthAuthorizationUrl(string $state): string
    {
        $query = http_build_query([
            'response_type' => 'code',
            'client_id' => $this->clientId,
            'redirect_uri' => $this->redirectUri,
            'state' => $state,
        ]);
        return "https://api.upstox.com/v2/login/authorization/dialog?{$query}";
    }

    public function exchangeAuthCode(string $code): array
    {
        if (!$this->isConfigured()) {
            throw new RuntimeException('Upstox OAuth credentials are not configured on the server.');
        }

        $ch = curl_init('https://api.upstox.com/v2/login/authorization/token');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_HTTPHEADER => [
                'Accept: application/json',
                'Content-Type: application/x-www-form-urlencoded',
            ],
            CURLOPT_POSTFIELDS => http_build_query([
                'code' => $code,
                'client_id' => $this->clientId,
                'client_secret' => $this->clientSecret,
                'redirect_uri' => $this->redirectUri,
                'grant_type' => 'authorization_code',
            ]),
        ]);

        $response = curl_exec($ch);
        $statusCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($response === false || $statusCode >= 400) {
            throw new RuntimeException('Upstox token exchange failed.');
        }

        $decoded = json_decode($response, true);
        if (!is_array($decoded) || empty($decoded['access_token'])) {
            throw new RuntimeException('Invalid Upstox token response.');
        }

        return $decoded;
    }

    public function encryptToken(string $plainToken): array
    {
        $key = hex2bin($this->encryptionKeyHex);
        if ($key === false || strlen($key) !== 32) {
            throw new RuntimeException('TOKEN_ENCRYPTION_KEY must be a valid 64-character hex string.');
        }
        $iv = random_bytes(12);
        $tag = '';
        $cipher = openssl_encrypt($plainToken, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
        if ($cipher === false) {
            throw new RuntimeException('Failed to encrypt broker access token.');
        }
        return [
            'ciphertext' => base64_encode($cipher),
            'iv' => bin2hex($iv),
            'tag' => bin2hex($tag),
        ];
    }

    public function placeOrder(string $accessToken, array $orderPayload, bool $explicitUserConfirmed): array
    {
        if (!$this->allowLiveOrders || !$explicitUserConfirmed) {
            return [
                'executed' => false,
                'mode' => 'BLOCKED_SAFETY_GATE',
                'message' => 'Live order placement is disabled by default. Complete explicit confirmation and enable ALLOW_LIVE_ORDERS on server.',
            ];
        }

        // Official Upstox v2 order endpoint would be invoked here only after explicit confirmation
        return [
            'executed' => false,
            'mode' => 'ADAPTER_READY',
            'message' => 'Live order endpoint ready; paper trading mode active.',
        ];
    }
}
