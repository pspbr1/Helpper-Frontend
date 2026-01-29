document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  if (window.AuthService?.isAuthenticated?.()) {
    window.location.href = 'lobby.html';
    return;
  }

  // Toggle senha
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';

      btn.classList.toggle('fa-eye', !isPassword);
      btn.classList.toggle('fa-eye-slash', isPassword);
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = (document.getElementById('email')?.value || '').trim();
    const senha = document.getElementById('senha')?.value || '';
    const submitButton = loginForm.querySelector('.btn-entrar');

    if (!window.HelpperUtils?.validarEmail?.(email)) return alert('Por favor, digite um email válido.');
    if (!senha) return alert('Por favor, digite sua senha.');

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Entrando...';
    }

    try {
      const response = await AuthService.login(email, senha);
      const userInfo = response?.usuario || AuthService.getUserData() || {};
      const tipoUsuario = userInfo.tipoUsuario || userInfo.tipo || userInfo.role;

      AuthService.redirectAfterAuth(tipoUsuario, false);
    } catch (error) {
      console.error(error);
      alert(error?.message || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Entrar';
      }
    }
  });

  // Social placeholders
  document.querySelector('.btn-google')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Login com Google será implementado em breve!');
  });

  document.querySelector('.btn-facebook')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Login com Facebook será implementado em breve!');
  });
});
