/**
 * Serviço de Perfil de Usuário
 * Gerencia operações relacionadas ao perfil do usuário
 */

class ProfileService {
    
    /**
     * Busca o perfil do usuário logado
     */
    static async getMyProfile() {
        try {
            const response = await ApiService.get(API_CONFIG.ENDPOINTS.USUARIOS_ME);
            if (response) {
                ApiService.setUserData(response);
            }
            return response;
        } catch (error) {
            console.error('Erro ao buscar perfil:', error);
            throw error;
        }
    }
    
    /**
     * Busca usuário por ID
     * @param {number} id 
     */
    static async getUserById(id) {
        try {
            return await ApiService.get(
                API_CONFIG.ENDPOINTS.USUARIOS_BY_ID,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao buscar usuário:', error);
            throw error;
        }
    }
    
    /**
     * Atualiza dados do usuário
     * @param {number} id 
     * @param {Object} userData 
     */
    static async updateUser(id, userData) {
        try {
            const response = await ApiService.put(
                API_CONFIG.ENDPOINTS.USUARIOS_UPDATE,
                userData,
                { id: id }
            );
            
            // Atualizar dados no localStorage
            if (response) {
                ApiService.setUserData(response);
            }
            
            return response;
        } catch (error) {
            console.error('Erro ao atualizar usuário:', error);
            throw error;
        }
    }
    
    /**
     * Altera senha do usuário
     * @param {number} id 
     * @param {Object} senhaData - { senhaAtual, novaSenha }
     */
    static async changePassword(id, senhaData) {
        try {
            return await ApiService.put(
                API_CONFIG.ENDPOINTS.USUARIOS_UPDATE_SENHA,
                senhaData,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao alterar senha:', error);
            throw error;
        }
    }
    
    /**
     * Faz upload da foto de perfil
     * @param {number} id 
     * @param {File} file 
     */
    static async uploadProfilePhoto(id, file) {
        try {
            const formData = new FormData();
            formData.append('foto', file);
            
            const response = await ApiService.uploadFile(
                API_CONFIG.ENDPOINTS.USUARIOS_UPLOAD_FOTO,
                formData,
                { id: id }
            );
            
            // Atualizar dados do usuário se houver URL da foto na resposta
            if (response && response.fotoPerfilUrl) {
                const userData = ApiService.getUserData();
                if (userData) {
                    userData.fotoPerfilUrl = response.fotoPerfilUrl;
                    ApiService.setUserData(userData);
                }
            }
            
            return response;
        } catch (error) {
            console.error('Erro ao fazer upload da foto:', error);
            throw error;
        }
    }
    
    /**
     * Deleta usuário
     * @param {number} id 
     */
    static async deleteUser(id) {
        try {
            return await ApiService.delete(
                API_CONFIG.ENDPOINTS.USUARIOS_DELETE,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao deletar usuário:', error);
            throw error;
        }
    }
}

/**
 * Serviço de Contratante
 * Gerencia operações específicas de contratantes
 */
class ContratanteService {
    
    /**
     * Lista todos os contratantes
     */
    static async list() {
        try {
            return await ApiService.get(API_CONFIG.ENDPOINTS.CONTRATANTES);
        } catch (error) {
            console.error('Erro ao listar contratantes:', error);
            throw error;
        }
    }
    
    /**
     * Busca contratante por ID
     * @param {number} id 
     */
    static async getById(id) {
        try {
            return await ApiService.get(
                API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao buscar contratante:', error);
            throw error;
        }
    }
    
    /**
     * Cria novo contratante
     * @param {Object} contratanteData 
     */
    static async create(contratanteData) {
        try {
            return await ApiService.post(
                API_CONFIG.ENDPOINTS.CONTRATANTES,
                contratanteData
            );
        } catch (error) {
            console.error('Erro ao criar contratante:', error);
            throw error;
        }
    }
    
    /**
     * Atualiza contratante
     * @param {number} id 
     * @param {Object} contratanteData 
     */
    static async update(id, contratanteData) {
        try {
            return await ApiService.put(
                API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID,
                contratanteData,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao atualizar contratante:', error);
            throw error;
        }
    }
    
    /**
     * Deleta contratante
     * @param {number} id 
     */
    static async delete(id) {
        try {
            return await ApiService.delete(
                API_CONFIG.ENDPOINTS.CONTRATANTES_BY_ID,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao deletar contratante:', error);
            throw error;
        }
    }
}

/**
 * Serviço de Prestador
 * Gerencia operações específicas de prestadores
 */
class PrestadorService {
    
    /**
     * Lista todos os prestadores
     */
    static async list() {
        try {
            return await ApiService.get(API_CONFIG.ENDPOINTS.PRESTADORES);
        } catch (error) {
            console.error('Erro ao listar prestadores:', error);
            throw error;
        }
    }
    
    /**
     * Busca prestador por ID
     * @param {number} id 
     */
    static async getById(id) {
        try {
            return await ApiService.get(
                API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao buscar prestador:', error);
            throw error;
        }
    }
    
    /**
     * Cria novo prestador
     * @param {Object} prestadorData 
     */
    static async create(prestadorData) {
        try {
            return await ApiService.post(
                API_CONFIG.ENDPOINTS.PRESTADORES,
                prestadorData
            );
        } catch (error) {
            console.error('Erro ao criar prestador:', error);
            throw error;
        }
    }
    
    /**
     * Atualiza prestador
     * @param {number} id 
     * @param {Object} prestadorData 
     */
    static async update(id, prestadorData) {
        try {
            return await ApiService.put(
                API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID,
                prestadorData,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao atualizar prestador:', error);
            throw error;
        }
    }
    
    /**
     * Deleta prestador
     * @param {number} id 
     */
    static async delete(id) {
        try {
            return await ApiService.delete(
                API_CONFIG.ENDPOINTS.PRESTADORES_BY_ID,
                { id: id }
            );
        } catch (error) {
            console.error('Erro ao deletar prestador:', error);
            throw error;
        }
    }
}

// Exportar para uso global
window.ProfileService = ProfileService;
window.ContratanteService = ContratanteService;
window.PrestadorService = PrestadorService;
