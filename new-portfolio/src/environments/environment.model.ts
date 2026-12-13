export type BackendProvider = 'local' | 'firebase' | 'supabase';

export interface AppEnvironment {
  production: boolean;
  useMockBackend: boolean;
  backendProvider: BackendProvider;
  apiBaseUrl?: string;
}