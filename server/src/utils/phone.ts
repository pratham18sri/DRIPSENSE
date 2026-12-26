import { parsePhoneNumber, isValidPhoneNumber, CountryCode } from 'libphonenumber-js';

export interface NormalizedPhoneResult {
  isValid: boolean;
  e164: string;
  nationalNumber: string;
  countryCode?: CountryCode;
  digitsOnly: string; // Suitable for wa.me URL
  formatted: string;
}

/**
 * Validates and normalizes phone numbers with international country-code support.
 * Defaults to India ('IN') when country code is not explicitly provided.
 */
export function normalizePhone(
  rawPhone: string,
  defaultCountry: CountryCode = 'IN'
): NormalizedPhoneResult {
  const cleaned = (rawPhone || '').trim();
  if (!cleaned) {
    return {
      isValid: false,
      e164: '',
      nationalNumber: '',
      digitsOnly: '',
      formatted: '',
    };
  }

  try {
    const phoneNumber = parsePhoneNumber(cleaned, defaultCountry);
    const valid = phoneNumber ? phoneNumber.isValid() : false;

    if (phoneNumber && valid) {
      const e164 = phoneNumber.number; // e.g. "+919876543210"
      const digitsOnly = e164.replace(/\D/g, ''); // "919876543210"
      return {
        isValid: true,
        e164,
        nationalNumber: phoneNumber.nationalNumber,
        countryCode: phoneNumber.country,
        digitsOnly,
        formatted: phoneNumber.formatInternational(),
      };
    }
  } catch (_) {
    // If libphonenumber throws on invalid format, fall through to fallback
  }

  // Graceful fallback: basic digit cleansing
  const digits = cleaned.replace(/\D/g, '');
  const isLikelyValid = digits.length >= 10 && digits.length <= 15;
  const e164Fallback = cleaned.startsWith('+') ? `+${digits}` : `+91${digits.slice(-10)}`;
  const digitsOnly = e164Fallback.replace(/\D/g, '');

  return {
    isValid: isLikelyValid,
    e164: e164Fallback,
    nationalNumber: digits.slice(-10),
    countryCode: 'IN',
    digitsOnly,
    formatted: e164Fallback,
  };
}
