/**
 * Serviço de Autenticação
 * Gerencia login, registro e validações de autenticação
 */

class AuthService {
    
    /**
     * Realiza o login do usuário
     * @param {string} email 
     * @param {string} senha 
     * @returns {Promise} Dados do login
     */
    static async login(email, senha) {
        try {
            const loginData = {
                email: email,
                senha: senha
            };
            
            const response = await ApiService.post(
                API_CONFIG.ENDPOINTS.LOGIN,
                loginData,
                {},
                false // não requer autenticação
            );
            
            // Salvar token e dados do usuário
            if (response.token) {
                ApiService.setToken(response.token);
            }
            
            if (response.usuario) {
                ApiService.setUserData(response.usuario);
            } else if (response.id || response.email) {
                ApiService.setUserData({
                    id: response.id,
                    email: response.email,
                    nome: response.nome,
                    tipoUsuario: response.tipoUsuario,
                    fotoPerfilUrl: response.fotoPerfilUrl
                });
            }
            
            return response;
        } catch (error) {
            console.error('Erro no login:', error);
            throw error;
        }
    }
    
    /**
     * Realiza o registro de um novo usuário
     * @param {Object} userData - Dados do usuário
     * @returns {Promise} Dados do registro
     */
    static async register(userData) {
        try {
            const response = await ApiService.post(
                API_CONFIG.ENDPOINTS.REGISTER,
                userData,
                {},
                false // não requer autenticação
            );
            
            // Salvar token e dados do usuário
            if (response.token) {
                ApiService.setToken(response.token);
            }
            
            if (response.usuario) {
                ApiService.setUserData(response.usuario);
            } else if (response.id || response.email) {
                ApiService.setUserData({
                    id: response.id,
                    email: response.email,
                    nome: response.nome,
                    tipoUsuario: response.tipoUsuario,
                    fotoPerfilUrl: response.fotoPerfilUrl
                });
            }
            
            return response;
        } catch (error) {
            console.error('Erro no registro:', error);
            throw error;
        }
    }
    
    /**
     * Verifica se um email está disponível
     * @param {string} email 
     * @returns {Promise<boolean>} True se disponível
     */
    static async checkEmailAvailability(email) {
        try {
            const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.CHECK_EMAIL + '?email=' + encodeURIComponent(email);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                console.error('Erro ao verificar email:', response.status);
                return false;
            }
            
            const data = await response.json();
            return data.disponivel === true;
        } catch (error) {
            console.error('Erro ao verificar email:', error);
            return false;
        }
    }
    
    /**
     * Recupera os dados do perfil do usuário logado
     */
    static async getMyProfile() {
        try {
            return await ApiService.get(API_CONFIG.ENDPOINTS.USUARIOS_ME);
        } catch (error) {
            console.error('Erro ao buscar perfil:', error);
            throw error;
        }
    }
    
    /**
     * Realiza logout
     */
    static logout() {
        ApiService.logout();
    }
    
    /**
     * Verifica se o usuário está autenticado
     */
    static isAuthenticated() {
        return ApiService.isAuthenticated();
    }
    
    /**
     * Obtém dados do usuário do localStorage
     */
    static getUserData() {
        return ApiService.getUserData();
    }
    
    /**
     * Redireciona para a página apropriada após login/registro
     * @param {string} tipoUsuario - CONTRATANTE ou PRESTADOR
     * @param {boolean} isNewUser - Se é um novo usuário
     */
    static redirectAfterAuth(tipoUsuario, isNewUser = false) {
        if (isNewUser) {
            // Novos usuários vão direto para o perfil unificado
            window.location.href = 'perfil.html';
            return;
        }

        // Usuários existentes vão para o perfil unificado
        window.location.href = 'perfil.html';
    }
}

// Exportar para uso global
window.AuthService = AuthService;
