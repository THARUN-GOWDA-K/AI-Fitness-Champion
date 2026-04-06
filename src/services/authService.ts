/**
 * Authentication Service
 */

import { AuthTokens, LoginCredentials, RegisterCredentials, User } from '../types';
import { apiGet, apiSend } from './apiClient';

const normalizeUser = (user: any): User => ({
  ...user,
  onboardingComplete: Boolean(user.onboardingComplete),
  targetWeight: user.targetWeight === null || user.targetWeight === undefined ? undefined : Number(user.targetWeight),
});

/**
 * Login user and return authentication tokens
 */
export async function login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
  const response = await apiSend<{ user: User; tokens: AuthTokens }>('/auth/login', 'POST', credentials);

  // Store tokens in localStorage
  localStorage.setItem('accessToken', response.tokens.accessToken);
  localStorage.setItem('refreshToken', response.tokens.refreshToken);

  return {
    ...response,
    user: normalizeUser(response.user),
  };
}

/**
 * Register new user
 */
export async function register(credentials: RegisterCredentials): Promise<{ user: User; tokens: AuthTokens }> {
  const response = await apiSend<{ user: User; tokens: AuthTokens }>('/auth/register', 'POST', credentials);

  // Store tokens in localStorage
  localStorage.setItem('accessToken', response.tokens.accessToken);
  localStorage.setItem('refreshToken', response.tokens.refreshToken);

  return {
    ...response,
    user: normalizeUser(response.user),
  };
}
/**
 * Get current user profile
 */
export async function getCurrentUser(): Promise<User> {
  const user = await apiGet<User>('/auth/me');
  return normalizeUser(user);
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(): Promise<AuthTokens> {
  const refreshToken = localStorage.getItem('refreshToken');

  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const accessToken = localStorage.getItem('accessToken');
  if (!accessToken?.startsWith('token-')) {
    throw new Error('Invalid access token');
  }

  const userId = accessToken.replace('token-', '');
  const tokens: AuthTokens = {
    accessToken: `token-${userId}`,
    refreshToken: `refresh-${userId}`,
    expiresIn: 3600,
  };

  // Update tokens
  localStorage.setItem('accessToken', tokens.accessToken);
  localStorage.setItem('refreshToken', tokens.refreshToken);

  return tokens;
}

/**
 * Logout user and clear tokens
 */
export async function logout(): Promise<void> {
  // Always clear local tokens
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

/**
 * Update user profile
 */
export async function updateUserProfile(updates: Partial<User>): Promise<User> {
  const token = localStorage.getItem('accessToken') || '';
  const userId = token.replace('token-', '');
  if (!userId) {
    throw new Error('Missing user session');
  }

  const updated = await apiSend<User>(`/users/${userId}`, 'PUT', updates);
  return normalizeUser(updated);
}

/**
 * Verify email address (Mock)
 */
export async function verifyEmail(token: string): Promise<void> {
  if (!token) {
    throw new Error('Invalid token');
  }
}

/**
 * Request password reset (Mock)
 */
export async function requestPasswordReset(email: string): Promise<void> {
  if (!email) {
    throw new Error('Email is required');
  }
}

/**
 * Reset password with token (Mock)
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  if (!token || !newPassword) {
    throw new Error('Invalid reset request');
  }
}
