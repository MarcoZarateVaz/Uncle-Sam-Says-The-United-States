import { describe, expect, it } from 'vitest';
import { validateSupabaseConfig } from './account.ts';

const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const jwt = (role: string) => `eyJhbGciOiJIUzI1NiJ9.${b64({ role })}.firma_de_prueba`;
const url = 'https://abcdefghijklmnop.supabase.co';

describe('configuración de cuentas', () => {
  it('acepta una URL de proyecto y una clave pública', () => {
    expect(validateSupabaseConfig(url, jwt('anon'))).toEqual({ url, key: jwt('anon') });
    expect(validateSupabaseConfig(url, 'sb_publishable_abc123_XYZ')).not.toBeNull();
  });
  it('rechaza claves de servicio y de secreto aunque se pegaran por error', () => {
    expect(validateSupabaseConfig(url, jwt('service_role'))).toBeNull();
    expect(validateSupabaseConfig(url, 'sb_secret_abc123')).toBeNull();
  });
  it('rechaza URLs ajenas y valores vacíos', () => {
    expect(validateSupabaseConfig('https://evil.example.com', jwt('anon'))).toBeNull();
    expect(validateSupabaseConfig('http://abcdefghijklmnop.supabase.co', jwt('anon'))).toBeNull();
    expect(validateSupabaseConfig('', '')).toBeNull();
    expect(validateSupabaseConfig(undefined, undefined)).toBeNull();
  });
});
