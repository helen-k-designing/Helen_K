import { AppEnvironment } from './environment.model';

export * from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  useMockBackend: true,
  backendProvider: 'local',
};