document.addEventListener('DOMContentLoaded', () => {
  const results = document.getElementById('service-requests');
  if (!results) return;

  async function fetchRequests() {
    results.innerHTML = '<p>Carregando serviços...</p>';
    try {
      const data = await ApiService.get(API_CONFIG.ENDPOINTS.SERVICOS, {}, true);
      const list = Array.isArray(data) ? data : (data?.content || data || []);
      renderRequests(list);
    } catch (err) {
      console.error(err);
      results.innerHTML = `<p>Erro ao carregar serviços: ${err?.message || err}</p>`;
    }
  }

  function renderRequests(list) {
    if (!list || !list.length) {
      results.innerHTML = '<p>Nenhum pedido disponível no momento.</p>';
      return;
    }

    results.innerHTML = '';
    list.forEach((r) => {
      const id = r.id || r._id || '';
      const title = r.titulo || r.servico || r.tipo || 'Serviço';
      const description = r.descricao || r.descricaoProblema || r.descricaoServico || '';
      const date = r.dataCriacao || r.createdAt || r.data || '';
      const city = r.cidade || r.localizacao || (r.endereco ? r.endereco.cidade : '') || 'Indisponível';
      const budget = r.orcamento || r.preco || r.valor || '';

      const card = document.createElement('div');
      card.className = 'professional-card';
      card.innerHTML = `
        <div class="profile-header">
          <div class="profile-photo"><i class="fa-solid fa-calendar-days" style="font-size:24px;color:#0033cc"></i></div>
          <div class="profile-info"><h3>${escapeHtml(title)}</h3><p class="profession">${escapeHtml(city)}</p></div>
        </div>
        <div class="card-detail"><strong>Descrição:</strong> ${escapeHtml(description)}</div>
        <div class="card-detail"><strong>Data:</strong> ${escapeHtml(date)}</div>
        <div class="card-detail"><strong>Orçamento:</strong> ${escapeHtml(budget)}</div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button class="hire-button view-request" data-id="${id}">Ver detalhes</button>
          <button class="hire-button accept-request" data-id="${id}" style="background:#28a745">Aceitar</button>
        </div>
      `;

      card.querySelector('.view-request')?.addEventListener('click', () => {
        window.location.href = `pedido-view.html?id=${id}`;
      });

      card.querySelector('.accept-request')?.addEventListener('click', async () => {
        if (!confirm('Aceitar este serviço?')) return;
        try {
          // vincula o prestador ao serviço usando endpoint configurado
          const prestadorId = ApiService.getUserData?.()?.id || null;
          if (!prestadorId) return alert('Você precisa estar logado como prestador para aceitar.');
          await ApiService.post(API_CONFIG.ENDPOINTS.SERVICO_VINCULAR, {}, { id, prestadorId }, true);
          alert('Serviço aceito. Atualize a lista.');
        } catch (e) {
          console.error(e);
          alert(e?.message || 'Erro ao aceitar serviço.');
        }
      });

      results.appendChild(card);
    });
  }

  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  fetchRequests();
});
