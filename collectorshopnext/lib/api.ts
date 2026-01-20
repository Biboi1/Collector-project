const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export interface Item {
  id: number;
  name: string;
  description: string | null;
  price: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  total?: number;
}

export interface CreateItemDto {
  name: string;
  description?: string;
  price: number;
}

export interface UpdateItemDto {
  name?: string;
  description?: string;
  price?: number;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_URL}/api/items`;
  }

  async getItems(): Promise<Item[]> {
    const response = await fetch(this.baseUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch items');
    }
    const data: ApiResponse<Item[]> = await response.json();
    return data.data;
  }

  async getItem(id: number): Promise<Item> {
    const response = await fetch(`${this.baseUrl}/${id}`);
    if (!response.ok) {
      throw new Error('Item not found');
    }
    const data: ApiResponse<Item> = await response.json();
    return data.data;
  }

  async createItem(item: CreateItemDto): Promise<Item> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors ? Object.values(error.errors).join(', ') : 'Failed to create item');
    }
    const data: ApiResponse<Item> = await response.json();
    return data.data;
  }

  async updateItem(id: number, item: UpdateItemDto): Promise<Item> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors ? Object.values(error.errors).join(', ') : 'Failed to update item');
    }
    const data: ApiResponse<Item> = await response.json();
    return data.data;
  }

  async deleteItem(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete item');
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const apiClient = new ApiClient();
