export interface RequestPasswordResetRequest {
  phone: string;
}

export interface RequestPasswordResetResponse {
  message: string;
  challengeToken?: string;
}

export interface VerifyPasswordResetOtpRequest {
  phone: string;
  otp: string;
  challengeToken?: string;
}

export interface VerifyPasswordResetOtpResponse {
  message: string;
  resetToken?: string;
}

export interface ResetPasswordRequest {
  phone: string;
  newPassword: string;
  otp?: string;
  resetToken?: string;
}

export interface ResetPasswordResponse {
  message: string;
}
