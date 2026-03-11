<?php

namespace App\Payment;

class AdyenProvider implements PaymentProviderInterface
{
    private string $apiKey;
    private string $merchantAccount;

    public function __construct()
    {
        $this->apiKey = $_ENV['ADYEN_API_KEY'] ?? '';
        $this->merchantAccount = $_ENV['ADYEN_MERCHANT_ACCOUNT'] ?? '';
    }

    public function getName(): string
    {
        return 'adyen';
    }

    public function isConfigured(): bool
    {
        return !empty($this->apiKey)
            && $this->apiKey !== 'xxx'
            && !empty($this->merchantAccount);
    }

    public function createCheckoutSession(array $data): array
    {
        if (!$this->isConfigured()) {
            throw new \RuntimeException('Adyen n\'est pas configuré');
        }

        // Use Adyen Pay by Link API for redirect-based checkout
        $payload = [
            'merchantAccount' => $this->merchantAccount,
            'amount' => [
                'value' => $data['price'] ?? 1000,
                'currency' => 'EUR',
            ],
            'reference' => 'ORDER-' . uniqid(),
            'shopperReference' => 'SHOPPER-' . uniqid(),
            'description' => $data['itemName'] ?? 'Article Collector',
            'countryCode' => 'FR',
            'shopperLocale' => 'fr-FR',
            'reusable' => false,
        ];

        $ch = curl_init('https://checkout-test.adyen.com/v71/paymentLinks');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'X-API-Key: ' . $this->apiKey,
            ],
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 201 && $httpCode !== 200) {
            $error = json_decode($response, true);
            return ['success' => false, 'error' => 'Erreur Adyen: ' . ($error['message'] ?? $response)];
        }

        $link = json_decode($response, true);

        return [
            'success' => true,
            'sessionId' => $link['id'] ?? '',
            'url' => $link['url'] ?? '',
            'provider' => 'adyen',
        ];
    }

    public function handleWebhook(string $payload, string $signature): array
    {
        return ['status' => 'received'];
    }

    public function getSession(string $sessionId): array
    {
        return ['success' => true, 'sessionId' => $sessionId, 'provider' => 'adyen'];
    }
}
