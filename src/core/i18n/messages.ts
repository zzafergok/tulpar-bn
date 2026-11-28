import { ERROR_CODES } from '@core/errors/error-codes.js';

export type SupportedLocale = 'en' | 'tr';

const MESSAGES: Record<SupportedLocale, Record<string, string>> = {
  en: {
    [ERROR_CODES.BAD_REQUEST]: 'Invalid request parameters.',
    [ERROR_CODES.VALIDATION_ERROR]: 'Validation failed.',
    [ERROR_CODES.UNAUTHORIZED]: 'Authentication is required.',
    [ERROR_CODES.INVALID_CREDENTIALS]: 'Invalid email or password.',
    [ERROR_CODES.TOKEN_EXPIRED]: 'Session token has expired.',
    [ERROR_CODES.TOKEN_INVALID]: 'Invalid authentication token.',
    [ERROR_CODES.TOKEN_REUSE_DETECTED]: 'Token reuse detected; session family revoked.',
    [ERROR_CODES.FORBIDDEN]: 'You do not have permission to perform this action.',
    [ERROR_CODES.USER_NOT_FOUND]: 'User not found.',
    [ERROR_CODES.EMAIL_TAKEN]: 'Email address is already in use.',
    [ERROR_CODES.TOO_MANY_REQUESTS]: 'Rate limit exceeded. Please try again later.',
    [ERROR_CODES.INTERNAL_ERROR]: 'Unexpected internal server error.',
  },
  tr: {
    [ERROR_CODES.BAD_REQUEST]: 'Geçersiz istek parametreleri.',
    [ERROR_CODES.VALIDATION_ERROR]: 'Doğrulama hatası.',
    [ERROR_CODES.UNAUTHORIZED]: 'Kimlik doğrulaması gereklidir.',
    [ERROR_CODES.INVALID_CREDENTIALS]: 'E-posta veya şifre hatalı.',
    [ERROR_CODES.TOKEN_EXPIRED]: 'Oturum süresi doldu.',
    [ERROR_CODES.TOKEN_INVALID]: 'Geçersiz oturum anahtarı.',
    [ERROR_CODES.TOKEN_REUSE_DETECTED]: 'Token tekrar kullanımı tespit edildi; oturum iptal edildi.',
    [ERROR_CODES.FORBIDDEN]: 'Bu işlem için yetkiniz bulunmuyor.',
    [ERROR_CODES.USER_NOT_FOUND]: 'Kullanıcı bulunamadı.',
    [ERROR_CODES.EMAIL_TAKEN]: 'Bu e-posta adresi zaten kullanımda.',
    [ERROR_CODES.TOO_MANY_REQUESTS]: 'İstek sınırı aşıldı. Lütfen daha sonra tekrar deneyin.',
    [ERROR_CODES.INTERNAL_ERROR]: 'Beklenmeyen sunucu hatası.',
  },
};

export function translateMessage(code: string, locale: SupportedLocale = 'en'): string {
  return MESSAGES[locale][code] ?? MESSAGES.en[code] ?? 'Unexpected error';
}
