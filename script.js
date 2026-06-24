const API = 'http://localhost:5000';
let currentFilmeId = null;
let editMode = false;
let allFilmes = [];
let activeGenero = null;

// ── UTILS ─────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `show ${type}`;
  setTimeout(() => el.className = '', 3000);
}

function stars(nota) {
  const filled = Math.round(nota / 2);
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

function formatDuracao(min) {
  if (!min) return '—';
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

// ── VIEWS ─────────────────────────────────────────────────
function showView(view) {
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('catalogo-section').style.display = 'none';
  document.getElementById('form-section').classList.remove('active');
  document.getElementById('hero').style.display = view === 'catalogo' ? '' : 'none';
  document.getElementById('stats-bar').style.display = view === 'catalogo' ? '' : 'none';
  document.getElementById('sidebar').style.display = view === 'catalogo' ? '' : 'none';

  if (view === 'catalogo') {
    document.querySelectorAll('nav button')[0].classList.add('active');
    document.getElementById('catalogo-section').style.display = '';
  } else {
    document.querySelectorAll('nav button')[1].classList.add('active');
    document.getElementById('form-section').classList.add('active');
    resetForm();
  }
}

// ── LOAD DATA ─────────────────────────────────────────────
async function loadStats() {
  try {
    const res = await fetch(`${API}/estatisticas`);
    const d = await res.json();
    document.getElementById('stat-total').textContent = d.total_filmes;
    document.getElementById('stat-media').textContent = d.media_notas || '—';
    document.getElementById('stat-generos').textContent = d.total_generos;
    document.getElementById('stat-avaliacoes').textContent = d.total_avaliacoes;
  } catch(e) {}
}

async function loadGeneros() {
  try {
    const res = await fetch(`${API}/generos`);
    const generos = await res.json();
    const container = document.getElementById('generos-list');
    container.innerHTML = '<button class="filter-btn active" onclick="filterByGenero(null,this)">Todos</button>';
    generos.forEach(g => {
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.textContent = g;
      btn.onclick = () => filterByGenero(g, btn);
      container.appendChild(btn);
    });
  } catch(e) {}
}

async function loadFilmes() {
  const ordem = document.getElementById('sort-select').value;
  const url = activeGenero
    ? `${API}/buscar_filmes?genero=${encodeURIComponent(activeGenero)}&ordem=${ordem}`
    : `${API}/buscar_filmes?ordem=${ordem}`;
  try {
    const res = await fetch(url);
    allFilmes = await res.json();
    renderFilmes(allFilmes);
    updateHero(allFilmes);
  } catch(e) {
    document.getElementById('filmes-grid').innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">!</div>
        <h3>API offline</h3>
        <p>Inicie o servidor com <code>python app.py</code></p>
      </div>`;
  }
}

function renderFilmes(filmes) {
  const grid = document.getElementById('filmes-grid');
  document.getElementById('count-label').textContent = `${filmes.length} filme${filmes.length !== 1 ? 's' : ''}`;
  if (!filmes.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">//</div>
      <h3>Nenhum filme encontrado</h3>
      <p>Tente outro filtro ou adicione filmes ao catálogo.</p>
    </div>`;
    return;
  }
  grid.innerHTML = filmes.map(f => `
    <div class="filme-card" onclick="openModal(${f.id})">
      <div class="card-poster">
        ${f.poster_url
          ? `<img src="${f.poster_url}" alt="${f.titulo}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=card-poster-placeholder>—</div>'">`
          : '<div class="card-poster-placeholder">—</div>'}
        ${f.nota > 0 ? `<div class="card-badge">★ ${f.nota}</div>` : ''}
      </div>
      <div class="card-info">
        <div class="card-title" title="${f.titulo}">${f.titulo}</div>
        <div class="card-meta">
          <span>${f.ano}</span>
          <span class="card-genre">${f.genero}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function updateHero(filmes) {
  if (!filmes.length) return;
  const top = [...filmes].sort((a, b) => b.nota - a.nota)[0];
  document.getElementById('hero-title').textContent = top.titulo;
  document.getElementById('hero-meta').innerHTML =
    `<strong>${top.ano}</strong> &nbsp;·&nbsp; ${top.diretor} &nbsp;·&nbsp; ${top.genero}`;
  document.getElementById('hero-synopsis').textContent = top.sinopse || '';
  if (top.poster_url) {
    document.getElementById('hero-bg').style.backgroundImage = `url('${top.poster_url}')`;
  }
}

function filterByGenero(genero, btn) {
  activeGenero = genero;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('section-label').textContent =
    genero ? genero.toUpperCase() : 'TODOS OS FILMES';
  loadFilmes();
}

// ── SEARCH ────────────────────────────────────────────────
let searchTimeout;
document.getElementById('search-input').addEventListener('input', e => {
  clearTimeout(searchTimeout);
  const q = e.target.value.trim();
  if (!q) { renderFilmes(allFilmes); return; }
  searchTimeout = setTimeout(async () => {
    const res = await fetch(`${API}/buscar_filme_titulo?q=${encodeURIComponent(q)}`);
    const filmes = await res.json();
    renderFilmes(filmes);
  }, 350);
});

// ── MODAL ─────────────────────────────────────────────────
async function openModal(id) {
  currentFilmeId = id;
  editMode = false;
  const res = await fetch(`${API}/buscar_filme/${id}`);
  if (!res.ok) return;
  const f = await res.json();

  document.getElementById('modal-genre').textContent = f.genero;
  document.getElementById('modal-title').textContent = f.titulo;
  document.getElementById('modal-credits').innerHTML =
    `Direção de <span>${f.diretor}</span>`;
  document.getElementById('modal-nota').textContent = f.nota_original > 0 ? f.nota_original : '—';
  document.getElementById('modal-stars').textContent = f.nota_original > 0 ? stars(f.nota_original) : '';

  // Show user average separately if there are reviews
  const avgWrap = document.getElementById('modal-avg-users');
  if (f.nota > 0 && f.nota !== f.nota_original) {
    avgWrap.style.display = 'flex';
    document.getElementById('modal-avg-value').textContent = f.nota;
  } else {
    avgWrap.style.display = 'none';
  }

  document.getElementById('modal-details').innerHTML = `
    <div class="detail-chip"><strong>${f.ano}</strong></div>
    <div class="detail-chip"><strong>${formatDuracao(f.duracao)}</strong></div>
    <div class="detail-chip"><strong>${f.idioma || '—'}</strong></div>
  `;

  document.getElementById('modal-synopsis').textContent = f.sinopse || 'Sem sinopse disponível.';

  const posterWrap = document.getElementById('modal-poster-wrap');
  posterWrap.innerHTML = f.poster_url
    ? `<img src="${f.poster_url}" alt="${f.titulo}" onerror="this.parentElement.innerHTML='<div class=modal-poster-placeholder>—</div>'">`
    : '<div class="modal-poster-placeholder">—</div>';

  await loadAvaliacoes(id);
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').classList.remove('open');
  // Reset edit mode if it was open
  document.getElementById('modal-edit-form').classList.remove('active');
  document.getElementById('modal-top').style.display = '';
  document.getElementById('modal-avaliacoes-section').style.display = '';
  currentFilmeId = null;
}

async function loadAvaliacoes(id) {
  const res = await fetch(`${API}/avaliacoes/${id}`);
  const avs = await res.json();
  const container = document.getElementById('modal-avaliacoes');
  document.getElementById('modal-count').textContent =
    `${avs.length} avaliação(ões)`;
  if (!avs.length) {
    container.innerHTML = `<p style="color:var(--muted);font-size:13px;margin-bottom:16px;">Ainda sem avaliações. Seja o primeiro!</p>`;
    return;
  }
  container.innerHTML = avs.map(av => `
    <div class="avaliacao-item">
      <div class="av-header">
        <span class="av-user">${av.usuario}</span>
        <span class="av-nota">${av.nota}</span>
      </div>
      ${av.comentario ? `<div class="av-comment">${av.comentario}</div>` : ''}
    </div>
  `).join('');
}

async function submitAvaliacao() {
  const usuario = document.getElementById('av-usuario').value.trim();
  const nota = parseFloat(document.getElementById('av-nota').value);
  const comentario = document.getElementById('av-comentario').value.trim();
  if (!usuario || isNaN(nota)) return toast('Preencha nome e nota', 'error');
  const res = await fetch(`${API}/avaliar_filme/${currentFilmeId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, nota, comentario })
  });
  if (res.ok) {
    toast('Avaliação enviada!');
    document.getElementById('av-usuario').value = '';
    document.getElementById('av-nota').value = '';
    document.getElementById('av-comentario').value = '';
    await loadAvaliacoes(currentFilmeId);
    loadStats();
    loadFilmes();
  } else {
    const d = await res.json();
    toast(d.erro || 'Erro ao enviar', 'error');
  }
}

