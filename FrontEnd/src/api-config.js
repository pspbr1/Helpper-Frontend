/**
 * Configuração da API
 * Arquivo central com configurações e funções auxiliares para comunicação com o backend
 */

const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    ENDPOINTS: {
        // Autenticação
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        CHECK_EMAIL: '/auth/check-email',
        HEALTH: '/auth/health',
        
        // Usuários
        USUARIOS_ME: '/usuarios/me',
        USUARIOS_BY_ID: '/usuarios/{id}',
        USUARIOS_UPDATE: '/usuarios/{id}',
        USUARIOS_UPDATE_SENHA: '/usuarios/{id}/senha',
        USUARIOS_UPLOAD_FOTO: '/usuarios/{id}/foto',
        USUARIOS_DELETE: '/usuarios/{id}',
        
        // Contratantes
        CONTRATANTES: '/contratante',
        CONTRATANTES_BY_ID: '/contratante/{id}',
        
        // Prestadores
        PRESTADORES: '/prestador',
        PRESTADORES_BY_ID: '/prestador/{id}'
    }
};

/**
 * Classe para gerenciar requisições à API
 */
class ApiService {
    
    /**
     * Recupera o token JWT do localStorage
     */
    static getToken() {
        return localStorage.getItem('authToken');
    }
    
    /**
     * Salva o token JWT no localStorage
     */
    static setToken(token) {
        localStorage.setItem('authToken', token);
    }
    
    /**
     * Remove o token JWT do localStorage
     */
    static removeToken() {
        localStorage.removeItem('authToken');
    }
    
    /**
     * Recupera os dados do usuário do localStorage
     */
    static getUserData() {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    }
    
    /**
     * Salva os dados do usuário no localStorage
     */
    static setUserData(userData) {
        localStorage.setItem('userData', JSON.stringify(userData));
    }
    
    /**
     * Remove os dados do usuário do localStorage
     */
    static removeUserData() {
        localStorage.removeItem('userData');
    }
    
    /**
     * Verifica se o usuário está autenticado
     */
    static isAuthenticated() {
        return !!this.getToken();
    }
    
    /**
     * Faz logout (limpa tokens e dados)
     */
    static logout() {
        this.removeToken();
        this.removeUserData();
        window.location.href = 'login.html';
    }
    
    /**
     * Monta a URL completa do endpoint
     */
    static buildUrl(endpoint, params = {}) {
        let url = API_CONFIG.BASE_URL + endpoint;
        
        // Substituir parâmetros de path (ex: {id})
        Object.keys(params).forEach(key => {
            url = url.replace(`{${key}}`, params[key]);
        });
        
        return url;
    }
    
    /**
     * Monta os headers padrão para as requisições
     */
    static getHeaders(includeAuth = true, contentType = 'application/json') {
        const headers = {
            'Content-Type': contentType
        };
        
        if (includeAuth && this.getToken()) {
            headers['Authorization'] = `Bearer ${this.getToken()}`;
        }
        
        return headers;
    }
    
    /**
     * Requisição GET
     */
    static async get(endpoint, params = {}, requireAuth = true) {
        try {
            const url = this.buildUrl(endpoint, params);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: this.getHeaders(requireAuth)
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Erro na requisição GET:', error);
            throw error;
        }
    }
    
    /**
     * Requisição POST
     */
    static async post(endpoint, data, params = {}, requireAuth = false) {
        try {
            const url = this.buildUrl(endpoint, params);
            
            const response = await fetch(url, {
                method: 'POST',
                headers: this.getHeaders(requireAuth),
                body: JSON.stringify(data)
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Erro na requisição POST:', error);
            throw error;
        }
    }
    
    /**
     * Requisição PUT
     */
    static async put(endpoint, data, params = {}, requireAuth = true) {
        try {
            const url = this.buildUrl(endpoint, params);
            
            const response = await fetch(url, {
                method: 'PUT',
                headers: this.getHeaders(requireAuth),
                body: JSON.stringify(data)
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Erro na requisição PUT:', error);
            throw error;
        }
    }
    
    /**
     * Requisição DELETE
     */
    static async delete(endpoint, params = {}, requireAuth = true) {
        try {
            const url = this.buildUrl(endpoint, params);
            
            const response = await fetch(url, {
                method: 'DELETE',
                headers: this.getHeaders(requireAuth)
            });
            
            if (response.status === 204) {
                return { success: true };
            }
            
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Erro na requisição DELETE:', error);
            throw error;
        }
    }
    
    /**
     * Upload de arquivo (FormData)
     */
    static async uploadFile(endpoint, formData, params = {}, requireAuth = true) {
        try {
            const url = this.buildUrl(endpoint, params);
            
            // Para FormData, não definimos Content-Type (o browser define automaticamente)
            const headers = {};
            if (requireAuth && this.getToken()) {
                headers['Authorization'] = `Bearer ${this.getToken()}`;
            }
            
            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: formData
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Erro no upload:', error);
            throw error;
        }
    }
    
    /**
     * Trata a resposta da API
     */
    static async handleResponse(response) {
        // Se não houver conteúdo (204)
        if (response.status === 204) {
            return { success: true };
        }
        
        const contentType = response.headers.get('content-type');
        const isJson = contentType && contentType.includes('application/json');
        
        let data;
        try {
            data = isJson ? await response.json() : await response.text();
        } catch (e) {
            console.error('Erro ao processar resposta:', e);
            throw new Error('Erro ao processar resposta do servidor');
        }
        
        // Se a resposta for bem-sucedida
        if (response.ok) {
            return data;
        }
        
        // Se houver erro
        let errorMessage = 'Erro na requisição';
        
        if (typeof data === 'object') {
            errorMessage = data.message || data.error || data.mensagem || errorMessage;
        } else if (typeof data === 'string') {
            errorMessage = data;
        }
        
        // Se for 401 (não autorizado), fazer logout
        if (response.status === 401) {
            console.warn('Sessão expirada ou não autorizada');
            this.logout();
        }
        
        throw new Error(errorMessage);
    }
    
    /**
     * Verifica a saúde da API
     */
    static async checkHealth() {
        try {
            const response = await this.get(API_CONFIG.ENDPOINTS.HEALTH, {}, false);
            console.log('✅ API está online:', response);
            return true;
        } catch (error) {
            console.error('❌ API está offline:', error);
            return false;
        }
    }
}

// Exportar para uso global
window.API_CONFIG = API_CONFIG;
window.ApiService = ApiService;
