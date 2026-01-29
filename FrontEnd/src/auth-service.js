/**
 * Serviço de Autenticação
 */
(function () {
  class AuthService {
    static async login(email, senha) {
      const loginData = { email, senha };
      const response = await ApiService.post(API_CONFIG.ENDPOINTS.LOGIN, loginData, {}, false);

      if (response?.token) ApiService.setToken(response.token);

      const usuario = response?.usuario || {
        id: response?.id,
        email: response?.email,
        nome: response?.nome,
        tipoUsuario: response?.tipoUsuario || response?.tipo,
        fotoPerfilUrl: response?.fotoPerfilUrl
      };

      if (usuario?.email) ApiService.setUserData(usuario);
      return response;
    }

    static async register(userData) {
      const response = await ApiService.post(API_CONFIG.ENDPOINTS.REGISTER, userData, {}, false);

      if (response?.token) ApiService.setToken(response.token);

      const usuario = response?.usuario || {
        id: response?.id,
        email: response?.email,
        nome: response?.nome,
        tipoUsuario: response?.tipoUsuario || response?.tipo,
        fotoPerfilUrl: response?.fotoPerfilUrl
      };

      if (usuario?.email) ApiService.setUserData(usuario);
      return response;
    }

    static async checkEmailAvailability(email) {
      try {
        const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHECK_EMAIL}?email=${encodeURIComponent(email)}`;
        const resp = await fetch(url, { method: 'GET', headers: ApiService.getHeaders(false) });

        // Se seu backend tiver segurança e der 403, não bloqueia cadastro
        if (resp.status === 403) return true;

        if (!resp.ok) return false;
        const data = await resp.json();
        return data?.disponivel === true;
      } catch {
        return true;
      }
    }

    static logout() {
      ApiService.logout();
    }

    static isAuthenticated() {
      return ApiService.isAuthenticated();
    }

    static getUserData() {
      return ApiService.getUserData();
    }

    static redirectAfterAuth(tipoUsuario, isNewUser = false) {
      // Redireciona conforme tipo de usuário
      const tipo = String(tipoUsuario || '').toUpperCase();
      if (tipo.includes('PREST') || tipo === 'PRESTADOR') {
        // Prestador: página com serviços para realizar
        window.location.href = 'servicos.html';
        return;
      }

      // Contratante / padrão: ver profissionais
      window.location.href = 'lobby-logado.html';
    }
  }

  window.AuthService = AuthService;
})();
