document.addEventListener('DOMContentLoaded', async () => {
  if (!window.AuthService || !window.ApiService) return;

  const authButtons = document.querySelectorAll('.auth-buttons');
  const profileMenus = document.querySelectorAll('.profile-menu');

  // helpers
  const show = (nodes) => nodes.forEach(n => (n.style.display = ''));
  const hide = (nodes) => nodes.forEach(n => (n.style.display = 'none'));

  // Se não estiver autenticado
  if (!AuthService.isAuthenticated()) {
    show(authButtons);
    hide(profileMenus);
    return;
  }

  // Está autenticado
  hide(authButtons);
  show(profileMenus);

  let userData = AuthService.getUserData() || null;

  // Se não tem userData completo, busca no backend
  if ((!userData || !userData.id) && window.ProfileService) {
    try {
      userData = await ProfileService.getMyProfile();
      if (userData) ApiService.setUserData(userData);
    } catch (e) {
      console.warn('Não foi possível carregar /usuarios/me para menu:', e);
    }
  }

  const fotoPerfilUrl = userData?.fotoPerfilUrl;

  // Avatar: atualiza qualquer elemento marcado com data-profile-avatar
  document.querySelectorAll('[data-profile-avatar]').forEach((target) => {
    if (!fotoPerfilUrl) return;
    target.innerHTML = `<img src="${fotoPerfilUrl}" alt="Foto de perfil">`;
  });

  // Links por role (PRESTADOR/CONTRATANTE)
  const tipoUsuario = String(userData?.tipoUsuario || userData?.tipo || '').toUpperCase();
  document.querySelectorAll('[data-profile-dropdown]').forEach((dropdown) => {
    dropdown.querySelectorAll('[data-role="prestador"]').forEach((el) => {
      el.style.display = tipoUsuario.includes('PRESTADOR') ? 'flex' : 'none';
    });
    dropdown.querySelectorAll('[data-role="contratante"]').forEach((el) => {
      el.style.display = tipoUsuario.includes('CONTRATANTE') ? 'flex' : 'none';
    });
  });

  // Logout
  document.querySelectorAll('[data-action="logout"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Tem certeza que deseja sair?')) AuthService.logout();
    });
  });
});
