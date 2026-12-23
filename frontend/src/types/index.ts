// ===========================
// Core TypeScript Types
// ===========================

export interface User {
  id: string;
  email: string;
  fullName: string;
  mobileNumber?: string;
  profilePicture?: string;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  roles: string[];
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mobileNumber: string;
  acceptTerms: boolean;
}

export interface GoogleAuthRequest {
  idToken: string;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp: string;
}

export type TransactionStatus =
  | 'REQUEST_CREATED'
  | 'MATCHING'
  | 'REQUEST_SENT'
  | 'ACCEPTED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_VERIFIED'
  | 'CHECKOUT_ACTIVE'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'PAYMENT_FAILED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'DISPUTED';

export interface Bank {
  id: string;
  name: string;
  code: string;
  logoUrl?: string;
  isActive: boolean;
}

export interface Card {
  id: string;
  userId: string;
  bankId: string;
  bankName: string;
  bankCode?: string;
  category: string;
  variant: string;
  maskedIdentifier: string;
  supportedPlatforms: string[];
  offerInfo?: string;
  simulatedLimit?: number;
  isAvailable: boolean;
  isVerified: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CardPayload {
  bankId: string;
  category: 'CREDIT' | 'DEBIT';
  variant: string;
  maskedIdentifier: string;
  supportedPlatforms: string[];
  offerInfo?: string;
  simulatedLimit?: number | null;
  isAvailable: boolean;
}

export interface CardSearchItem {
  id: string;
  bankId: string;
  bankName: string;
  bankCode: string;
  category: string;
  variant: string;
  supportedPlatforms: string[];
  offerInfo?: string;
  simulatedLimit?: number;
  isAvailable: boolean;
  isVerified: boolean;
  isDemo: boolean;
  cardholderCount: number;
}

export interface CardSearchParams {
  bank?: string;
  variant?: string;
  platform?: string;
  category?: string;
  available?: boolean;
  minLimit?: number;
  maxLimit?: number;
  page?: number;
  size?: number;
}

export interface CommissionBreakdown {
  originalPrice: number;
  bankDiscount: number;
  discountedPrice: number;
  cardholderCommission: number;
  platformCommission: number;
  totalPayable: number;
  customerNetSavings: number;
  customerSavingsPct: number;
  cardholderCommissionPct: number;
  platformCommissionPct: number;
}

export interface CreateDiscountRequestPayload {
  platform: string;
  productName: string;
  productUrl?: string;
  productImageUrl?: string;
  bankId: string;
  cardType?: string;
  cardVariant?: string;
  originalPrice: number;
  bankDiscount: number;
  notes?: string;
}

export interface DiscountRequest {
  id: string;
  customerId?: string;
  customerName: string;
  platform: string;
  productName: string;
  productUrl?: string;
  productImageUrl?: string;
  bankId?: string;
  bankName?: string;
  bankCode?: string;
  cardType?: string;
  cardVariant?: string;
  originalPrice: number;
  bankDiscount: number;
  discountedPrice: number;
  cardholderCommission: number;
  platformCommission: number;
  totalPayable: number;
  customerNetSavings: number;
  status: TransactionStatus;
  notes?: string;
  matchedCardholders?: number;
  recipientResponse?: string;
  matchedCardVariant?: string;
  allocatedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  viewerIsCustomer?: boolean;
  viewerIsAllocatedCardholder?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  referenceId?: string;
  referenceType?: string;
  createdAt: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
