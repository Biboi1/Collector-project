<?php

namespace App\Payment;

interface PaymentProviderInterface
{
    public function getName(): string;
    public function isConfigured(): bool;
    public function createCheckoutSession(array $data): array;
    public function handleWebhook(string $payload, string $signature): array;
    public function getSession(string $sessionId): array;
}
