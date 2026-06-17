export interface VendorAddressPayload {
  city: string;
  street: string;
  latitude: number;
  longitude: number;
  default: boolean;
}

export interface GasOfferPayload {
  gasType: string;
  pricePerKg: number;
}

export interface VendorPayload {
  vendorName: string;
  vendorDescription: string;
  vendorAvailable: boolean;
  vendorAddress: VendorAddressPayload;
  gasOffer: GasOfferPayload[];
}

export interface VendorImagePayload {
  uri: string;
  name: string;
  type: string;
}

export interface CreateVendorProfileRequest {
  vendor: VendorPayload;
  vendorImages: VendorImagePayload[];
}

export interface CreateVendorProfileResponse {
  id: string;
  message?: string;
}
