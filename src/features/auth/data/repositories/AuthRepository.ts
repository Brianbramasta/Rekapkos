import { AuthRepository, LoginCredentials, RegisterPayload } from '../../domain/entities/User';
import {
  LoginService,
  LogoutService,
  RegisterService,
  RequestPasswordResetService,
  VerifyOtpService,
} from '../services/AuthService';
import { MapToAuthSession, MapToLoginRequest, MapToRegisterRequest } from '../models/AuthMapper';
import { env } from '@/config/env';

export const AuthRepositoryImpl: AuthRepository = {
  Login: async (credentials: LoginCredentials) => {
    if (env.mockup) {
      if (credentials.email === 'admin@rekapkos.id' && credentials.password === 'admin123') {
        return {
          user: { id: 'demo-admin', name: 'Super Admin', email: credentials.email, is_admin: true },
          accessToken: 'rekapkos-demo-admin-token',
          refreshToken: 'rekapkos-demo-admin-refresh-token',
        };
      }
      if (credentials.email === 'pemilik@rekapkos.id' && credentials.password === 'rekapkos123') {
        return {
          user: { id: 'demo-owner', name: 'Pemilik Kos', email: credentials.email, is_admin: false },
          accessToken: 'rekapkos-demo-access-token',
          refreshToken: 'rekapkos-demo-refresh-token',
        };
      }
      throw new Error('Email atau kata sandi tidak sesuai.');
    }
    try {
      const dto = await LoginService(MapToLoginRequest(credentials));
      return MapToAuthSession(dto);
    } catch {
      throw new Error('Email atau kata sandi tidak sesuai.');
    }
  },

  Register: async (payload: RegisterPayload) => {
    const dto = await RegisterService(MapToRegisterRequest(payload));
    return MapToAuthSession(dto);
  },

  VerifyOtp: async (code: string) => {
    await VerifyOtpService(code);
  },

  RequestPasswordReset: async (email: string) => {
    await RequestPasswordResetService(email);
  },

  Logout: async () => {
    if (!env.mockup) await LogoutService();
  },
};
