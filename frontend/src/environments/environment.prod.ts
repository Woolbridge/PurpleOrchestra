export const environment = {
  production: true,
  apiUrl: '',               // nginx proxies /api → backend, so empty = same origin
  wsUrl: 'ws://51.210.44.54/ws/orchestrator',
  keycloakUrl:      'http://51.210.44.54:8080',
  keycloakRealm:    'purple-orchestra',
  keycloakClientId: 'purple-orchestra-app',
};