// ── EDIT ──────────────────────────────────────────────────
function openEditMode() {
  if (!currentFilmeId) return;
  const f = allFilmes.find(x => x.id === currentFilmeId);
  if (!f) return;

  // Fill edit form inside modal
  document.getElementById('ef-titulo').value  = f.titulo;
  document.getElementById('ef-diretor').value = f.diretor;
  document.getElementById('ef-ano').value     = f.ano;
  document.getElementById('ef-genero').value  = f.genero;
  document.getElementById('ef-nota').value    = f.nota;
  document.getElementById('ef-duracao').value = f.duracao || '';
  document.getElementById('ef-idioma').value  = f.idioma || '';
  document.getElementById('ef-poster').value  = f.poster_url || '';
  document.getElementById('ef-sinopse').value = f.sinopse || '';

  // Hide details, show edit form
  document.getElementById('modal-top').style.display = 'none';
  document.getElementById('modal-avaliacoes-section').style.display = 'none';
  document.getElementById('modal-edit-form').classList.add('active');
}

function closeEditMode() {
  document.getElementById('modal-top').style.display = '';
  document.getElementById('modal-avaliacoes-section').style.display = '';
  document.getElementById('modal-edit-form').classList.remove('active');
}

async function submitEdicao() {
  const data = {
    titulo:     document.getElementById('ef-titulo').value.trim(),
    diretor:    document.getElementById('ef-diretor').value.trim(),
    ano:        parseInt(document.getElementById('ef-ano').value),
    genero:     document.getElementById('ef-genero').value.trim(),
    sinopse:    document.getElementById('ef-sinopse').value.trim(),
    nota:       parseFloat(document.getElementById('ef-nota').value) || 0,
    duracao:    parseInt(document.getElementById('ef-duracao').value) || null,
    idioma:     document.getElementById('ef-idioma').value.trim(),
    poster_url: document.getElementById('ef-poster').value.trim(),
  };
  if (!data.titulo || !data.diretor || !data.ano || !data.genero) {
    return toast('Preencha todos os campos obrigatórios', 'error');
  }
  const res = await fetch(`${API}/atualizar_filme/${currentFilmeId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (res.ok) {
    toast('Filme atualizado!');
    document.getElementById('modal-overlay').classList.remove('open');
    document.getElementById('modal-edit-form').classList.remove('active');
    document.getElementById('modal-top').style.display = '';
    document.getElementById('modal-avaliacoes-section').style.display = '';
    currentFilmeId = null;
    loadFilmes(); loadGeneros(); loadStats();
  } else {
    const d = await res.json();
    toast(d.erro || 'Erro ao salvar', 'error');
  }
}

async function submitFilme() {
  const data = {
    titulo: document.getElementById('f-titulo').value.trim(),
    diretor: document.getElementById('f-diretor').value.trim(),
    ano: parseInt(document.getElementById('f-ano').value),
    genero: document.getElementById('f-genero').value.trim(),
    sinopse: document.getElementById('f-sinopse').value.trim(),
    nota: parseFloat(document.getElementById('f-nota').value) || 0,
    duracao: parseInt(document.getElementById('f-duracao').value) || null,
    idioma: document.getElementById('f-idioma').value.trim(),
    poster_url: document.getElementById('f-poster').value.trim(),
  };
  if (!data.titulo || !data.diretor || !data.ano || !data.genero) {
    return toast('Preencha todos os campos obrigatórios', 'error');
  }
  const url = editMode ? `${API}/atualizar_filme/${currentFilmeId}` : `${API}/cadastrar_filme`;
  const method = editMode ? 'PUT' : 'POST';
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (res.ok) {
    toast(editMode ? 'Filme atualizado!' : 'Filme cadastrado!');
    editMode = false; currentFilmeId = null;
    showView('catalogo');
    loadFilmes(); loadGeneros(); loadStats();
  } else {
    const d = await res.json();
    toast(d.erro || 'Erro ao salvar', 'error');
  }
}

async function deleteFilme() {
  if (!confirm('Tem certeza que deseja excluir este filme?')) return;
  const res = await fetch(`${API}/deletar_filme/${currentFilmeId}`, { method: 'DELETE' });
  if (res.ok) {
    toast('Filme excluído');
    closeModal();
    loadFilmes(); loadGeneros(); loadStats();
  } else {
    toast('Erro ao excluir', 'error');
  }
}

function resetForm() {
  editMode = false; currentFilmeId = null;
  document.getElementById('form-title').textContent = 'ADICIONAR FILME';
  document.getElementById('submit-btn').textContent = 'Cadastrar Filme';
  ['f-titulo','f-diretor','f-ano','f-genero','f-nota','f-duracao','f-idioma','f-poster','f-sinopse']
    .forEach(id => document.getElementById(id).value = '');
}

// ── KEYBOARD ──────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── INIT ──────────────────────────────────────────────────
loadFilmes();
loadGeneros();
loadStats();
