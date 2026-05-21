import { Order } from '../types/order.types';

const API_BASE_URL = 'https://refil.onrender.com';

// Helper to get auth token
const getToken = (): string | null => {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem('userToken');
  }
  return null;
};

// Reusable API request function
const apiRequest = async <T>(
  endpoint: string,
  options?: { method?: string; body?: any }
): Promise<T> => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: options?.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();
  return data.data || data;
};

export const ordersService = {
  // Get orders by status from order-controller
  getOrdersByStatus: async (status: string): Promise<Order[]> => {
    return apiRequest<Order[]>(`/api/v1/order/orders?status=${status}`);
  },

  // Update order status using vendor-controller
  updateOrderStatus: async (orderId: string, orderStatus: string): Promise<Order> => {
    return apiRequest<Order>(`/api/vendor?orderId=${orderId}`, {
      method: 'PUT',
      body: { orderId, orderStatus },
    });
  },

  // Accept order (New → Accepted)
  acceptOrder: async (orderId: string): Promise<Order> => {
    return ordersService.updateOrderStatus(orderId, 'confirmed');
  },

  // Complete order (Delivering → Completed)
  completeOrder: async (orderId: string): Promise<Order> => {
    return ordersService.updateOrderStatus(orderId, 'delivered');
  },
};
