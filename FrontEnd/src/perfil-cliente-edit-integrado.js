document.addEventListener('DOMContentLoaded', async () => {
  const nameInput = document.getElementById('nameInput');
  const cpfInput = document.getElementById('cpf');
  const telefoneInput = document.getElementById('telefone');
  const emailInput = document.getElementById('email');
  const dataNascimentoInput = document.getElementById('dataNascimento');

  const profilePhoto = document.getElementById('profilePhoto');
  const photoInput = document.getElementById('photoInput');
  const displayName = document.getElementById('displayName');

  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');

  if (!nameInput || !cpfInput || !saveBtn) return;

  if (!ApiService.isAuthenticated()) {
    alert('Você precisa estar logado para acessar esta página.');
    window.location.href = 'login.html';
    return;
  }

  let userId = null;

  const formatCPF = (cpf) => {
    const digits = String(cpf || '').replace(/\D/g, '').slice(0, 11);
    if (digits.length !== 11) return digits;
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatPhone = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '').slice(0, 11);
    if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return digits;
  };

  // máscaras
  cpfInput.type = 'text';
  cpfInput.addEventListener('input', (e) => (e.target.value = HelpperUtils.normalizeCpfMasked(e.target.value)));
  telefoneInput?.addEventListener('input', (e) => (e.target.value = HelpperUtils.normalizePhoneMasked(e.target.value)));

  // carregar dados
  try {
    const userData = await ProfileService.getMyProfile();
    userId = userData.id;

    nameInput.value = userData.nome || '';
    if (displayName) displayName.textContent = userData.nome || 'Seu Nome';

    cpfInput.value = userData.cpf ? formatCPF(userData.cpf) : '';
    if (telefoneInput) telefoneInput.value = userData.telefone ? formatPhone(userData.telefone) : '';
    if (emailInput) emailInput.value = userData.email || '';
    if (dataNascimentoInput) dataNascimentoInput.value = userData.dataNascimento || '';

    if (userData.fotoPerfilUrl && profilePhoto) {
      profilePhoto.innerHTML = `<img src="${userData.fotoPerfilUrl}" alt="Foto de perfil">`;
    }
  } catch (e) {
    console.error(e);
    alert('Erro ao carregar dados do perfil.');
  }

  // upload foto
  profilePhoto?.addEventListener('click', () => photoInput?.click());
  photoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) return alert('Selecione PNG/JPG/JPEG.');

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) return alert('Máximo 5MB.');

    const reader = new FileReader();
    reader.onload = (ev) => {
      if (profilePhoto) profilePhoto.innerHTML = `<img src="${ev.target.result}" alt="Foto de perfil">`;
    };
    reader.readAsDataURL(file);

    try {
      await ProfileService.uploadProfilePhoto(userId, file);
      alert('Foto atualizada!');
    } catch (err) {
      console.error(err);
      alert(err?.message || 'Erro ao enviar foto.');
    }
  });

  nameInput.addEventListener('input', (e) => {
    const value = e.target.value.replace(/[^a-zA-ZÀ-ÿ\s]/g, '');
    e.target.value = value;
    if (displayName) displayName.textContent = value || 'Seu Nome';
  });

  cancelBtn?.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja cancelar as alterações?')) {
      window.location.href = 'perfil-cliente-view.html';
    }
  });

  saveBtn.addEventListener('click', async () => {
    const nome = nameInput.value.trim();
    const cpfRaw = cpfInput.value.replace(/\D/g, '').slice(0, 11);
    const telefoneRaw = (telefoneInput?.value || '').replace(/\D/g, '').slice(0, 11);
    const email = (emailInput?.value || '').trim();
    const dataNascimento = dataNascimentoInput?.value || '';

    if (!userId) return;

    if (!nome || nome.length < 3) return alert('Nome inválido.');
    if (!cpfRaw || cpfRaw.length !== 11 || !HelpperUtils.validarCPF(cpfRaw)) return alert('CPF inválido.');
    if (!telefoneRaw || telefoneRaw.length < 10) return alert('Telefone inválido.');
    if (!HelpperUtils.validarEmail(email)) return alert('Email inválido.');
    if (!dataNascimento || !HelpperUtils.validarDataNascimento(dataNascimento)) {
      return alert('Data de nascimento inválida (mínimo 18 anos).');
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Salvando...';

    try {
      await ProfileService.updateUser(userId, { nome, email, cpf: cpfRaw, telefone: telefoneRaw, dataNascimento });
      alert('Perfil atualizado!');
      window.location.href = 'perfil-cliente-view.html';
    } catch (err) {
      console.error(err);
      alert(err?.message || 'Erro ao atualizar perfil.');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Salvar alterações';
    }
  });
});
