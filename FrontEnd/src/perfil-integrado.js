const profileAvatar = document.getElementById('profileAvatar');
const photoInput = document.getElementById('photoInput');
const photoAction = document.getElementById('photoAction');
const editToggle = document.getElementById('editToggle');
const profileForm = document.getElementById('profileForm');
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

let userData = null;
let userId = null;

const extrasStorageKey = (id) => `helpper-profile-extras-${id}`;

function setViewMode(isEditing) {
    if (isEditing) {
        profileForm.classList.add('active');
        profileView.classList.add('hidden');
        editStatus.textContent = 'Editando';
        editToggle.innerHTML = '<i class="fa-solid fa-eye"></i> Visualizar perfil';
    } else {
        profileForm.classList.remove('active');
        profileView.classList.remove('hidden');
        editStatus.textContent = 'Visualização';
        editToggle.innerHTML = '<i class="fa-solid fa-pen"></i> Editar perfil';
    }
}

function updateViewFields(data, extras = {}) {
    const nome = data?.nome || 'Não informado';
    const cpf = data?.cpf ? formatCPF(data.cpf) : 'Não informado';
    const email = data?.email || 'Não informado';

    viewNome.textContent = nome;
    viewCpf.textContent = cpf;
    viewEmail.textContent = email;
    viewTelefone.textContent = extras.telefone ? formatPhone(extras.telefone) : 'Não informado';
    viewEndereco.textContent = extras.endereco || 'Não informado';
    viewNascimento.textContent = extras.dataNascimento || 'Não informado';

    profileName.textContent = nome;
    profileRole.textContent = data?.tipoUsuario ? `Perfil ${data.tipoUsuario.toLowerCase()}` : 'Perfil';
    profileEmail.textContent = email;
}

function loadExtras(id) {
    try {
        const raw = localStorage.getItem(extrasStorageKey(id));
        return raw ? JSON.parse(raw) : {};
    } catch (error) {
        console.warn('Não foi possível ler dados adicionais do perfil.', error);
        return {};
    }
}

function saveExtras(id, extras) {
    localStorage.setItem(extrasStorageKey(id), JSON.stringify(extras));
}

function setAvatar(url) {
    if (url) {
        profileAvatar.innerHTML = `<img src="${url}" alt="Foto de perfil">`;
    } else {
        profileAvatar.innerHTML = '<i class="fa-solid fa-user"></i>';
    }
}

function bindMasks() {
    cpfInput.addEventListener('input', (event) => {
        let value = event.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        event.target.value = value;
    });

    telefoneInput.addEventListener('input', (event) => {
        let value = event.target.value.replace(/\D/g, '');
        if (value.length > 2) {
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
        }
        if (value.length > 10) {
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
        } else {
            value = value.replace(/(\d{4})(\d)/, '$1-$2');
        }
        event.target.value = value;
    });
}

function validateRequiredFields() {
    const name = nameInput.value.trim();
    const cpf = cpfInput.value.trim();
    const email = emailInput.value.trim();

    if (!name || name.length < 3) {
        alert('Por favor, insira um nome válido (mínimo 3 caracteres).');
        nameInput.focus();
        return false;
    }

    if (!cpf || !validarCPF(cpf)) {
        alert('Por favor, insira um CPF válido.');
        cpfInput.focus();
        return false;
    }

    if (!email || !validarEmail(email)) {
        alert('Por favor, insira um e-mail válido.');
        emailInput.focus();
        return false;
    }

    return true;
}

async function initProfile() {
    if (!AuthService.isAuthenticated()) {
        alert('Você precisa estar logado para acessar seu perfil.');
        window.location.href = 'login.html';
        return;
    }

    try {
        userData = await ProfileService.getMyProfile();
        userId = userData.id;

        const extras = loadExtras(userId);

        nameInput.value = userData.nome || '';
        cpfInput.value = userData.cpf ? formatCPF(userData.cpf) : '';
        emailInput.value = userData.email || '';

        telefoneInput.value = extras.telefone ? formatPhone(extras.telefone) : '';
        enderecoInput.value = extras.endereco || '';
        dataNascimentoInput.value = extras.dataNascimento || '';

        updateViewFields(userData, extras);
        setAvatar(userData.fotoPerfilUrl);
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        alert('Não foi possível carregar seu perfil. Tente novamente mais tarde.');
    }
}

