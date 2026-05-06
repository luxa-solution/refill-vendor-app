import { GasOffer, Vendor, VendorAddress, VendorStats } from '../types/vendor.types';

const API_BASE_URL = 'https://refil.onrender.com';

// Helper to get auth token (replace with your actual auth method)
const getToken = (): string | null => {
  // TODO: Replace with actual token from AsyncStorage
  return null;
};

export const vendorService = {
  // Get single vendor profile
  getVendor: async (): Promise<Vendor> => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/vendor/get-single-vendor`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });
    
    if (!response.ok) throw new Error('Failed to fetch vendor');
    const data = await response.json();
    return data.vendor || data.data || data;
  },

  // Update vendor availability
  updateAvailability: async (vendorAvailable: boolean): Promise<Vendor> => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/vendor/update-vendor-availability`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: JSON.stringify({ vendorAvailable }),
    });
    
    if (!response.ok) throw new Error('Failed to update availability');
    const data = await response.json();
    return data.vendor || data.data || data;
  },

  // Edit vendor address
  editAddress: async (address: Partial<VendorAddress>): Promise<Vendor> => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/vendor/edit-address`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: JSON.stringify(address),
    });
    
    if (!response.ok) throw new Error('Failed to update address');
    const data = await response.json();
    return data.vendor || data.data || data;
  },

  // Update gas pricing
  updateGasPricing: async (gasOffer: GasOffer[]): Promise<Vendor> => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/vendor/update-gas-pricing`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: JSON.stringify({ gasOffer }),
    });
    
    if (!response.ok) throw new Error('Failed to update gas pricing');
    const data = await response.json();
    return data.vendor || data.data || data;
  },

  // Get today's stats
  getTodayStats: async (): Promise<VendorStats> => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/api/vendor/today`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });
    
    if (!response.ok) throw new Error('Failed to fetch stats');
    const data = await response.json();
    return data.stats || data.data || data;
  },
};
