<?php

namespace App\Payment;

class PaymentProviderFactory
{
    /** @var PaymentProviderInterface[] */
    private array $providers = [];

    public function __construct()
    {
        $this->registerProvider(new StripeProvider());
        $this->registerProvider(new AdyenProvider());
    }

    public function registerProvider(PaymentProviderInterface $provider): void
    {
        $this->providers[$provider->getName()] = $provider;
    }

    public function getProvider(string $name): ?PaymentProviderInterface
    {
        return $this->providers[$name] ?? null;
    }

    /**
     * @return PaymentProviderInterface[]
     */
    public function getAllProviders(): array
    {
        return $this->providers;
    }

    /**
     * @return PaymentProviderInterface[]
     */
    public function getConfiguredProviders(): array
    {
        return array_filter($this->providers, fn($p) => $p->isConfigured());
    }
}
