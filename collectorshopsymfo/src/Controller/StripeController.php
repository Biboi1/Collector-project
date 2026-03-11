<?php

namespace App\Controller;

use Stripe\Stripe;
use Stripe\Checkout\Session;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/stripe')]
class StripeController extends AbstractController
{
    public function __construct()
    {
        // Clé secrète Stripe (mode test)
        Stripe::setApiKey($_ENV['STRIPE_SECRET_KEY'] ?? 'sk_test_VOTRE_CLE_ICI');
    }

    /**
     * Crée une session de paiement Stripe Checkout
     */
    #[Route('/create-checkout-session', name: 'stripe_checkout', methods: ['POST'])]
    public function createCheckoutSession(Request $request): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true);

            $itemName = $data['itemName'] ?? 'Article Collector';
            $itemPrice = $data['price'] ?? 1000; // Prix en centimes (10.00€)
            $quantity = $data['quantity'] ?? 1;

            // Créer la session Stripe Checkout
            $session = Session::create([
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'eur',
                        'product_data' => [
                            'name' => $itemName,
                            'description' => 'Achat sur Collector.shop',
                        ],
                        'unit_amount' => $itemPrice, // En centimes
                    ],
                    'quantity' => $quantity,
                ]],
                'mode' => 'payment',
                'success_url' => $data['successUrl'] ?? 'http://localhost:3000/payment/success',
                'cancel_url' => $data['cancelUrl'] ?? 'http://localhost:3000/payment/cancel',
                'metadata' => [
                    'platform_fee' => round($itemPrice * 0.05), // Commission 5%
                ],
            ]);

            return new JsonResponse([
                'success' => true,
                'sessionId' => $session->id,
                'url' => $session->url,
            ]);

        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Webhook pour recevoir les événements Stripe
     */
    #[Route('/webhook', name: 'stripe_webhook', methods: ['POST'])]
    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $sigHeader = $request->headers->get('Stripe-Signature');
        $endpointSecret = $_ENV['STRIPE_WEBHOOK_SECRET'] ?? '';

        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload, $sigHeader, $endpointSecret
            );

            // Gérer les événements
            switch ($event->type) {
                case 'checkout.session.completed':
                    $session = $event->data->object;
                    // Ici : marquer la commande comme payée
                    // Envoyer notification au vendeur
                    // etc.
                    break;

                case 'payment_intent.succeeded':
                    // Paiement réussi
                    break;

                case 'payment_intent.payment_failed':
                    // Paiement échoué
                    break;
            }

            return new JsonResponse(['status' => 'success']);

        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()], 400);
        }
    }

    /**
     * Récupérer les infos d'une session de paiement
     */
    #[Route('/session/{sessionId}', name: 'stripe_session', methods: ['GET'])]
    public function getSession(string $sessionId): JsonResponse
    {
        try {
            $session = Session::retrieve($sessionId);

            return new JsonResponse([
                'success' => true,
                'status' => $session->payment_status,
                'amount' => $session->amount_total,
                'currency' => $session->currency,
            ]);

        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
