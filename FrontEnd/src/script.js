$(document).ready(function () {
  // ==============================
  // AUTH GLOBAL
  // ==============================
  async function checarLogin() {
    const token = localStorage.getItem('authToken');
    if (!token) {
      mostrarNaoLogado();
      return;
    }

    const baseUrl = (window.API_CONFIG && window.API_CONFIG.BASE_URL)
      ? window.API_CONFIG.BASE_URL
      : 'http://localhost:8080/api';

    const meEndpoint = (window.API_CONFIG?.ENDPOINTS?.USUARIOS_ME || '/usuarios/me');
    const url = `${baseUrl}${meEndpoint}`;

    try {
      const resp = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
      if (!resp.ok) throw new Error('Não autorizado');

      const userData = await resp.json();
      localStorage.setItem('userData', JSON.stringify(userData));

      // CHAMAR FUNÇÃO PARA ATUALIZAR MENU EM TODAS AS PÁGINAS
      atualizarMenuUsuario(userData);
    } catch (e) {
      console.error('Erro ao verificar login:', e);
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      mostrarNaoLogado();
    }
  }

  // NOVA FUNÇÃO PARA ATUALIZAR MENU EM TODAS AS PÁGINAS
  function atualizarMenuUsuario(userData) {
    const username = userData.nome || userData.email || 'Usuário';
    
    // 1. Alternar visibilidade dos botões/auth
    $('.auth-buttons').hide();
    $('.profile-menu').show();
    
    // 2. Atualizar texto do menu de perfil
    $('.profile-btn span').text(username);
    
    // 3. Atualizar avatar se houver foto
    const fotoPerfilUrl = userData?.fotoPerfilUrl;
    if (fotoPerfilUrl) {
      $('.profile-icon').each(function() {
        const $icon = $(this);
        $icon.html(`<img src="${fotoPerfilUrl}" alt="Foto de perfil">`);
      });
    }
    
    // 4. Atualizar links baseados no tipo de usuário
    const tipoUsuario = String(userData?.tipoUsuario || userData?.tipo || '').toUpperCase();
    $('[data-profile-dropdown]').each(function() {
      const $dropdown = $(this);
      $dropdown.find('[data-role="prestador"]').toggle(tipoUsuario.includes('PRESTADOR'));
      $dropdown.find('[data-role="contratante"]').toggle(tipoUsuario.includes('CONTRATANTE'));
    });
    
    // 5. Habilitar botões de contratação
    $('.hire-button, .save-profile-btn').prop('disabled', false);
  }

  function mostrarNaoLogado() {
    $('.auth-buttons').show();
    $('.profile-menu').hide();
    $('.hire-button, .save-profile-btn').prop('disabled', true);
  }

  function mostrarLogado(username) {
    $('.auth-buttons').hide();
    $('.profile-menu').show();

    $('.user-welcome, #profileName, .profile-display-name').text(`Olá, ${username}!`);
    $('#header-user-menu').show();

    $('.hire-button, .save-profile-btn').prop('disabled', false);
    // refresh header avatar and dropdowns when user logs in
    try { populateHeaderAvatar(); } catch (e) { /* ignore */ }
    try { (function(){ $('.profile-dropdown').data('populated', false); /* force repop */ populateProfileDropdowns && populateProfileDropdowns(); })(); } catch (e) { /* ignore */ }
  }

  // Ensure header has a profile-menu element; inject if missing
  function ensureHeaderProfile() {
    const $navbar = $('#navbar');
    if (!$navbar.length) return;
    if ($navbar.find('.profile-menu').length) return;

    const tpl = `
      <div class="profile-menu">
        <button class="profile-btn" id="profile-menu-btn" aria-label="Meu perfil">
          <div class="profile-icon" data-profile-avatar>
            <i class="fa-solid fa-user"></i>
          </div>
        </button>
        <div class="profile-dropdown" id="profile-dropdown" data-profile-dropdown></div>
      </div>`;

    // insert before mobile button if exists, otherwise append
    const $mobileBtn = $navbar.find('#mobile_barras, #mobilebarras').first();
    if ($mobileBtn.length) $mobileBtn.before(tpl);
    else $navbar.append(tpl);

    // attach toggle handlers for newly injected menu
    $navbar.find('.profile-btn').last().on('click', function (e) {
      e.stopPropagation();
      window.location.href = '/pages/perfil.html';
    });

    // close when clicking outside
    $(document).on('click', function () {
      $('.profile-dropdown').removeClass('active');
    });
  }

  // Call ensure once on load
  ensureHeaderProfile();

  window.globalLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    checarLogin();
  };

  // Inicializar verificação de login
  checarLogin();

  // ==============================
  // MOBILE MENU (IDs do seu HTML)
  // ==============================
  (function setupMobileMenu() {
    const btn = $('#mobile_barras').length ? $('#mobile_barras') : $('#mobilebarras');
    const menu = $('#mobile_menu').length ? $('#mobile_menu') : $('#mobilemenu');
    if (!btn.length || !menu.length) return;

    btn.on('click', function () {
      menu.toggleClass('active');
      btn.toggleClass('active');
    });
  })();

  // Populate mobile menu with profile and contextual links (client vs prestador)
  (function populateMobileMenu() {
    const $navList = $('#mobile_nav_list');
    const $mobileMenu = $('#mobile_menu');
    if (!$navList.length || !$mobileMenu.length) return;

    // prevent duplicate insertion
    if ($navList.data('populated')) return;

    const user = window.ApiService && ApiService.getUserData ? ApiService.getUserData() : (localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null);
    const tipo = String(user?.tipoUsuario || user?.tipo || '').toUpperCase();

    // add profile link at top if not present
    if ($navList.find('a[href*="perfil.html"]').length === 0) {
      $navList.prepend(`<li class="nav_item"><a href="/pages/perfil.html" target="_self">Meu perfil</a></li>`);
    }

    // contextual link
    if (tipo.includes('PREST') || tipo === 'PRESTADOR') {
      if ($navList.find('a[href*="servicos.html"]').length === 0) {
        $navList.append(`<li class="nav_item"><a href="/pages/servicos.html" target="_self">Buscar por serviços</a></li>`);
      }
    } else {
      if ($navList.find('a[href*="busca.html"]').length === 0) {
        $navList.append(`<li class="nav_item"><a href="/pages/busca.html" target="_self">Buscar por profissionais</a></li>`);
      }
    }

    $navList.data('populated', true);
  })();

  // Populate profile dropdowns in header with contextual options and logout
  (function populateProfileDropdowns() {
    const user = window.ApiService && ApiService.getUserData ? ApiService.getUserData() : (localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null);
    const tipo = String(user?.tipoUsuario || user?.tipo || '').toUpperCase();

    $('.profile-dropdown').each(function () {
      const $dd = $(this);
      // avoid repopulating
      if ($dd.data('populated')) return;
      $dd.empty();

      // profile link
      $dd.append(`<a href="/pages/perfil.html#editar" class="dropdown-item" data-action="edit-profile">Alterar perfil</a>`);

      if (tipo.includes('PREST') || tipo === 'PRESTADOR') {
        $dd.append(`<a href="/pages/servicos.html" class="dropdown-item">Buscar por serviços</a>`);
        $dd.append(`<a href="/pages/perfil-profissional-edit.html" class="dropdown-item">Editar perfil profissional</a>`);
      } else {
        $dd.append(`<a href="/pages/busca.html" class="dropdown-item">Buscar por profissionais</a>`);
        $dd.append(`<a href="/pages/perfil-cliente-edit.html" class="dropdown-item">Editar perfil cliente</a>`);
      }

      $dd.append(`<a href="#" class="dropdown-item exit" data-action="logout"><i class="fa-solid fa-right-from-bracket"></i> Sair</a>`);
      $dd.data('populated', true);
    });
  })();

  // Header avatar loader (supports token-protected images)
  async function loadHeaderAvatar(url, $el) {
    if (!$el || !$el.length) return;
    $el.html('<i class="fa-solid fa-user"></i>');
    if (!url) return;
    try {
      const headers = {};
      const token = window.ApiService && ApiService.getToken ? ApiService.getToken() : localStorage.getItem('authToken');
      if (token) headers.Authorization = `Bearer ${token}`;
      const resp = await fetch(url, { headers });
      if (!resp.ok) throw new Error('Não foi possível carregar imagem');
      const blob = await resp.blob();
      const objectUrl = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = objectUrl;
      img.alt = 'Avatar';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.style.borderRadius = '50%';
      // replace content
      $el.empty().append(img);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (err) {
      // leave default icon
      console.warn('Header avatar load failed', err);
    }
  }

  // Update header profile icon(s)
  function populateHeaderAvatar() {
    const user = window.ApiService && ApiService.getUserData ? ApiService.getUserData() : (localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null);
    const foto = user?.fotoPerfilUrl || null;
    if (foto) {
      $('.profile-icon').each(function () {
        loadHeaderAvatar(foto, $(this));
      });
    }
  }

  // call once now (after checarLogin may have set userData)
  populateHeaderAvatar();

  // ==============================
  // MODAL: LOCALIZAÇÃO
  // ==============================
  const $locationModal = $('#location-modal');
  $('#header-map-icon').on('click', function () {
    $locationModal.addClass('active');
  });
  $('#close-location-modal').on('click', function () {
    $locationModal.removeClass('active');
  });
  $locationModal.on('click', function (e) {
    if (e.target.id === 'location-modal') $locationModal.removeClass('active');
  });

  $('#location-search-input').on('input', function () {
    const q = String($(this).val() || '').toLowerCase();
    $('.location-item').each(function () {
      const text = String($(this).data('location') || '').toLowerCase();
      $(this).toggle(text.includes(q));
    });
  });

  $('.location-item').on('click', function () {
    const loc = $(this).data('location');
    // Se você tiver algum lugar no HTML pra mostrar isso, aqui é onde setaria.
    // Ex: $('#selected-location').text(loc);
    $('#location-modal').removeClass('active');
  });

  // ==============================
  // MODAL: CONTRATAÇÃO
  // ==============================
  const $hireModal = $('#hire-modal');

  function openHireModal(selected) {
    $('#modal-prof-name').text(selected.name);
    $('#modal-prof-profession').text(selected.profession);
    $('#modal-prof-photo').attr('src', selected.photo);
    $('#modal-prof-rating').text(selected.rating);
    $('#modal-prof-location').text(selected.location);
    $('#modal-prof-stars').html(selected.stars);
    $('#modal-prof-about').text(selected.about || 'Profissional experiente.');

    const worksGrid = $('#modal-prof-works');
    worksGrid.empty();
    (selected.works || []).forEach((workSrc) => {
      worksGrid.append(`<div class="work-item"><img src="${workSrc}" alt="Trabalho"></div>`);
    });

    // Preencher dropdown de endereços do contratante (se houver)
    const userData = window.ApiService && ApiService.getUserData();
    const addressSelect = document.getElementById('hire-address-select');
    if (addressSelect) {
      // limpa opções exceto a primeira
      addressSelect.innerHTML = '<option value="">Selecione um endereço</option>';
      const enderecos = (userData && (userData.enderecos || userData.addresses || userData.addressList)) || [];
      if (!enderecos.length) {
        // Não permitir contratar sem endereço
        alert('Você precisa ter um endereço cadastrado para solicitar um serviço. Vá para seu perfil e adicione um endereço.');
        window.location.href = '/pages/perfil.html#enderecos';
        return;
      }

      enderecos.forEach((addr, idx) => {
        const label = addr.enderecoFormatado || addr.logradouro || `${addr.rua || addr.street || ''} ${addr.cidade || addr.city || ''}`.trim();
        const opt = document.createElement('option');
        opt.value = addr.id || idx;
        opt.text = label || `Endereço ${idx + 1}`;
        addressSelect.appendChild(opt);
      });
    }

    $hireModal.addClass('active');
  }

  function closeHireModal() {
    $hireModal.removeClass('active');
    $('#hire-form')[0]?.reset();
    removeProblemPhotoPreview();
  }

  $('#close-modal').on('click', closeHireModal);
  $('#cancel-hire').on('click', closeHireModal);
  $hireModal.on('click', function (e) {
    if (e.target.id === 'hire-modal') closeHireModal();
  });

  $('.hire-button').on('click', function () {
    const $card = $(this).closest('.professional-card');

    const selected = {
      name: $card.find('.profile-info h3').text(),
      profession: $card.find('.profile-info .profession').text(),
      photo: $card.find('.profile-photo img').attr('src'),
      rating: $card.find('.rating-count').text(),
      location: $card.find('.card-detail span').first().text(),
      stars: $card.find('.rating .stars').html(),
      about: $card.data('about') || 'Profissional experiente.',
      works: $card.data('works') || []
    };

    openHireModal(selected);
  });

  // ==============================
  // UPLOAD FOTO DO PROBLEMA (modal)
  // ==============================
  const problemPhotoInput = document.getElementById('problem-photo');
  const uploadArea = document.getElementById('photo-upload-area');
  const previewContainer = document.getElementById('photo-preview-container');
  const previewImg = document.getElementById('photo-preview');
  const removeBtn = document.getElementById('remove-photo-btn');

  function showProblemPhotoPreview(dataUrl) {
    if (!previewContainer || !previewImg) return;
    previewImg.src = dataUrl;
    previewContainer.style.display = 'block';
  }

  function removeProblemPhotoPreview() {
    if (problemPhotoInput) problemPhotoInput.value = '';
    if (previewImg) previewImg.src = '';
    if (previewContainer) previewContainer.style.display = 'none';
  }

  if (uploadArea && problemPhotoInput) {
    uploadArea.addEventListener('click', () => problemPhotoInput.click());
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      problemPhotoInput.files = e.dataTransfer.files;
      const reader = new FileReader();
      reader.onload = (ev) => showProblemPhotoPreview(ev.target.result);
      reader.readAsDataURL(file);
    });
  }

  if (problemPhotoInput) {
    problemPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => showProblemPhotoPreview(ev.target.result);
      reader.readAsDataURL(file);
    });
  }

  if (removeBtn) removeBtn.addEventListener('click', removeProblemPhotoPreview);

  // Submit do formulário (placeholder)
  $('#hire-form').on('submit', function (e) {
    e.preventDefault();
    // Validações básicas antes de enviar
    const phone = String($('#contact-phone').val() || '');
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) return alert('Telefone inválido. Informe o DDD e número correto.');

    const userData = window.ApiService && ApiService.getUserData();
    const cpf = String(userData?.cpf || userData?.CPF || '');
    if (cpf && window.HelpperUtils && !HelpperUtils.validarCPF(cpf)) return alert('CPF do usuário inválido. Atualize seu perfil.');

    // Se não houver endereço selecionado, bloqueia
    const addressSelect = document.getElementById('hire-address-select');
    if (addressSelect) {
      if (!addressSelect.value) return alert('Selecione um endereço para a execução do serviço.');
    }

    alert('Solicitação enviada! (backend do pedido ainda não integrado)');
    closeHireModal();
  });

  // ==============================
  // Carregamento dinâmico de prestadores
  // ==============================
  async function loadPrestadores() {
    const $grid = $('#professionals-grid');
    if (!$grid.length) return;

    $grid.empty();
    try {
      const url = `${window.API_CONFIG?.BASE_URL || 'http://localhost:8080/api'}${window.API_CONFIG?.ENDPOINTS?.PRESTADORES || '/prestador'}`;
      const resp = await fetch(url, { 
        headers: window.ApiService ? ApiService.getHeaders(true) : {} 
      });
      if (!resp.ok) throw new Error('Erro ao carregar profissionais');
      const data = await resp.json();
      const list = Array.isArray(data) ? data : (data?.content || []);

      if (!list.length) {
        $grid.append('<p>Nenhum profissional encontrado na sua região.</p>');
        return;
      }

      list.forEach((p) => {
        const name = p.nome || p.name || 'Sem nome';
        const profession = (p.servicos && p.servicos.join(', ')) || p.tipo || p.profissao || 'Prestador';
        const photo = p.fotoPerfilUrl || '../src/images/modelo foto perfil.png';
        const rating = p.avaliacao || p.rating || '—';
        const location = p.cidade || p.localizacao || (p.endereco ? p.endereco.cidade : '') || 'Indisponível';

        const card = `
          <div class="professional-card" data-id="${p.id || ''}">
            <div class="profile-header">
              <div class="profile-photo"><img src="${photo}" alt="${name}"></div>
              <div class="profile-info"><h3>${name}</h3><p class="profession">${profession}</p></div>
            </div>
            <div class="rating"><div class="stars">${renderStars(p.avaliacao)}</div><span class="rating-count">${rating}</span></div>
            <div class="card-detail"><img src="../src/images/maps.png" alt="Localização"><span>${location}</span></div>
            <div class="card-detail"><img src="../src/images/relogio.png" alt="Disponibilidade"><span>Disponibilidade: ${p.disponibilidade || 'Indisponível'}</span></div>
            <div class="verified"><img src="../src/images/verificado.png" alt="Verificado"><span>Verificado pelo Helpper</span></div>
            <button class="hire-button" type="button">Contratar Serviço</button>
          </div>`;

        $grid.append(card);
      });

      // Re-attach hire button handlers
      $('.hire-button').off('click').on('click', function () {
        const $card = $(this).closest('.professional-card');
        const selected = {
          id: $card.data('id'),
          name: $card.find('.profile-info h3').text(),
          profession: $card.find('.profile-info .profession').text(),
          photo: $card.find('.profile-photo img').attr('src'),
          rating: $card.find('.rating-count').text(),
          location: $card.find('.card-detail span').first().text(),
          stars: $card.find('.rating .stars').html(),
          about: $card.data('about') || 'Profissional experiente.',
          works: $card.data('works') || []
        };
        openHireModal(selected);
      });
    } catch (err) {
      console.error(err);
      $grid.append('<p>Erro ao carregar profissionais.</p>');
    }
  }

  function renderStars(avaliacao) {
    const n = Math.round(Number(avaliacao) || 0);
    let html = '';
    for (let i = 0; i < 5; i++) html += `<i class="fa-solid fa-star" style="color:#f5c518"></i>`;
    return html;
  }

  // Carrega prestadores automaticamente quando existir o grid
  if ($('#professionals-grid').length) {
    loadPrestadores();
  }

  // ==============================
  // Navegação: filtros e botões
  // ==============================
  $('#view-more-button').on('click', function () {
    window.location.href = '/pages/busca.html';
  });

  // Service icon clicks -> busca por tipo
  $('.service-icon-card').on('click', function () {
    const tipo = $(this).find('span').text().trim();
    window.location.href = `/pages/busca.html?tipo=${encodeURIComponent(tipo)}`;
  });

  // ==============================
  // Search bar (index.html) -> redireciona para busca
  // ==============================
  (function setupSearchBar() {
    const $searchInput = $('#search-bar input');
    const $searchIcon = $('#search-bar i');
    if (!$searchInput.length) return;

    function doSearch() {
      const q = String($searchInput.val() || '').trim();
      if (!q) return;
      // se estamos em /pages/*, busca relativa para 'busca.html', caso contrário para 'pages/busca.html'
      const inPages = window.location.pathname.includes('/pages/');
      const base = inPages ? '' : 'pages/';
      window.location.href = `${base}busca.html?tipo=${encodeURIComponent(q)}`;
    }

    $searchIcon.on('click', doSearch);
    $searchInput.on('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSearch();
      }
    });
  })();
});