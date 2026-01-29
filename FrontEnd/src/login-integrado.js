// Login Integrado com Backend
document.addEventListener('DOMContentLoaded', function() {
    console.log('Página de login carregada');
    
    // Password Toggle Functionality
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.classList.remove('fa-eye');
                this.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                this.classList.remove('fa-eye-slash');
                this.classList.add('fa-eye');
            }
        });
    });
    
    // Form Validation and Login
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const senha = document.getElementById('senha').value;
            const submitButton = loginForm.querySelector('.btn-entrar');
            
            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Por favor, digite um email válido.');
                return;
            }
            
            // Validate password
            if (senha === '') {
                alert('Por favor, digite sua senha.');
                return;
            }
            
            // Desabilitar botão durante o processamento
            submitButton.disabled = true;
            submitButton.textContent = 'Entrando...';
            
            try {
                // Fazer login usando o AuthService
                const response = await AuthService.login(email, senha);
                
                console.log('Login bem-sucedido:', response);
                
                // Mostrar mensagem de sucesso
                alert('Login realizado com sucesso!');
                
                const userInfo = response.usuario || AuthService.getUserData() || {};
                const tipoUsuario = userInfo.tipoUsuario || userInfo.tipo || userInfo.role;

                // Redirecionar para o lobby logado
                AuthService.redirectAfterAuth(tipoUsuario, false);
                
            } catch (error) {
                console.error('Erro no login:', error);
                
                // Mostrar mensagem de erro apropriada
                let errorMessage = 'Erro ao fazer login. Verifique suas credenciais.';
                
                if (error.message) {
                    if (error.message.toLowerCase().includes('credenciais') || 
                        error.message.toLowerCase().includes('inválid') ||
                        error.message.toLowerCase().includes('senha')) {
                        errorMessage = 'Email ou senha incorretos.';
                    } else if (error.message.toLowerCase().includes('não encontrado')) {
                        errorMessage = 'Usuário não encontrado.';
                    } else {
                        errorMessage = error.message;
                    }
                }
                
                alert(errorMessage);
                
                // Reabilitar botão
                submitButton.disabled = false;
                submitButton.textContent = 'Entrar';
            }
        });
    }
    
    // Social Login Buttons (ainda não implementado no backend)
    const btnGoogle = document.querySelector('.btn-google');
    const btnFacebook = document.querySelector('.btn-facebook');
    
    if (btnGoogle) {
        btnGoogle.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Login com Google será implementado em breve!');
        });
    }
    
    if (btnFacebook) {
        btnFacebook.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Login com Facebook será implementado em breve!');
        });
    }
    
    // Verificar se já está logado ao carregar a página
    if (AuthService.isAuthenticated()) {
        console.log('Usuário já está autenticado');
        const userData = AuthService.getUserData();
        if (userData) {
            console.log('Dados do usuário:', userData);
        }
    }
});
