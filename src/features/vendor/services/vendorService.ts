import { GasOffer, Vendor, VendorAddress } from '../types/vendor.types';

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
  return data.vendor || data.data || data;
};

// Business hours type
export interface BusinessHour {
  day: string;
  open: boolean;
  start: string;
  end: string;
}

export const vendorService = {
  // Get single vendor profile
  getVendor: async (): Promise<Vendor> => {
    return apiRequest<Vendor>('/api/vendor/get-single-vendor');
  },

  // Update vendor availability
  updateAvailability: async (vendorAvailable: boolean): Promise<Vendor> => {
    return apiRequest<Vendor>('/api/vendor/update-vendor-availability', {
      method: 'PUT',
      body: { vendorAvailable },
    });
  },

  // Edit vendor address
  editAddress: async (address: Partial<VendorAddress>): Promise<Vendor> => {
    return apiRequest<Vendor>('/api/vendor/edit-address', {
      method: 'PUT',
      body: address,
    });
  },

  // Update gas pricing
  updateGasPricing: async (gasOffer: GasOffer[]): Promise<Vendor> => {
    return apiRequest<Vendor>('/api/vendor/update-gas-pricing', {
      method: 'PUT',
      body: { gasOffer },
    });
  },

  // Get today's stats
  getTodayStats: async (): Promise<any> => {
    return apiRequest<any>('/api/vendor/today');
  },

  // Get business hours (schedule)
  getBusinessHours: async (): Promise<BusinessHour[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/vendor-schedule`, {
        headers: {
          'Content-Type': 'application/json',
          ...(getToken() && { 'Authorization': `Bearer ${getToken()}` }),
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch business hours: ${response.status}`);
      }
      
      const data = await response.json();
      // Handle different response formats
      return data.schedule || data.data || data;
    } catch (error) {
      console.error('Error fetching business hours:', error);
      return [];
    }
  },

  // Update business hours (schedule)
  updateBusinessHours: async (schedule: BusinessHour[]): Promise<any> => {
    return apiRequest<any>('/api/v1/vendor-schedule', {
      method: 'PUT',
      body: { schedule },
    });
  },
};
