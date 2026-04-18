/**
 * src/utils/authUtils.ts
 * Utility to decode JWT token and check roles.
 */

const base64UrlDecode = (str: string) => {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  if (pad === 2) base64 += '==';
  else if (pad === 3) base64 += '=';

  try {
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
};

export const decodeToken = (token: string) => {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    return base64UrlDecode(parts[1]);
  } catch {
    return null;
  }
};

export const isTokenExpired = (payload: any) => {
  if (!payload || !payload.exp) return true;
  const now = Math.floor(Date.now() / 1000);
  return payload.exp < now;
};

export const isAdminToken = (token: string | null) => {
  if (!token) return false;
  const payload = decodeToken(token);
  if (!payload) return false;
  if (isTokenExpired(payload)) return false;

  const roleKeys = [
    'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
    'roles',
    'role',
    'Role',
  ];

  for (const key of roleKeys) {
    const roleValue = payload[key];
    if (!roleValue) continue;

    const roles = Array.isArray(roleValue) ? roleValue : [roleValue];
    const hasAdmin = roles.some(
      (r: string) => typeof r === 'string' && r.toLowerCase() === 'admin'
    );
    if (hasAdmin) return true;
  }

  return false;
};

export const getEmailFromToken = (token: string) => {
  const payload = decodeToken(token);
  if (!payload) return null;

  const emailKeys = [
    'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
    'email',
    'Email',
    'sub',
  ];

  for (const key of emailKeys) {
    if (payload[key]) return payload[key];
  }
  return null;
};
