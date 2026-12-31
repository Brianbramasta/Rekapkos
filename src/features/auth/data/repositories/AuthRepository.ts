import { AuthRepository, LoginCredentials, RegisterPayload } from '../../domain/entities/User';
import {
  LoginService,
  LogoutService,
  RegisterService,
  RequestPasswordResetService,
  VerifyOtpService,
} from '../services/AuthService';
import { MapToAuthSession, MapToLoginRequest, MapToRegisterRequest } from '../models/AuthMapper';

export const AuthRepositoryImpl: AuthRepository = {
  Login: async (credentials: LoginCredentials) => {
    try {
      const dto = await LoginService(MapToLoginRequest(credentials));
      return MapToAuthSession(dto);
    } catch {
      if (import.meta.env.DEV && credentials.email === 'admin@rekapkos.id' && credentials.password === 'admin123') {
        return {
          user: {
            id: 'demo-admin',
            name: 'Super Admin',
            email: credentials.email,
            is_admin: true,
          },
          accessToken: 'rekapkos-demo-admin-token',
          refreshToken: 'rekapkos-demo-admin-refresh-token',
        };
      }
      if (import.meta.env.DEV && credentials.email === 'pemilik@rekapkos.id' && credentials.password === 'rekapkos123') {
        return {
          user: {
            id: 'demo-owner',
            name: 'Pemilik Kos',
            email: credentials.email,
          },
          accessToken: 'rekapkos-demo-access-token',
          refreshToken: 'rekapkos-demo-refresh-token',
        };
      }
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
    await LogoutService();
  },
};
