// Cadastro Integrado com Backend
document.addEventListener('DOMContentLoaded', function() {
    console.log('Página de cadastro carregada');
    
    // User Type Tabs Functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    const userTypeInput = document.getElementById('userType');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Update hidden input value
            const userType = this.getAttribute('data-type');
            userTypeInput.value = userType;
            console.log('Tipo de usuário selecionado:', userType);
        });
    });
    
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
    
    // Email validation with debounce
    const emailInput = document.getElementById('email');
    let emailCheckTimeout;
    
    emailInput.addEventListener('blur', async function() {
        const email = this.value.trim();
        
        if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            try {
                const isAvailable = await AuthService.checkEmailAvailability(email);
                
                if (!isAvailable) {
                    alert('Este email já está cadastrado. Por favor, use outro email ou faça login.');
                    emailInput.style.borderColor = '#dc3545';
                } else {
                    emailInput.style.borderColor = '#28a745';
                }
            } catch (error) {
                console.error('Erro ao verificar email:', error);
                emailInput.style.borderColor = '';
            }
        }
    });
    
    // Form Validation and Registration
    const cadastroForm = document.getElementById('cadastroForm');
    
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const nome = document.getElementById('nome').value.trim();
            const email = document.getElementById('email').value.trim();
            const cpf = document.getElementById('cpf').value.trim();
            const telefone = document.getElementById('telefone').value.trim();
            const dataNascimento = document.getElementById('dataNascimento').value;
            const senha = document.getElementById('senha').value;
            const confirmarSenha = document.getElementById('confirmar-senha').value;
            const terms = document.getElementById('terms').checked;
            const userType = document.getElementById('userType').value;
            const submitButton = cadastroForm.querySelector('.btn-cadastrar');
            
            // Validate name
            if (nome === '' || nome.length < 3) {
                alert('Por favor, digite seu nome completo (mínimo 3 caracteres).');
                return;
            }
            
            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Por favor, digite um email válido.');
                return;
            }

            // Validate CPF
            if (!cpf) {
                alert('Por favor, informe seu CPF.');
                return;
            }

            if (!validarCPF(cpf)) {
                alert('Por favor, informe um CPF válido.');
                return;
            }

            // Validate telefone
            const telefoneNumeros = telefone.replace(/\D/g, '');
            if (!telefone || telefoneNumeros.length < 10) {
                alert('Por favor, informe um telefone válido.');
                return;
            }

            // Validate data de nascimento
            if (!dataNascimento) {
                alert('Por favor, informe sua data de nascimento.');
                return;
            }

            if (!validarDataNascimento(dataNascimento)) {
                alert('Você deve ter pelo menos 18 anos para se cadastrar.');
                return;
            }
            
            // Validate password length
            if (senha.length < 6) {
                alert('A senha deve ter pelo menos 6 caracteres.');
                return;
            }
            
            // Validate password match
            if (senha !== confirmarSenha) {
                alert('As senhas não coincidem. Por favor, verifique.');
                return;
            }
            
            // Validate terms
            if (!terms) {
                alert('Você deve aceitar os Termos de uso e Política de Privacidade.');
                return;
            }
            
            // Desabilitar botão durante o processamento
            submitButton.disabled = true;
            submitButton.textContent = 'Cadastrando...';
            
            try {
                // Mapear tipo de usuário do frontend para o backend
                const tipoUsuarioBackend = userType === 'cliente' ? 'CONTRATANTE' : 'PRESTADOR';
                
                const registerData = {
                    nome: nome,
                    email: email,
                    senha: senha,
                    tipoUsuario: tipoUsuarioBackend,
                    cpf: cpf.replace(/\D/g, ''),
                    telefone: telefoneNumeros,
                    dataNascimento: dataNascimento
                };
                
                console.log('Enviando dados de registro:', registerData);
                
                // Fazer registro usando o AuthService
                const response = await AuthService.register(registerData);
                
                console.log('Cadastro bem-sucedido:', response);
                
                // Mostrar mensagem de sucesso
                alert('Cadastro realizado com sucesso! Complete seu perfil.');
                
                // Redirecionar para edição de perfil apropriada
                AuthService.redirectAfterAuth(tipoUsuarioBackend, true);
                
            } catch (error) {
                console.error('Erro no cadastro:', error);
                
                // Mostrar mensagem de erro apropriada
                let errorMessage = 'Erro ao realizar cadastro. Tente novamente.';
                
                if (error.message) {
                    if (error.message.toLowerCase().includes('email')) {
                        errorMessage = 'Este email já está cadastrado.';
                    } else if (error.message.toLowerCase().includes('já existe')) {
                        errorMessage = 'Este email já está em uso.';
                    } else {
                        errorMessage = error.message;
                    }
                }
                
                alert(errorMessage);
                
                // Reabilitar botão
                submitButton.disabled = false;
                submitButton.textContent = 'Cadastrar';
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
        if (confirm('Você já está logado. Deseja ir para o lobby?')) {
            window.location.href = 'lobby-logado.html';
        }
    }
});

// Máscara para CPF
const cpfInput = document.getElementById('cpf');
if (cpfInput) {
    cpfInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 3) {
            value = value.substring(0, 3) + '.' + value.substring(3);
        }
        if (value.length > 7) {
            value = value.substring(0, 7) + '.' + value.substring(7);
        }
        if (value.length > 11) {
            value = value.substring(0, 11) + '-' + value.substring(11, 13);
        }
        e.target.value = value;
    });
}

// Máscara para Telefone
const telefoneInput = document.getElementById('telefone');
if (telefoneInput) {
    telefoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0) {
            value = '(' + value;
        }
        if (value.length > 3) {
            value = value.substring(0, 3) + ') ' + value.substring(3);
        }
        if (value.length > 10) {
            value = value.substring(0, 10) + '-' + value.substring(10, 14);
        }
        e.target.value = value;
    });
}

function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');

    if (cpf.length !== 11) {
        return false;
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(9))) {
        return false;
    }

    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(10))) {
        return false;
    }

    return true;
}

function validarDataNascimento(dataNascimento) {
    const dataSelecionada = new Date(dataNascimento);
    const hoje = new Date();

    if (dataSelecionada > hoje) {
        return false;
    }

    const idade = hoje.getFullYear() - dataSelecionada.getFullYear();
    const mesAtual = hoje.getMonth();
    const mesNascimento = dataSelecionada.getMonth();

    if (idade < 18 || (idade === 18 && mesAtual < mesNascimento)) {
        return false;
    }

    return true;
}
