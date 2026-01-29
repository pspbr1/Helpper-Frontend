document.addEventListener('DOMContentLoaded', async () => {
  const profilePhoto = document.getElementById('profile-image');
  const photoUpload = document.getElementById('photo-upload');
  const profileNameInput = document.getElementById('profile-name-input');

  const cancelBtn = document.querySelector('.btn-cancel');
  const saveBtn = document.querySelector('.btn-save');

  if (!profileNameInput || !saveBtn) return;

  if (!ApiService.isAuthenticated()) {
    alert('Você precisa estar logado para acessar esta página.');
    window.location.href = 'login.html';
    return;
  }

  let userId = null;

  try {
    const userData = await ProfileService.getMyProfile();
    userId = userData.id;

    profileNameInput.value = userData.nome || '';
    if (userData.fotoPerfilUrl && profilePhoto) profilePhoto.src = userData.fotoPerfilUrl;
  } catch (e) {
    console.error(e);
    alert('Erro ao carregar dados do perfil.');
  }

  // Upload foto
  if (profilePhoto && photoUpload) {
    profilePhoto.parentElement?.addEventListener('click', () => photoUpload.click());

    photoUpload.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !userId) return;

      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validTypes.includes(file.type)) return alert('Selecione PNG/JPG/JPEG.');

      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) return alert('Máximo 5MB.');

      const reader = new FileReader();
      reader.onload = (ev) => {
        profilePhoto.src = ev.target.result;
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
  }

  // Upload trabalhos (preview apenas)
  document.querySelectorAll('.work-upload').forEach((upload) => {
    const placeholder = upload.parentElement;
    placeholder?.addEventListener('click', () => upload.click());

    upload.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        if (!placeholder) return;

        if (file.type.startsWith('image/')) {
          placeholder.innerHTML = `<img src="${ev.target.result}" alt="Trabalho">`;
        } else if (file.type.startsWith('video/')) {
          placeholder.innerHTML = `<video controls src="${ev.target.result}"></video>`;
        }
      };
      reader.readAsDataURL(file);
    });
  });

  cancelBtn?.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja cancelar as alterações?')) {
      window.location.href = 'perfil-profissional-view.html';
    }
  });

  saveBtn.addEventListener('click', async () => {
    const nome = profileNameInput.value.trim();
    if (!nome || nome.length < 3) return alert('Nome inválido.');
    if (!userId) return;

    saveBtn.disabled = true;
    saveBtn.textContent = 'Salvando...';

    try {
      await ProfileService.updateUser(userId, { nome });
      alert('Perfil atualizado!');
      window.location.href = 'perfil-profissional-view.html';
    } catch (err) {
      console.error(err);
      alert(err?.message || 'Erro ao atualizar perfil.');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Salvar alterações';
    }
  });
});
