/**
 * Serviços de Perfil/Contratante/Prestador
 */
(function () {
  class ProfileService {
    static async getMyProfile() {
      const response = await ApiService.get(API_CONFIG.ENDPOINTS.USUARIOS_ME);
      if (response) ApiService.setUserData(response);
      return response;
    }

    static async getUserById(id) {
      return ApiService.get(API_CONFIG.ENDPOINTS.USUARIOS_BY_ID, { id });
    }

    static async updateUser(id, userData) {
      const response = await ApiService.put(API_CONFIG.ENDPOINTS.USUARIOS_UPDATE, userData, { id });
      if (response) ApiService.setUserData(response);
      return response;
    }

    static async changePassword(id, senhaData) {
      return ApiService.put(API_CONFIG.ENDPOINTS.USUARIOS_UPDATE_SENHA, senhaData, { id });
    }

    static async uploadProfilePhoto(id, file) {
      const formData = new FormData();
      // backend pode esperar "foto" (se for outro nome, me diga que eu ajusto)
      formData.append('foto', file);

      const response = await ApiService.uploadFile(
        API_CONFIG.ENDPOINTS.USUARIOS_UPLOAD_FOTO,
        formData,
        { id },
        true
      );

      if (response?.fotoPerfilUrl) {
        const userData = ApiService.getUserData() || {};
        userData.fotoPerfilUrl = response.fotoPerfilUrl;
        ApiService.setUserData(userData);
      }

      return response;
    }

    static async deleteUser(id) {
      return ApiService.delete(API_CONFIG.ENDPOINTS.USUARIOS_DELETE, { id });
    }
  }

  class ContratanteService {
    static list() {
      return ApiService.get(API_CONFIG.ENDPOINTS.CONTRATANTES);
    }
    static getById(id) {
      return ApiService.get(API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID, { id });
    }
    static create(data) {
      return ApiService.post(API_CONFIG.ENDPOINTS.CONTRATANTES, data, {}, true);
    }
    static update(id, data) {
      return ApiService.put(API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID, data, { id }, true);
    }
    static delete(id) {
      return ApiService.delete(API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID, { id }, true);
    }
  }

  class PrestadorService {
    static list() {
      return ApiService.get(API_CONFIG.ENDPOINTS.PRESTADORES);
    }
    static getById(id) {
      return ApiService.get(API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID, { id });
    }
    static create(data) {
      return ApiService.post(API_CONFIG.ENDPOINTS.PRESTADORES, data, {}, true);
    }
    static update(id, data) {
      return ApiService.put(API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID, data, { id }, true);
    }
    static delete(id) {
      return ApiService.delete(API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID, { id }, true);
    }
  }

  window.ProfileService = ProfileService;
  window.ContratanteService = ContratanteService;
  window.PrestadorService = PrestadorService;
})();
