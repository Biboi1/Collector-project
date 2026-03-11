<?php

namespace App\Controller;

use App\Payment\PaymentProviderFactory;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/payment')]
class PaymentController extends AbstractController
{
    private PaymentProviderFactory $factory;

    public function __construct()
    {
        $this->factory = new PaymentProviderFactory();
    }

    #[Route('/providers', methods: ['GET'])]
    public function getProviders(): JsonResponse
    {
        $providers = [];
        foreach ($this->factory->getAllProviders() as $provider) {
            $providers[] = [
                'name' => $provider->getName(),
                'displayName' => ucfirst($provider->getName()),
                'configured' => $provider->isConfigured(),
            ];
        }

        return $this->json(['success' => true, 'providers' => $providers]);
    }

    #[Route('/checkout/{provider}', methods: ['POST'])]
    public function createCheckout(string $provider, Request $request): JsonResponse
    {
        $paymentProvider = $this->factory->getProvider($provider);

        if (!$paymentProvider) {
            return $this->json(['success' => false, 'error' => 'Provider non trouvé'], 404);
        }

        if (!$paymentProvider->isConfigured()) {
            return $this->json(['success' => false, 'error' => 'Provider non configuré'], 400);
        }

        try {
            $data = json_decode($request->getContent(), true) ?? [];
            $result = $paymentProvider->createCheckoutSession($data);
            return $this->json($result);
        } catch (\Exception $e) {
            return $this->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    #[Route('/webhook/{provider}', methods: ['POST'])]
    public function handleWebhook(string $provider, Request $request): JsonResponse
    {
        $paymentProvider = $this->factory->getProvider($provider);

        if (!$paymentProvider) {
            return $this->json(['error' => 'Provider non trouvé'], 404);
        }

        $payload = $request->getContent();
        $signature = $request->headers->get('Stripe-Signature', '');

        $result = $paymentProvider->handleWebhook($payload, $signature);
        return $this->json($result);
    }

    #[Route('/session/{provider}/{sessionId}', methods: ['GET'])]
    public function getSession(string $provider, string $sessionId): JsonResponse
    {
        $paymentProvider = $this->factory->getProvider($provider);

        if (!$paymentProvider) {
            return $this->json(['error' => 'Provider non trouvé'], 404);
        }

        try {
            $result = $paymentProvider->getSession($sessionId);
            return $this->json($result);
        } catch (\Exception $e) {
            return $this->json(['error' => $e->getMessage()], 500);
        }
    }
}
