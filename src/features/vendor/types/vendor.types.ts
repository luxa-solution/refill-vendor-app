export interface VendorAddress {
  city: string;
  street: string;
  latitude: number;
  longitude: number;
  default?: boolean;
}

export interface GasOffer {
  gasType: 'LPG' | 'METHANE';
  pricePerKg: number;
}

export interface Vendor {
  id: string;
  vendorName: string;
  vendorDescription?: string;
  vendorAvailable: boolean;
  vendorAddress: VendorAddress;
  gasOffer: GasOffer[];
  vendorImages?: string[];
  rating?: number;
  totalOrders?: number;
  createdAt?: string;
}

export interface OrderLimit {
  min: number;
  max: number;
}

export interface VendorStats {
  todayOrders: number;
  todayEarnings: number;
  totalOrders: number;
  totalEarnings: number;
  rating: number;
}
