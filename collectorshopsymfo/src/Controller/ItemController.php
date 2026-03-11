<?php

namespace App\Controller;

use App\Entity\Item;
use App\Repository\ItemRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/items')]
class ItemController extends AbstractController
{
    public function __construct(
        private ItemRepository $itemRepository,
        private EntityManagerInterface $entityManager,
        private ValidatorInterface $validator
    ) {}

    #[Route('', name: 'api_items_list', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $items = $this->itemRepository->findAll();

        return $this->json([
            'data' => array_map(fn(Item $item) => $item->toArray(), $items),
            'total' => count($items)
        ]);
    }

    #[Route('/{id}', name: 'api_items_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function show(int $id): JsonResponse
    {
        $item = $this->itemRepository->find($id);

        if (!$item) {
            return $this->json(['error' => 'Item not found'], Response::HTTP_NOT_FOUND);
        }

        return $this->json(['data' => $item->toArray()]);
    }

    #[Route('', name: 'api_items_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!$data) {
            return $this->json(['error' => 'Invalid JSON'], Response::HTTP_BAD_REQUEST);
        }

        $item = new Item();
        $item->setName($data['name'] ?? '');
        $item->setDescription($data['description'] ?? null);
        $item->setPrice($data['price'] ?? '0');

        $errors = $this->validator->validate($item);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['errors' => $errorMessages], Response::HTTP_BAD_REQUEST);
        }

        $this->itemRepository->save($item, true);

        return $this->json(
            ['data' => $item->toArray(), 'message' => 'Item created successfully'],
            Response::HTTP_CREATED
        );
    }

    #[Route('/{id}', name: 'api_items_update', methods: ['PUT'], requirements: ['id' => '\d+'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $item = $this->itemRepository->find($id);

        if (!$item) {
            return $this->json(['error' => 'Item not found'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);

        if (!$data) {
            return $this->json(['error' => 'Invalid JSON'], Response::HTTP_BAD_REQUEST);
        }

        if (isset($data['name'])) {
            $item->setName($data['name']);
        }
        if (array_key_exists('description', $data)) {
            $item->setDescription($data['description']);
        }
        if (isset($data['price'])) {
            $item->setPrice($data['price']);
        }

        $errors = $this->validator->validate($item);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['errors' => $errorMessages], Response::HTTP_BAD_REQUEST);
        }

        $this->entityManager->flush();

        return $this->json(['data' => $item->toArray(), 'message' => 'Item updated successfully']);
    }

    #[Route('/{id}', name: 'api_items_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function delete(int $id): JsonResponse
    {
        $item = $this->itemRepository->find($id);

        if (!$item) {
            return $this->json(['error' => 'Item not found'], Response::HTTP_NOT_FOUND);
        }

        $this->itemRepository->remove($item, true);

        return $this->json(['message' => 'Item deleted successfully']);
    }

    #[Route('/health', name: 'api_health', methods: ['GET'])]
    public function health(): JsonResponse
    {
        return $this->json(['status' => 'ok', 'service' => 'collector-api']);
    }
}
