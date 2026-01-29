/**
 * Configuração + Cliente HTTP da API
 * Token em localStorage: "authToken"
 */
(function () {
  const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    ENDPOINTS: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      CHECK_EMAIL: '/auth/check-email',
      HEALTH: '/auth/health',

      USUARIOS_ME: '/usuarios/me',
      USUARIOS_BY_ID: '/usuarios/{id}',
      USUARIOS_UPDATE: '/usuarios/{id}',
      USUARIOS_UPDATE_SENHA: '/usuarios/{id}/senha',
      USUARIOS_UPLOAD_FOTO: '/usuarios/{id}/foto',
      USUARIOS_DELETE: '/usuarios/{id}',

      CONTRATANTES: '/contratante',
      CONTRATANTES_BY_ID: '/contratante/{id}',
      PRESTADORES: '/prestador',
      PRESTADORES_BY_ID: '/prestador/{id}',

      SERVICOS: '/servico/buscar',
      SERVICO_VINCULAR: '/servico/{id}/profissionais/{prestadorId}',
      SERVICO_BY_ID: '/servico/{id}'
    }
  };

  class ApiService {
    static getToken() {
      return localStorage.getItem('authToken');
    }

    static setToken(token) {
      localStorage.setItem('authToken', token);
    }

    static removeToken() {
      localStorage.removeItem('authToken');
    }

    static getUserData() {
      const userData = localStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    }

    static setUserData(userData) {
      localStorage.setItem('userData', JSON.stringify(userData));
    }

    static removeUserData() {
      localStorage.removeItem('userData');
    }

    static isAuthenticated() {
      return !!this.getToken();
    }

    static logout() {
      this.removeToken();
      this.removeUserData();
      window.location.href = 'login.html';
    }

    static buildUrl(endpoint, params = {}) {
      let url = API_CONFIG.BASE_URL + endpoint;
      Object.keys(params).forEach((key) => {
        url = url.replace(`{${key}}`, params[key]);
      });
      return url;
    }

    static getHeaders(includeAuth = true, contentType = 'application/json') {
      const headers = { Accept: 'application/json' };

      if (contentType) headers['Content-Type'] = contentType;

      const token = this.getToken();
      if (includeAuth && token) headers['Authorization'] = `Bearer ${token}`;

      return headers;
    }

    static async get(endpoint, params = {}, requireAuth = true) {
      const url = this.buildUrl(endpoint, params);
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(requireAuth)
      });
      return this.handleResponse(response);
    }

    static async post(endpoint, data, params = {}, requireAuth = false) {
      const url = this.buildUrl(endpoint, params);
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(requireAuth),
        body: JSON.stringify(data ?? {})
      });
      return this.handleResponse(response);
    }

    static async put(endpoint, data, params = {}, requireAuth = true) {
      const url = this.buildUrl(endpoint, params);
      const response = await fetch(url, {
        method: 'PUT',
        headers: this.getHeaders(requireAuth),
        body: JSON.stringify(data ?? {})
      });
      return this.handleResponse(response);
    }

    static async delete(endpoint, params = {}, requireAuth = true) {
      const url = this.buildUrl(endpoint, params);
      const response = await fetch(url, {
        method: 'DELETE',
        headers: this.getHeaders(requireAuth)
      });
      return this.handleResponse(response);
    }

    static async uploadFile(endpoint, formData, params = {}, requireAuth = true) {
      const url = this.buildUrl(endpoint, params);
      const headers = {};

      const token = this.getToken();
      if (requireAuth && token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(url, { method: 'POST', headers, body: formData });
      return this.handleResponse(response);
    }

    static async handleResponse(response) {
      if (response.status === 204) return { success: true };

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      const data = isJson
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null);

      if (response.ok) return data;

      let errorMessage = 'Erro na requisição';
      if (typeof data === 'string' && data.trim()) errorMessage = data.trim();
      if (data && typeof data === 'object') {
        errorMessage = data.message || data.error || data.mensagem || errorMessage;
      }

      if (response.status === 401) this.logout();
      throw new Error(errorMessage);
    }
  }

  const HelpperUtils = {
    normalizeCpfMasked(value) {
      const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
      if (digits.length <= 3) return digits;
      if (digits.length <= 6) return digits.replace(/(\d{3})(\d+)/, '$1.$2');
      if (digits.length <= 9) return digits.replace(/(\d{3})(\d{3})(\d+)/, '$1.$2.$3');
      return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    },

    normalizePhoneMasked(value) {
      const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
      if (digits.length <= 2) return digits;
      if (digits.length <= 6) return digits.replace(/(\d{2})(\d+)/, '($1) $2');
      if (digits.length <= 10) return digits.replace(/(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
      return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    },

    validarCPF(cpf) {
      cpf = String(cpf || '').replace(/\D/g, '');
      if (cpf.length !== 11) return false;
      if (/^(\d)\1{10}$/.test(cpf)) return false;

      let soma = 0;
      for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i), 10) * (10 - i);
      let resto = (soma * 10) % 11;
      resto = resto === 10 ? 0 : resto;
      if (parseInt(cpf.charAt(9), 10) !== resto) return false;

      soma = 0;
      for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i), 10) * (11 - i);
      resto = (soma * 10) % 11;
      resto = resto === 10 ? 0 : resto;
      return parseInt(cpf.charAt(10), 10) === resto;
    },

    validarEmail(email) {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regex.test(String(email || '').trim());
    },

    validarDataNascimento(dataNascimento) {
      const d = new Date(String(dataNascimento || '') + 'T00:00:00');
      if (Number.isNaN(d.getTime())) return false;

      const hoje = new Date();
      if (d > hoje) return false;

      let idade = hoje.getFullYear() - d.getFullYear();
      const m = hoje.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && hoje.getDate() < d.getDate())) idade--;

      return idade >= 18;
    }
  };

  window.API_CONFIG = API_CONFIG;
  window.ApiService = ApiService;
  window.HelpperUtils = HelpperUtils;
})();
