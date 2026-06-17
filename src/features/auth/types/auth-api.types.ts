export interface SignupRequest {
  firstName: string;
  lastName: string;
  phone: string;
  password: string;
}

export interface SignupResponse {
  message: string;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

export interface VerifyOtpResponse {
  verified: boolean;
  message?: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface AuthUserDto {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: "vendor" | "admin";
}

export interface LoginResponse {
  token: string;
  user: AuthUserDto;
}
