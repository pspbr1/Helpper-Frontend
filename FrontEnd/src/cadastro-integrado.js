document.addEventListener('DOMContentLoaded', () => {
  const cadastroForm = document.getElementById('cadastroForm');
  if (!cadastroForm) return;

  // Tabs de tipo de usuário
  const tabButtons = document.querySelectorAll('.tab-btn');
  const userTypeInput = document.getElementById('userType');
  const prestadorFields = document.getElementById('prestador-fields');

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      tabButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      if (userTypeInput) userTypeInput.value = button.dataset.type || 'CONTRATANTE';
      // Mostrar campos do prestador
      if (prestadorFields) {
        prestadorFields.style.display = (button.dataset.type || 'CONTRATANTE') === 'PRESTADOR' ? 'block' : 'none';
      }
    });
  });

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

  // Máscaras
  const cpfInput = document.getElementById('cpf');
  if (cpfInput) {
    cpfInput.type = 'text';
    cpfInput.addEventListener('input', (e) => {
      e.target.value = HelpperUtils.normalizeCpfMasked(e.target.value);
    });
  }

  const telefoneInput = document.getElementById('telefone');
  if (telefoneInput) {
    telefoneInput.type = 'text';
    telefoneInput.addEventListener('input', (e) => {
      e.target.value = HelpperUtils.normalizePhoneMasked(e.target.value);
    });
  }

  // Validação simples de e-mail (visual)
  const emailInput = document.getElementById('email');
  if (emailInput) {
    emailInput.addEventListener('blur', () => {
      const email = emailInput.value.trim();
      emailInput.style.borderColor = HelpperUtils.validarEmail(email) ? '#28a745' : '#dc3545';
    });
  }

  cadastroForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = (document.getElementById('nome')?.value || '').trim();
    const email = (document.getElementById('email')?.value || '').trim();
    const cpfMasked = (document.getElementById('cpf')?.value || '').trim();
    const telefoneMasked = (document.getElementById('telefone')?.value || '').trim();
    const dataNascimento = document.getElementById('dataNascimento')?.value || '';
    const senha = document.getElementById('senha')?.value || '';
    const confirmarSenha = document.getElementById('confirmar-senha')?.value || '';
    const terms = !!document.getElementById('terms')?.checked;
    const userType = document.getElementById('userType')?.value || 'CONTRATANTE';

    const submitButton = cadastroForm.querySelector('.btn-cadastrar');

    // Validações
    if (!nome || nome.length < 3) return alert('Nome completo (mínimo 3 caracteres).');
    if (!HelpperUtils.validarEmail(email)) return alert('Email inválido.');

    const cpfRaw = cpfMasked.replace(/\D/g, '').slice(0, 11);
    if (!cpfRaw || cpfRaw.length !== 11 || !HelpperUtils.validarCPF(cpfRaw)) return alert('CPF inválido.');

    const telRaw = telefoneMasked.replace(/\D/g, '').slice(0, 11);
    if (!telRaw || telRaw.length < 10) return alert('Telefone inválido.');

    if (!dataNascimento || !HelpperUtils.validarDataNascimento(dataNascimento)) {
      return alert('Data de nascimento inválida (mínimo 18 anos).');
    }

    if (senha.length < 6) return alert('Senha mínima: 6 caracteres.');
    if (senha !== confirmarSenha) return alert('Senhas não coincidem.');
    if (!terms) return alert('Aceite os termos.');

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Cadastrando...';
    }

    try {
      // DTO do seu backend (conforme seu próprio arquivo)
      const servicos = [];
      document.querySelectorAll('input[name="servico"]:checked').forEach((c) => servicos.push(c.value));

      const registerData = {
        nome,
        email,
        senha,
        confirmarSenha,
        termosAceitos: terms,
        tipo: userType, // CONTRATANTE | PRESTADOR
        cpf: cpfRaw,
        biografia: (document.getElementById('biografia')?.value || '').trim(),
        servicos: servicos
      };

      await AuthService.register(registerData);

      alert('Cadastro realizado com sucesso!');
      AuthService.redirectAfterAuth(userType, true);
    } catch (error) {
      console.error(error);
      alert(error?.message || 'Erro no cadastro.');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Cadastrar';
      }
    }
  });

  // Social placeholders
  document.querySelector('.btn-google')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Google será implementado em breve!');
  });

  document.querySelector('.btn-facebook')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Facebook será implementado em breve!');
  });
});
