<?php

namespace App\Payment;

class StripeProvider implements PaymentProviderInterface
{
    private string $secretKey;
    private string $webhookSecret;
    private bool $sdkAvailable;

    public function __construct()
    {
        $this->secretKey = $_ENV['STRIPE_SECRET_KEY'] ?? '';
        $this->webhookSecret = $_ENV['STRIPE_WEBHOOK_SECRET'] ?? '';
        $this->sdkAvailable = class_exists(\Stripe\Stripe::class);

        if ($this->isConfigured() && $this->sdkAvailable) {
            \Stripe\Stripe::setApiKey($this->secretKey);
        }
    }

    public function getName(): string
    {
        return 'stripe';
    }

    public function isConfigured(): bool
    {
        return $this->sdkAvailable
            && !empty($this->secretKey)
            && $this->secretKey !== 'sk_test_xxx';
    }

    public function createCheckoutSession(array $data): array
    {
        if (!$this->isConfigured()) {
            throw new \RuntimeException('Stripe n\'est pas configuré');
        }

        $itemName = $data['itemName'] ?? 'Article Collector';
        $itemPrice = $data['price'] ?? 1000;
        $quantity = $data['quantity'] ?? 1;

        $session = \Stripe\Checkout\Session::create([
            'payment_method_types' => ['card'],
            'line_items' => [[
                'price_data' => [
                    'currency' => 'eur',
                    'product_data' => [
                        'name' => $itemName,
                        'description' => 'Achat sur Collector.shop',
                    ],
                    'unit_amount' => $itemPrice,
                ],
                'quantity' => $quantity,
            ]],
            'mode' => 'payment',
            'success_url' => $data['successUrl'] ?? 'http://localhost:3000/payment/success',
            'cancel_url' => $data['cancelUrl'] ?? 'http://localhost:3000/payment/cancel',
        ]);

        return [
            'success' => true,
            'sessionId' => $session->id,
            'url' => $session->url,
            'provider' => 'stripe',
        ];
    }

    public function handleWebhook(string $payload, string $signature): array
    {
        try {
            $event = \Stripe\Webhook::constructEvent($payload, $signature, $this->webhookSecret);

            switch ($event->type) {
                case 'checkout.session.completed':
                    return ['status' => 'success', 'event' => 'payment_completed'];
                case 'payment_intent.succeeded':
                    return ['status' => 'success', 'event' => 'payment_succeeded'];
                default:
                    return ['status' => 'ignored', 'event' => $event->type];
            }
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    public function getSession(string $sessionId): array
    {
        $session = \Stripe\Checkout\Session::retrieve($sessionId);
        return [
            'success' => true,
            'status' => $session->payment_status,
            'amount' => $session->amount_total,
            'provider' => 'stripe',
        ];
    }
}
