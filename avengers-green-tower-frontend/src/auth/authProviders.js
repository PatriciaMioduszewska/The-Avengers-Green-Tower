import Keycloak from 'keycloak-js';

/**
 * Liskov Substitution (LSP):
 * Both DemoAuthProvider and KeycloakAuthProvider expose the exact same contract.
 */
export function createDemoProvider() {
  return {
    mode: 'demo',
    async init() {
      return {
        authenticated: true,
        username: 'gebruiker 1',
      };
    },
    logout() {
      window.location.reload();
    },
  };
}

export function createKeycloakProvider({ url, realm, clientId }) {
  const kc = new Keycloak({ url, realm, clientId });

  return {
    mode: 'keycloak',
    async init() {
      const authenticated = await kc.init({
        onLoad: 'login-required',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      });
      if (!authenticated) {
        await kc.login();
      }
      const parsed = kc.tokenParsed || {};
      return {
        authenticated: true,
        username: parsed.preferred_username || parsed.email || 'gebruiker 1',
      };
    },
    logout() {
      kc.logout({ redirectUri: window.location.origin });
    },
  };
}
