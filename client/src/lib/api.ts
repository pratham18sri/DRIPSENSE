const API_BASE = '/api';

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const guestToken = localStorage.getItem('forme_guest_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (guestToken) {
    headers['x-guest-token'] = guestToken;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // sends session cookie
  });

  const newGuestToken = response.headers.get('x-guest-token');
  if (newGuestToken) {
    localStorage.setItem('forme_guest_token', newGuestToken);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'An unexpected server error occurred.');
  }

  return data;
}

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees.toLocaleString('en-IN')}`;
}