if (photoAction) {
    photoAction.addEventListener('click', () => {
        photoInput.click();
    });
}

if (photoInput) {
    photoInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file || !userId) {
            return;
        }

        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            alert('Por favor, selecione apenas arquivos de imagem (PNG, JPG ou JPEG).');
            return;
        }

        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            alert('O arquivo é muito grande. O tamanho máximo permitido é 5MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            setAvatar(e.target.result);
        };
        reader.readAsDataURL(file);

        try {
            await ProfileService.uploadProfilePhoto(userId, file);
            alert('Foto de perfil atualizada com sucesso!');
        } catch (error) {
            console.error('Erro ao fazer upload da foto:', error);
            alert('Erro ao fazer upload da foto. Tente novamente.');
        }
    });
}

if (editToggle) {
    editToggle.addEventListener('click', () => {
        const isEditing = !profileForm.classList.contains('active');
        setViewMode(isEditing);
    });
}

if (cancelButton) {
    cancelButton.addEventListener('click', () => {
        if (!userData) {
            return;
        }
        nameInput.value = userData.nome || '';
        cpfInput.value = userData.cpf ? formatCPF(userData.cpf) : '';
        emailInput.value = userData.email || '';

        const extras = loadExtras(userId);
        telefoneInput.value = extras.telefone ? formatPhone(extras.telefone) : '';
        enderecoInput.value = extras.endereco || '';
        dataNascimentoInput.value = extras.dataNascimento || '';

        setViewMode(false);
    });
}

if (profileForm) {
    profileForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!validateRequiredFields()) {
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = 'Salvando...';

        const payload = {
            nome: nameInput.value.trim(),
            cpf: cpfInput.value.replace(/\D/g, ''),
            email: emailInput.value.trim()
        };

        const extras = {
            telefone: telefoneInput.value.replace(/\D/g, ''),
            endereco: enderecoInput.value.trim(),
            dataNascimento: dataNascimentoInput.value
        };

        try {
            const updated = await ProfileService.updateUser(userId, payload);
            userData = { ...userData, ...updated };
            saveExtras(userId, extras);
            updateViewFields(userData, extras);
            setViewMode(false);
            alert('Perfil atualizado com sucesso!');
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            alert('Não foi possível atualizar o perfil. Verifique os dados e tente novamente.');
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = 'Salvar alterações';
        }
    });
}

window.toggleProfileEditMode = (shouldEdit = true) => {
    setViewMode(shouldEdit);
    if (shouldEdit) {
        profileForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

function formatCPF(cpf) {
    if (!cpf) return '';
    const digits = cpf.replace(/\D/g, '');
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function formatPhone(phone) {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 11) {
        return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    if (digits.length === 10) {
        return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return digits;
}

function validarCPF(cpf) {
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cleanCpf)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i += 1) {
        sum += parseInt(cleanCpf.charAt(i), 10) * (10 - i);
    }
    let rest = (sum * 10) % 11;
    if (rest === 10) rest = 0;
    if (rest !== parseInt(cleanCpf.charAt(9), 10)) return false;

    sum = 0;
    for (let i = 0; i < 10; i += 1) {
        sum += parseInt(cleanCpf.charAt(i), 10) * (11 - i);
    }
    rest = (sum * 10) % 11;
    if (rest === 10) rest = 0;
    return rest === parseInt(cleanCpf.charAt(10), 10);
}

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

bindMasks();
initProfile();
setViewMode(false);

if (window.location.hash === '#editar') {
    window.toggleProfileEditMode(true);
}
