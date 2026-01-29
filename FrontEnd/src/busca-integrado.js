document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const tipo = params.get('tipo') || '';
  const regiao = params.get('regiao') || '';
  const avaliacao = params.get('avaliacao') || '';

  const inputTipo = document.getElementById('filter-tipo');
  const inputRegiao = document.getElementById('filter-regiao');
  const inputAvaliacao = document.getElementById('filter-avaliacao');
  const results = document.getElementById('search-results');

  if (inputTipo && tipo) inputTipo.value = tipo;
  if (inputRegiao && regiao) inputRegiao.value = regiao;
  if (inputAvaliacao && avaliacao) inputAvaliacao.value = avaliacao;

  async function doSearch(qTipo, qRegiao, qAvaliacao) {
    results.innerHTML = '<p>Carregando...</p>';
    try {
      const url = new URL(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.PRESTADORES);
      if (qTipo) url.searchParams.append('tipo', qTipo);
      if (qRegiao) url.searchParams.append('regiao', qRegiao);
      if (qAvaliacao) url.searchParams.append('avaliacaoMin', qAvaliacao);

      const resp = await fetch(url.toString(), { headers: ApiService.getHeaders(true) });
      if (!resp.ok) throw new Error('Erro ao buscar prestadores');
      const data = await resp.json();
      const list = Array.isArray(data) ? data : (data?.content || []);

      if (!list.length) {
        results.innerHTML = '<p>Nenhum profissional encontrado.</p>';
        return;
      }

      results.innerHTML = '';
      list.forEach((p) => {
        const name = p.nome || p.name || 'Sem nome';
        const profession = (p.servicos && p.servicos.join(', ')) || p.tipo || p.profissao || 'Prestador';
        const photo = p.fotoPerfilUrl || '../src/images/modelo foto perfil.png';
        const rating = p.avaliacao || p.rating || '—';
        const location = p.cidade || p.localizacao || (p.endereco ? p.endereco.cidade : '') || 'Indisponível';

        const card = document.createElement('div');
        card.className = 'professional-card';
        card.innerHTML = `
          <div class="profile-header">
            <div class="profile-photo"><img src="${photo}" alt="${name}"></div>
            <div class="profile-info"><h3>${name}</h3><p class="profession">${profession}</p></div>
          </div>
          <div class="rating"><div class="stars">${renderStars(p.avaliacao)}</div><span class="rating-count">${rating}</span></div>
          <div class="card-detail"><img src="../src/images/maps.png" alt="Localização"><span>${location}</span></div>
          <button class="hire-button">Ver Perfil</button>
        `;

        card.querySelector('.hire-button').addEventListener('click', () => {
          window.location.href = `perfil-profissional-view.html?id=${p.id || ''}`;
        });

        results.appendChild(card);
      });
    } catch (err) {
      console.error(err);
      results.innerHTML = '<p>Erro ao buscar profissionais.</p>';
    }
  }

  function renderStars(avaliacao) {
    const n = Math.round(Number(avaliacao) || 0);
    let html = '';
    for (let i = 0; i < 5; i++) html += `<i class="fa-solid fa-star" style="color:#f5c518"></i>`;
    return html;
  }

  document.getElementById('search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    doSearch(inputTipo?.value || '', inputRegiao?.value || '', inputAvaliacao?.value || '');
  });

  // Executa busca inicial se houver filtros
  doSearch(tipo, regiao, avaliacao);
  // Accessibility: focus primeiro input em telas pequenas
  if (window.innerWidth <= 480) {
    setTimeout(() => { inputTipo?.focus(); }, 250);
  }
});
