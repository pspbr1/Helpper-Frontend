document.addEventListener('DOMContentLoaded', async () => {
    if (!window.AuthService || !window.ApiService) {
        return;
    }

    const avatarTargets = document.querySelectorAll('[data-profile-avatar]');
    const dropdowns = document.querySelectorAll('[data-profile-dropdown]');
    const editLinks = document.querySelectorAll('[data-action="edit-profile"]');
    const logoutLinks = document.querySelectorAll('[data-action="logout"]');

    let userData = AuthService.getUserData() || {};

    if (AuthService.isAuthenticated() && (!userData || !userData.id)) {
        try {
            if (window.ProfileService) {
                userData = await ProfileService.getMyProfile();
            }
        } catch (error) {
            console.warn('Não foi possível carregar dados do usuário para o menu.', error);
        }
    }

    const fotoPerfilUrl = userData?.fotoPerfilUrl;
    if (fotoPerfilUrl) {
        avatarTargets.forEach((target) => {
            target.innerHTML = `<img src="${fotoPerfilUrl}" alt="Foto de perfil">`;
        });
    }

    const tipoUsuario = (userData?.tipoUsuario || '').toUpperCase();
    dropdowns.forEach((dropdown) => {
        const prestadorLinks = dropdown.querySelectorAll('[data-role="prestador"]');
        const contratanteLinks = dropdown.querySelectorAll('[data-role="contratante"]');

        prestadorLinks.forEach((link) => {
            link.style.display = !tipoUsuario || tipoUsuario.includes('PRESTADOR') ? 'flex' : 'none';
        });

        contratanteLinks.forEach((link) => {
            link.style.display = !tipoUsuario || tipoUsuario.includes('CONTRATANTE') ? 'flex' : 'none';
        });
    });

    editLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            if (window.toggleProfileEditMode) {
                event.preventDefault();
                window.toggleProfileEditMode(true);
            }
        });
    });

    logoutLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            if (confirm('Tem certeza que deseja sair?')) {
                AuthService.logout();
            }
        });
    });
});
