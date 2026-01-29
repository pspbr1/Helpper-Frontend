document.addEventListener('DOMContentLoaded', () => {
  const profileForm = document.getElementById('profileForm');
  if (!profileForm) return;

  if (!ApiService.isAuthenticated()) {
    alert('Você precisa estar logado para acessar seu perfil.');
    window.location.href = 'login.html';
    return;
  }

  // Elementos (mantendo seus IDs)
  const profileAvatar = document.getElementById('profileAvatar');
  const photoInput = document.getElementById('photoInput');
  const photoAction = document.getElementById('photoAction');

  const editToggle = document.getElementById('editToggle');
  const profileView = document.getElementById('profileView');
  const editStatus = document.getElementById('editStatus');

  const saveButton = document.getElementById('saveButton');
  const cancelButton = document.getElementById('cancelButton');

  const nameInput = document.getElementById('nameInput');
  const cpfInput = document.getElementById('cpfInput');
  const emailInput = document.getElementById('emailInput');
  const telefoneInput = document.getElementById('telefoneInput');
  const enderecoInput = document.getElementById('enderecoInput');
  const dataNascimentoInput = document.getElementById('dataNascimentoInput');

  const viewNome = document.getElementById('viewNome');
  const viewCpf = document.getElementById('viewCpf');
  const viewEmail = document.getElementById('viewEmail');
  const viewTelefone = document.getElementById('viewTelefone');
  const viewEndereco = document.getElementById('viewEndereco');
  const viewNascimento = document.getElementById('viewNascimento');

  const profileName = document.getElementById('profileName');
  const profileRole = document.getElementById('profileRole');
  const profileEmail = document.getElementById('profileEmail');

  if (cpfInput) cpfInput.type = 'text';
  if (telefoneInput) telefoneInput.type = 'text';

  const extrasStorageKey = (id) => `helpper-profile-extras-${id}`;

  const loadExtras = (id) => {
    try {
      const raw = localStorage.getItem(extrasStorageKey(id));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const saveExtras = (id, extras) => {
    localStorage.setItem(extrasStorageKey(id), JSON.stringify(extras));
  };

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

  const setAvatar = (url) => {
    // deprecated: replaced by loadAvatar for token/CORS-safe loading
    loadAvatar(url);
  };

  async function loadAvatar(url) {
    if (!profileAvatar) return;
    // show fallback first
    profileAvatar.innerHTML = '<div class="avatar-fallback"><i class="fa-solid fa-user"></i></div>';

    if (!url) return;

    try {
      // try fetch with auth if token present
      const headers = {};
      const token = ApiService.getToken ? ApiService.getToken() : localStorage.getItem('authToken');
      if (token) headers.Authorization = `Bearer ${token}`;

      const resp = await fetch(url, { headers });
      if (!resp.ok) throw new Error('Imagem não disponível');

      const blob = await resp.blob();
      const objectUrl = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = objectUrl;
      img.alt = 'Foto de perfil';
      img.onload = () => {
        // replace fallback with image
        profileAvatar.innerHTML = '';
        profileAvatar.appendChild(img);
        // revoke after a minute
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
      };
      img.onerror = () => {
        profileAvatar.innerHTML = '<div class="avatar-fallback"><i class="fa-solid fa-user"></i></div>';
      };
    } catch (err) {
      profileAvatar.innerHTML = '<div class="avatar-fallback"><i class="fa-solid fa-user"></i></div>';
    }
  }

  const setViewMode = (isEditing) => {
    if (isEditing) {
      profileForm.classList.add('active');
      profileView?.classList.add('hidden');
      if (editStatus) editStatus.textContent = 'Editando';
      if (editToggle) editToggle.innerHTML = '<i class="fa-solid fa-eye"></i> Visualizar perfil';
    } else {
      profileForm.classList.remove('active');
      profileView?.classList.remove('hidden');
      if (editStatus) editStatus.textContent = 'Visualização';
      if (editToggle) editToggle.innerHTML = '<i class="fa-solid fa-pen"></i> Editar perfil';
    }
  };

  const updateViewFields = (data, extras = {}) => {
    const nome = data?.nome || 'Não informado';
    const cpf = data?.cpf ? formatCPF(data.cpf) : 'Não informado';
    const email = data?.email || 'Não informado';

    if (viewNome) viewNome.textContent = nome;
    if (viewCpf) viewCpf.textContent = cpf;
    if (viewEmail) viewEmail.textContent = email;

    if (viewTelefone) viewTelefone.textContent = extras.telefone ? formatPhone(extras.telefone) : 'Não informado';
    if (viewEndereco) viewEndereco.textContent = extras.endereco || 'Não informado';
    if (viewNascimento) viewNascimento.textContent = extras.dataNascimento || 'Não informado';

    if (profileName) profileName.textContent = nome;
    if (profileEmail) profileEmail.textContent = email;

    const tipo = data?.tipoUsuario || data?.tipo;
    if (profileRole) profileRole.textContent = tipo ? `Perfil ${String(tipo).toLowerCase()}` : 'Perfil';
  };

  // Máscaras
  cpfInput?.addEventListener('input', (e) => (e.target.value = HelpperUtils.normalizeCpfMasked(e.target.value)));
  telefoneInput?.addEventListener('input', (e) => (e.target.value = HelpperUtils.normalizePhoneMasked(e.target.value)));

  let userData = null;
  let userId = null;

  async function init() {
    userData = await ProfileService.getMyProfile();
    userId = userData?.id;

    const extras = userId ? loadExtras(userId) : {};

    if (nameInput) nameInput.value = userData?.nome || '';
    if (cpfInput) cpfInput.value = userData?.cpf ? formatCPF(userData.cpf) : '';
    if (emailInput) emailInput.value = userData?.email || '';

    if (telefoneInput) telefoneInput.value = extras.telefone ? formatPhone(extras.telefone) : '';
    if (enderecoInput) enderecoInput.value = extras.endereco || '';
    if (dataNascimentoInput) dataNascimentoInput.value = extras.dataNascimento || '';

    updateViewFields(userData, extras);
    setAvatar(userData?.fotoPerfilUrl);

    setViewMode(false);

    if (window.location.hash === '#editar') {
      setViewMode(true);
      profileForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  editToggle?.addEventListener('click', () => {
    const isEditing = !profileForm.classList.contains('active');
    setViewMode(isEditing);
  });

  cancelButton?.addEventListener('click', () => {
    if (!userData || !userId) return;
    const extras = loadExtras(userId);

    if (nameInput) nameInput.value = userData.nome || '';
    if (cpfInput) cpfInput.value = userData.cpf ? formatCPF(userData.cpf) : '';
    if (emailInput) emailInput.value = userData.email || '';

    if (telefoneInput) telefoneInput.value = extras.telefone ? formatPhone(extras.telefone) : '';
    if (enderecoInput) enderecoInput.value = extras.endereco || '';
    if (dataNascimentoInput) dataNascimentoInput.value = extras.dataNascimento || '';

    setViewMode(false);
  });

  photoAction?.addEventListener('click', () => photoInput?.click());

  photoInput?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file || !userId) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) return alert('Selecione PNG/JPG/JPEG.');

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) return alert('Máximo 5MB.');

    // preview
    const reader = new FileReader();
    reader.onload = (e) => setAvatar(e.target.result);
    reader.readAsDataURL(file);

    try {
      await ProfileService.uploadProfilePhoto(userId, file);
      alert('Foto atualizada!');
    } catch (e) {
      console.error(e);
      alert(e?.message || 'Erro ao enviar foto.');
    }
  });

  profileForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!userId) return;

    const nome = (nameInput?.value || '').trim();
    const cpfRaw = (cpfInput?.value || '').replace(/\D/g, '').slice(0, 11);
    const email = (emailInput?.value || '').trim();

    if (!nome || nome.length < 3) return alert('Nome inválido.');
    if (!cpfRaw || cpfRaw.length !== 11 || !HelpperUtils.validarCPF(cpfRaw)) return alert('CPF inválido.');
    if (!HelpperUtils.validarEmail(email)) return alert('Email inválido.');

    const extras = {
      telefone: (telefoneInput?.value || '').replace(/\D/g, '').slice(0, 11),
      endereco: (enderecoInput?.value || '').trim(),
      dataNascimento: dataNascimentoInput?.value || ''
    };

    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = 'Salvando...';
    }

    try {
      const updated = await ProfileService.updateUser(userId, { nome, cpf: cpfRaw, email });
      userData = { ...userData, ...updated };

      saveExtras(userId, extras);
      updateViewFields(userData, extras);
      setViewMode(false);

      alert('Perfil atualizado!');
    } catch (e) {
      console.error(e);
      alert(e?.message || 'Erro ao atualizar.');
    } finally {
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.textContent = 'Salvar alterações';
      }
    }
  });

  init().catch((e) => {
    console.error(e);
    alert('Não foi possível carregar seu perfil.');
  });
});
