// =============================================================================
// COLLECTOR.SHOP - Tests de charge k6
// =============================================================================
// Ce script est utilise par GitHub Actions et GitLab CI pour les tests de charge
// =============================================================================

import http from 'k6/http';
import { check, sleep } from 'k6';

// Configuration des etapes de montee en charge
export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Montee en charge progressive
    { duration: '1m', target: 10 },   // Charge constante
    { duration: '30s', target: 0 },   // Descente progressive
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% des requetes < 500ms
    http_req_failed: ['rate<0.1'],     // Moins de 10% d'erreurs
  },
};

// URL de base (configurable via variable d'environnement)
const BASE_URL = __ENV.STAGING_URL || __ENV.API_URL || 'http://localhost:8080';

export default function () {
  // Test 1: Endpoint de sante API
  let healthRes = http.get(`${BASE_URL}/api/items`);
  check(healthRes, {
    'API status is 200': (r) => r.status === 200,
    'API response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1);

  // Test 2: Liste des items (endpoint principal)
  let itemsRes = http.get(`${BASE_URL}/api/items`);
  check(itemsRes, {
    'Items endpoint status is 200': (r) => r.status === 200,
    'Items response time < 500ms': (r) => r.timings.duration < 500,
    'Items response is JSON': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
  });

  sleep(1);
}

// Fonction de setup (executee une fois au debut)
export function setup() {
  console.log(`Testing against: ${BASE_URL}`);

  // Verification que l'API est accessible
  let res = http.get(`${BASE_URL}/api/items`);
  if (res.status !== 200) {
    console.warn(`Warning: API returned status ${res.status}`);
  }

  return { baseUrl: BASE_URL };
}

// Fonction de teardown (executee une fois a la fin)
export function teardown(data) {
  console.log(`Load test completed for: ${data.baseUrl}`);
}
