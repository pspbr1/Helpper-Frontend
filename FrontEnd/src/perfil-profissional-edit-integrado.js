// Perfil Profissional - Edição Integrada com Backend
const profilePhoto = document.getElementById('profile-image');
const photoUpload = document.getElementById('photo-upload');
const profileNameInput = document.getElementById('profile-name-input');

let userData = null;
let userId = null;

// Carregar dados do usuário ao iniciar a página
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Página de edição de perfil profissional carregada');
    
    // Verificar se está autenticado
    if (!AuthService.isAuthenticated()) {
        alert('Você precisa estar logado para acessar esta página.');
        window.location.href = 'login.html';
        return;
    }
    
    try {
        // Buscar dados do perfil
        userData = await ProfileService.getMyProfile();
        userId = userData.id;
        
        console.log('Dados do usuário carregados:', userData);
        
        // Preencher formulário com dados existentes
        if (userData.nome && profileNameInput) {
            profileNameInput.value = userData.nome;
        }
        
        // Carregar foto de perfil se existir
        if (userData.fotoPerfilUrl && profilePhoto) {
            profilePhoto.src = userData.fotoPerfilUrl;
        }
        
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        alert('Erro ao carregar dados do perfil. Tente novamente.');
    }
});

// Click na foto para upload
if (profilePhoto && photoUpload) {
    profilePhoto.parentElement.addEventListener('click', () => {
        photoUpload.click();
    });
    
    // Preview e upload da foto
    photoUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validar tipo de arquivo
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
            if (!validTypes.includes(file.type)) {
                alert('Por favor, selecione apenas arquivos de imagem (PNG, JPG ou JPEG).');
                return;
            }

            // Validar tamanho (máx 5MB)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                alert('O arquivo é muito grande. O tamanho máximo permitido é 5MB.');
                return;
            }

            // Ler e exibir preview
            const reader = new FileReader();
            reader.onload = (e) => {
                profilePhoto.src = e.target.result;
            };
            reader.readAsDataURL(file);
            
            // Upload automático da foto
            if (userId) {
                try {
                    console.log('Fazendo upload da foto...');
                    const response = await ProfileService.uploadProfilePhoto(userId, file);
                    console.log('Foto enviada com sucesso:', response);
                    alert('Foto de perfil atualizada com sucesso!');
                } catch (error) {
                    console.error('Erro ao fazer upload da foto:', error);
                    alert('Erro ao fazer upload da foto. Tente novamente.');
                }
            }
        }
    });
}

// Upload de trabalhos
const workUploads = document.querySelectorAll('.work-upload');
workUploads.forEach(upload => {
    const placeholder = upload.parentElement;
    
    placeholder.addEventListener('click', () => {
        upload.click();
    });
    
    upload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // Preview do trabalho
            const reader = new FileReader();
            reader.onload = (e) => {
                if (file.type.startsWith('image/')) {
                    placeholder.innerHTML = `<img src="${e.target.result}" alt="Trabalho" style="width: 100%; height: 100%; object-fit: cover;">`;
                } else if (file.type.startsWith('video/')) {
                    placeholder.innerHTML = `<video src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;"></video>`;
                }
            };
            reader.readAsDataURL(file);
            
            // Aqui você pode implementar upload para o servidor
            console.log('Arquivo de trabalho selecionado:', file);
        }
    });
});

// Botão Cancelar
const cancelBtn = document.querySelector('.btn-cancel');
if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja cancelar as alterações?')) {
            window.location.href = 'perfil-profissional-view.html';
        }
    });
}

// Botão Salvar
const saveBtn = document.querySelector('.btn-save');
if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
        const name = profileNameInput ? profileNameInput.value.trim() : '';
        
        // Validar nome
        if (!name || name.length < 3) {
            alert('Por favor, insira um nome válido (mínimo 3 caracteres).');
            if (profileNameInput) profileNameInput.focus();
            return;
        }

        // Desabilitar botão durante o salvamento
        saveBtn.disabled = true;
        saveBtn.textContent = 'Salvando...';

        try {
            // Preparar dados para atualização
            const updatedData = {
                nome: name
            };

            console.log('Atualizando dados do usuário:', updatedData);

            // Atualizar perfil
            const response = await ProfileService.updateUser(userId, updatedData);
            
            console.log('Perfil atualizado com sucesso:', response);

            // Mostrar mensagem de sucesso
            alert('Perfil atualizado com sucesso!');
            
            // Redirecionar para visualização
            window.location.href = 'perfil-profissional-view.html';
            
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            alert('Erro ao atualizar perfil: ' + (error.message || 'Tente novamente.'));
            
            // Reabilitar botão
            saveBtn.disabled = false;
            saveBtn.textContent = 'Salvar alterações';
        }
    });
}
