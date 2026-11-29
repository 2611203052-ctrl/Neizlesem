(() => {
  'use strict';

  const STORAGE_KEY = 'sinevitrin_catalog_v1';
  const REVIEWS_KEY = 'sinevitrin_reviews_v1';
  const ADMIN_SESSION_KEY = 'sinevitrin_admin_auth';
  const ADMIN_PASSWORD = 'admin123';

  // Bozuk veya harici görsel linkleri için zarif SVG yedek afiş
  const FALLBACK_POSTER =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="fb" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#E2E8F0"/>
            <stop offset="100%" stop-color="#CBD5E1"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#fb)"/>
        <rect x="135" y="210" width="130" height="100" rx="12" fill="none" stroke="#64748B" stroke-width="5"/>
        <path d="M185 240 L225 260 L185 280 Z" fill="#64748B"/>
        <text x="200" y="355" text-anchor="middle" fill="#475569" font-family="Arial, sans-serif" font-size="20" font-weight="700">AFİŞ GÖRSELİ</text>
        <text x="200" y="382" text-anchor="middle" fill="#64748B" font-family="Arial, sans-serif" font-size="14">Yüklenemedi</text>
      </svg>
    `);

  // Başlangıç için 6 popüler film ve dizi
  const DEFAULT_CATALOG = [
    {
      id: 'inception-2010',
      type: 'Film',
      title: 'Başlangıç (Inception)',
      genre: 'Bilim Kurgu, Aksiyon, Gerilim',
      year: 2010,
      rating: 8.8,
      creator: 'Christopher Nolan',
      duration: '2s 28dk',
      poster: 'assets/posters/inception.svg',
      summary:
        'Dom Cobb, insanların rüyalarına girerek bilinçaltlarından değerli sırları çalma konusunda uzmanlaşmış yetenekli bir hırsızdır. Bu kez tersine bir görev üstlenir: Bir fikri çalmak yerine, hedef kişinin zihnine kusursuz bir fikir yerleştirmek zorundadır.'
    },
    {
      id: 'breaking-bad-2008',
      type: 'Dizi',
      title: 'Breaking Bad',
      genre: 'Suç, Dram, Gerilim',
      year: 2008,
      rating: 9.5,
      creator: 'Vince Gilligan',
      duration: '5 Sezon',
      poster: 'assets/posters/breaking-bad.svg',
      summary:
        'Akciğer kanseri teşhisi konulan lise kimya öğretmeni Walter White, ailesinin geleceğini güvence altına almak için eski öğrencisi Jesse Pinkman ile tehlikeli bir yola girer ve zamanla yeraltı dünyasının en korkulan figürlerinden birine dönüşür.'
    },
    {
      id: 'interstellar-2014',
      type: 'Film',
      title: 'Yıldızlararası (Interstellar)',
      genre: 'Bilim Kurgu, Macera, Dram',
      year: 2014,
      rating: 8.7,
      creator: 'Christopher Nolan',
      duration: '2s 49dk',
      poster: 'assets/posters/interstellar.svg',
      summary:
        'Dünya yaşanmaz hale gelirken eski NASA pilotu Cooper, insanlık için yeni bir yuva bulmak amacıyla bir solucan deliğinden geçerek galaksinin ötesine yapılan tarihi bir keşif yolculuğuna katılır.'
    },
    {
      id: 'severance-2022',
      type: 'Dizi',
      title: 'Severance',
      genre: 'Bilim Kurgu, Gerilim, Gizem',
      year: 2022,
      rating: 8.7,
      creator: 'Dan Erickson',
      duration: '2 Sezon',
      poster: 'assets/posters/severance.svg',
      summary:
        'Lumon Industries çalışanlarının iş anıları ile özel yaşam anıları cerrahi bir işlemle birbirinden tamamen ayrılmıştır. Mark ve ekibi, ofisin ardındaki karanlık gerçeği sorgulamaya başladığında iki hayat arasındaki sınırlar çatlamaya başlar.'
    },
    {
      id: 'parasite-2019',
      type: 'Film',
      title: 'Parazit (Parasite)',
      genre: 'Gerilim, Dram, Kara Mizah',
      year: 2019,
      rating: 8.5,
      creator: 'Bong Joon-ho',
      duration: '2s 12dk',
      poster: 'assets/posters/parasite.svg',
      summary:
        'Yoksul Kim ailesi, zekice kurgulanmış planlarla varlıklı Park ailesinin evine tek tek farklı görevlerle sızar. Ancak iki ailenin kesişen dünyaları, beklenmedik bir sırrın ortaya çıkmasıyla kontrolden çıkar.'
    },
    {
      id: 'the-bear-2022',
      type: 'Dizi',
      title: 'The Bear',
      genre: 'Dram, Komedi',
      year: 2022,
      rating: 8.6,
      creator: 'Christopher Storer',
      duration: '3 Sezon',
      poster: 'assets/posters/the-bear.svg',
      summary:
        'Yüksek gastronomi dünyasından gelen genç şef Carmy, ağabeyinin vefatının ardından Chicago’daki mütevazı sandviç dükkanını devralır. Borçlar, uyumsuz ekip ve kişisel travmalar arasında restoranı baştan yaratmaya çalışır.'
    }
  ];

  const DEFAULT_REVIEWS = {
    'inception-2010': [
      { author: 'Deniz K.', score: 9.5, comment: 'Rüya katmanları ve müzik uyumu sinema tarihinin en iyilerinden.' }
    ],
    'breaking-bad-2008': [
      { author: 'Mert A.', score: 10, comment: 'Karakter gelişimi baştan sona kusursuz ilerliyor.' }
    ]
  };

  // Uygulama Durumu
  const state = {
    catalog: [],
    reviews: {},
    filterType: 'all',
    filterGenre: 'all',
    sortBy: 'rating-desc',
    searchQuery: '',
    isAdmin: false,
    editingId: null,
    activeDetailId: null,
    pendingDeleteId: null
  };

  // DOM Elemanları
  const els = {
    grid: document.getElementById('catalog-grid'),
    emptyState: document.getElementById('empty-state'),
    resultsSummary: document.getElementById('results-summary'),
    headerCountPill: document.getElementById('header-count-pill'),
    statTotal: document.getElementById('stat-total'),
    statFilms: document.getElementById('stat-films'),
    statSeries: document.getElementById('stat-series'),
    countAll: document.getElementById('count-all'),
    countFilm: document.getElementById('count-film'),
    countSeries: document.getElementById('count-series'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
    searchInput: document.getElementById('search-input'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    genreSelect: document.getElementById('genre-select'),
    sortSelect: document.getElementById('sort-select'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    brandHome: document.getElementById('brand-home'),

    adminEntryBtn: document.getElementById('admin-entry-btn'),
    adminBtnLabel: document.getElementById('admin-btn-label'),
    adminLogoutBtn: document.getElementById('admin-logout-btn'),

    detailModal: document.getElementById('detail-modal'),
    detailPoster: document.getElementById('detail-poster'),
    detailRating: document.getElementById('detail-rating'),
    detailRatingBar: document.getElementById('detail-rating-bar'),
    detailTypeBadge: document.getElementById('detail-type-badge'),
    detailYearPill: document.getElementById('detail-year-pill'),
    detailDurationPill: document.getElementById('detail-duration-pill'),
    detailTitle: document.getElementById('detail-title'),
    detailCreator: document.getElementById('detail-creator'),
    detailGenres: document.getElementById('detail-genres'),
    detailSummary: document.getElementById('detail-summary'),
    detailAdminActions: document.getElementById('detail-admin-actions'),
    detailEditBtn: document.getElementById('detail-edit-btn'),
    detailReviewsCount: document.getElementById('detail-reviews-count'),
    reviewForm: document.getElementById('review-form'),
    reviewAuthor: document.getElementById('review-author'),
    reviewScore: document.getElementById('review-score'),
    reviewComment: document.getElementById('review-comment'),
    reviewsList: document.getElementById('reviews-list'),

    loginModal: document.getElementById('login-modal'),
    loginForm: document.getElementById('login-form'),
    adminPasswordInput: document.getElementById('admin-password-input'),
    togglePasswordBtn: document.getElementById('toggle-password-btn'),
    loginError: document.getElementById('login-error'),

    adminModal: document.getElementById('admin-modal'),
    adminResetCatalogBtn: document.getElementById('admin-reset-catalog-btn'),
    resetConfirmBar: document.getElementById('reset-confirm-bar'),
    confirmResetYes: document.getElementById('confirm-reset-yes'),
    confirmResetNo: document.getElementById('confirm-reset-no'),
    adminFormHeading: document.getElementById('admin-form-heading'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    itemForm: document.getElementById('item-form'),
    editItemId: document.getElementById('edit-item-id'),
    itemType: document.getElementById('item-type'),
    itemYear: document.getElementById('item-year'),
    itemTitle: document.getElementById('item-title'),
    itemGenre: document.getElementById('item-genre'),
    itemRating: document.getElementById('item-rating'),
    itemCreator: document.getElementById('item-creator'),
    itemDuration: document.getElementById('item-duration'),
    itemPoster: document.getElementById('item-poster'),
    posterPreviewImg: document.getElementById('poster-preview-img'),
    posterPreviewPlaceholder: document.getElementById('poster-preview-placeholder'),
    itemSummary: document.getElementById('item-summary'),
    itemSubmitBtn: document.getElementById('item-submit-btn'),
    adminTotalCount: document.getElementById('admin-total-count'),
    adminListSearch: document.getElementById('admin-list-search'),
    adminItemsList: document.getElementById('admin-items-list'),

    toastContainer: document.getElementById('toast-container')
  };

  // Yardımcı Fonksiyonlar
  function loadCatalog() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {
      // Yerel depolama okunamazsa varsayılana dön
    }
    return DEFAULT_CATALOG.map((item) => ({ ...item }));
  }

  function saveCatalog() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.catalog));
    } catch (_) {
      // Depolama doluysa sessiz geç
    }
  }

  function loadReviews() {
    try {
      const saved = localStorage.getItem(REVIEWS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_REVIEWS));
  }

  function saveReviews() {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(state.reviews));
    } catch (_) {}
  }

  function normalizeText(value) {
    return String(value || '').toLocaleLowerCase('tr-TR').trim();
  }

  function formatScore(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '0.0';
    return Math.min(10, Math.max(0, num)).toFixed(1);
  }

  function splitGenres(genreStr) {
    return String(genreStr || '')
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }

  function generateId(title) {
    const slug = normalizeText(title)
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return `${slug || 'icerik'}-${Date.now().toString(36)}`;
  }

  function showToast(message, variant = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${variant}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function attachPosterFallback(imgEl, src) {
    imgEl.onerror = () => {
      if (imgEl.src !== FALLBACK_POSTER) {
        imgEl.src = FALLBACK_POSTER;
      }
    };
    imgEl.src = src || FALLBACK_POSTER;
  }

  // İstatistik ve Tür Seçeneklerini Güncelle
  function updateStatsAndFilters() {
    const total = state.catalog.length;
    const films = state.catalog.filter((i) => i.type === 'Film').length;
    const series = state.catalog.filter((i) => i.type === 'Dizi').length;

    els.headerCountPill.textContent = `${total} Yapım`;
    els.statTotal.textContent = String(total);
    els.statFilms.textContent = String(films);
    els.statSeries.textContent = String(series);

    els.countAll.textContent = String(total);
    els.countFilm.textContent = String(films);
    els.countSeries.textContent = String(series);

    // Tür listesini dinamik güncelle
    const previousGenre = els.genreSelect.value || 'all';
    const genreSet = new Set();
    state.catalog.forEach((item) => {
      splitGenres(item.genre).forEach((g) => genreSet.add(g));
    });
    const sortedGenres = Array.from(genreSet).sort((a, b) => a.localeCompare(b, 'tr'));

    els.genreSelect.innerHTML = '<option value="all">Tüm Türler</option>';
    sortedGenres.forEach((genre) => {
      const opt = document.createElement('option');
      opt.value = genre;
      opt.textContent = genre;
      els.genreSelect.appendChild(opt);
    });

    if (previousGenre === 'all' || sortedGenres.includes(previousGenre)) {
      els.genreSelect.value = previousGenre;
    } else {
      state.filterGenre = 'all';
      els.genreSelect.value = 'all';
    }
  }

  function getFilteredItems() {
    const query = normalizeText(state.searchQuery);

    const filtered = state.catalog.filter((item) => {
      if (state.filterType !== 'all' && item.type !== state.filterType) {
        return false;
      }
      if (state.filterGenre !== 'all') {
        const itemGenres = splitGenres(item.genre).map(normalizeText);
        if (!itemGenres.includes(normalizeText(state.filterGenre))) {
          return false;
        }
      }
      if (query) {
        const titleMatch = normalizeText(item.title).includes(query);
        const genreMatch = normalizeText(item.genre).includes(query);
        if (!titleMatch && !genreMatch) {
          return false;
        }
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.sortBy === 'year-desc') {
        return Number(b.year) - Number(a.year) || Number(b.rating) - Number(a.rating);
      }
      if (state.sortBy === 'title-asc') {
        return a.title.localeCompare(b.title, 'tr');
      }
      return Number(b.rating) - Number(a.rating) || Number(b.year) - Number(a.year);
    });

    return filtered;
  }

  // Ana Vitrin Kartlarını Çiz
  function renderCatalog() {
    updateStatsAndFilters();
    const items = getFilteredItems();

    els.grid.innerHTML = '';

    if (items.length === 0) {
      els.emptyState.classList.remove('hidden');
      els.resultsSummary.textContent = 'Eşleşen yapım bulunamadı';
      return;
    }

    els.emptyState.classList.add('hidden');
    const typeLabel = state.filterType === 'all' ? 'yapım' : state.filterType.toLocaleLowerCase('tr-TR');
    els.resultsSummary.textContent = `${items.length} ${typeLabel} listeleniyor`;

    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'media-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${item.title} (${item.year}) detaylarını aç`);

      const posterWrap = document.createElement('div');
      posterWrap.className = 'card-poster-wrap';

      const img = document.createElement('img');
      img.alt = `${item.title} afişi`;
      img.loading = 'lazy';
      attachPosterFallback(img, item.poster);

      const badgesTop = document.createElement('div');
      badgesTop.className = 'card-badges-top';

      const typeBadge = document.createElement('span');
      typeBadge.className = `type-badge ${item.type === 'Dizi' ? 'dizi' : 'film'}`;
      typeBadge.textContent = item.type;

      const ratingBadge = document.createElement('span');
      ratingBadge.className = 'rating-badge';
      ratingBadge.innerHTML = `<span class="star" aria-hidden="true">&#9733;</span> ${formatScore(item.rating)} / 10`;

      badgesTop.append(typeBadge, ratingBadge);
      posterWrap.append(img, badgesTop);

      const body = document.createElement('div');
      body.className = 'card-body';

      const titleRow = document.createElement('div');
      titleRow.className = 'card-title-row';

      const titleEl = document.createElement('h2');
      titleEl.className = 'card-title';
      titleEl.textContent = item.title;

      const yearEl = document.createElement('span');
      yearEl.className = 'card-year';
      yearEl.textContent = String(item.year);

      titleRow.append(titleEl, yearEl);

      const genreEl = document.createElement('p');
      genreEl.className = 'card-genres';
      genreEl.textContent = splitGenres(item.genre).join(' • ');

      const hint = document.createElement('div');
      hint.className = 'card-footer-hint';
      hint.innerHTML = '<span>Konu &amp; Detaylar</span><span aria-hidden="true">&rarr;</span>';

      body.append(titleRow, genreEl, hint);
      card.append(posterWrap, body);

      const openHandler = () => openDetailModal(item.id);
      card.addEventListener('click', openHandler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });

      fragment.appendChild(card);
    });

    els.grid.appendChild(fragment);
  }

  // Modal Açma / Kapama
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
    const anyOpen = [els.detailModal, els.loginModal, els.adminModal].some(
      (m) => !m.classList.contains('hidden')
    );
    if (!anyOpen) {
      document.body.style.overflow = '';
    }
    if (modalEl === els.detailModal) {
      state.activeDetailId = null;
      if (window.location.hash.startsWith('#/detay/')) {
        history.replaceState(null, '', '#/');
      }
    }
  }

  // Detay Ekranı
  function openDetailModal(itemId) {
    const item = state.catalog.find((entry) => entry.id === itemId);
    if (!item) return;

    state.activeDetailId = item.id;
    attachPosterFallback(els.detailPoster, item.poster);
    els.detailPoster.alt = `${item.title} afişi`;

    const formattedRating = formatScore(item.rating);
    els.detailRating.textContent = formattedRating;
    els.detailRatingBar.style.width = `${Number(formattedRating) * 10}%`;

    els.detailTypeBadge.textContent = item.type;
    els.detailTypeBadge.className = `type-badge ${item.type === 'Dizi' ? 'dizi' : 'film'}`;
    els.detailYearPill.textContent = String(item.year);

    if (item.duration) {
      els.detailDurationPill.textContent = item.duration;
      els.detailDurationPill.classList.remove('hidden');
    } else {
      els.detailDurationPill.classList.add('hidden');
    }

    els.detailTitle.textContent = item.title;

    if (item.creator) {
      els.detailCreator.textContent = `${item.type === 'Dizi' ? 'Yaratıcı' : 'Yönetmen'}: ${item.creator}`;
      els.detailCreator.classList.remove('hidden');
    } else {
      els.detailCreator.classList.add('hidden');
    }

    els.detailGenres.innerHTML = '';
    splitGenres(item.genre).forEach((g) => {
      const chip = document.createElement('span');
      chip.className = 'genre-chip';
      chip.textContent = g;
      els.detailGenres.appendChild(chip);
    });

    els.detailSummary.textContent = item.summary;

    if (state.isAdmin) {
      els.detailAdminActions.classList.remove('hidden');
    } else {
      els.detailAdminActions.classList.add('hidden');
    }

    renderReviews(item.id);
    openModal(els.detailModal);

    if (window.location.hash !== `#/detay/${item.id}`) {
      history.replaceState(null, '', `#/detay/${item.id}`);
    }
  }

  function renderReviews(itemId) {
    const list = state.reviews[itemId] || [];
    els.detailReviewsCount.textContent = `${list.length} yorum`;
    els.reviewsList.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'reviews-empty';
      empty.textContent = 'Henüz izleyici değerlendirmesi yok. İlk yorumu siz bırakın!';
      els.reviewsList.appendChild(empty);
      return;
    }

    list.forEach((rev) => {
      const li = document.createElement('li');
      li.className = 'review-item';

      const top = document.createElement('div');
      top.className = 'review-item-top';

      const author = document.createElement('strong');
      author.textContent = rev.author;

      const score = document.createElement('span');
      score.className = 'review-item-score';
      score.textContent = `★ ${formatScore(rev.score)} / 10`;

      top.append(author, score);

      const comment = document.createElement('p');
      comment.textContent = rev.comment;

      li.append(top, comment);
      els.reviewsList.appendChild(li);
    });
  }

  // Yönetici Durumu & Paneli
  function updateAdminHeaderUI() {
    if (state.isAdmin) {
      els.adminBtnLabel.textContent = 'Yönetici Paneli';
      els.adminEntryBtn.classList.add('is-logged-in');
      els.adminLogoutBtn.classList.remove('hidden');
    } else {
      els.adminBtnLabel.textContent = 'Yönetici Girişi';
      els.adminEntryBtn.classList.remove('is-logged-in');
      els.adminLogoutBtn.classList.add('hidden');
    }
  }

  function resetAdminForm() {
    state.editingId = null;
    els.editItemId.value = '';
    els.itemForm.reset();
    els.itemType.value = 'Film';
    els.itemYear.value = String(new Date().getFullYear());
    els.itemRating.value = '8.0';
    els.adminFormHeading.textContent = 'Yeni Film / Dizi Ekle';
    els.itemSubmitBtn.textContent = 'Vitrinde Yayınla';
    els.cancelEditBtn.classList.add('hidden');
    updatePosterPreview('');
    renderAdminList();
  }

  function updatePosterPreview(url) {
    const clean = String(url || '').trim();
    if (!clean) {
      els.posterPreviewImg.classList.add('hidden');
      els.posterPreviewImg.removeAttribute('src');
      els.posterPreviewPlaceholder.classList.remove('hidden');
      return;
    }
    els.posterPreviewPlaceholder.classList.add('hidden');
    els.posterPreviewImg.classList.remove('hidden');
    attachPosterFallback(els.posterPreviewImg, clean);
  }

  function startEditingItem(itemId) {
    const item = state.catalog.find((entry) => entry.id === itemId);
    if (!item) return;

    state.editingId = item.id;
    state.pendingDeleteId = null;
    els.editItemId.value = item.id;
    els.itemType.value = item.type;
    els.itemYear.value = String(item.year);
    els.itemTitle.value = item.title;
    els.itemGenre.value = item.genre;
    els.itemRating.value = String(item.rating);
    els.itemCreator.value = item.creator || '';
    els.itemDuration.value = item.duration || '';
    els.itemPoster.value = item.poster;
    els.itemSummary.value = item.summary;

    els.adminFormHeading.textContent = 'İçeriği Düzenle';
    els.itemSubmitBtn.textContent = 'Değişiklikleri Kaydet';
    els.cancelEditBtn.classList.remove('hidden');
    updatePosterPreview(item.poster);
    renderAdminList();
    els.itemTitle.focus();
  }

  function renderAdminList() {
    const query = normalizeText(els.adminListSearch.value);
    const items = state.catalog.filter((item) => {
      if (!query) return true;
      return normalizeText(item.title).includes(query) || normalizeText(item.type).includes(query);
    });

    els.adminTotalCount.textContent = String(state.catalog.length);
    els.adminItemsList.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'reviews-empty';
      empty.textContent = 'Listede gösterilecek içerik bulunamadı.';
      els.adminItemsList.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = `admin-row${state.editingId === item.id ? ' is-editing' : ''}`;

      const thumb = document.createElement('img');
      thumb.className = 'admin-row-thumb';
      thumb.alt = item.title;
      attachPosterFallback(thumb, item.poster);

      const info = document.createElement('div');
      info.className = 'admin-row-info';

      const title = document.createElement('p');
      title.className = 'admin-row-title';
      title.textContent = item.title;

      const meta = document.createElement('div');
      meta.className = 'admin-row-meta';
      meta.textContent = `${item.type} • ${item.year} • ★ ${formatScore(item.rating)}`;

      info.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'admin-row-actions';

      if (state.pendingDeleteId === item.id) {
        const confirmYes = document.createElement('button');
        confirmYes.type = 'button';
        confirmYes.className = 'btn btn-danger btn-xs';
        confirmYes.textContent = 'Sil';
        confirmYes.addEventListener('click', () => {
          state.catalog = state.catalog.filter((entry) => entry.id !== item.id);
          if (state.editingId === item.id) {
            resetAdminForm();
          }
          state.pendingDeleteId = null;
          saveCatalog();
          renderCatalog();
          renderAdminList();
          showToast(`"${item.title}" silindi.`, 'success');
        });

        const confirmNo = document.createElement('button');
        confirmNo.type = 'button';
        confirmNo.className = 'btn btn-ghost btn-xs';
        confirmNo.textContent = 'İptal';
        confirmNo.addEventListener('click', () => {
          state.pendingDeleteId = null;
          renderAdminList();
        });

        actions.append(confirmYes, confirmNo);
      } else {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-secondary btn-xs';
        editBtn.textContent = 'Düzenle';
        editBtn.addEventListener('click', () => startEditingItem(item.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-ghost btn-xs';
        deleteBtn.textContent = 'Sil';
        deleteBtn.addEventListener('click', () => {
          state.pendingDeleteId = item.id;
          renderAdminList();
        });

        actions.append(editBtn, deleteBtn);
      }

      row.append(thumb, info, actions);
      els.adminItemsList.appendChild(row);
    });
  }

  function openAdminWorkspace() {
    els.resetConfirmBar.classList.add('hidden');
    state.pendingDeleteId = null;
    renderAdminList();
    openModal(els.adminModal);
  }

  // Olay Dinleyicileri
  function bindEvents() {
    els.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.tabButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        state.filterType = btn.dataset.type || 'all';
        renderCatalog();
      });
    });

    els.searchInput.addEventListener('input', () => {
      state.searchQuery = els.searchInput.value;
      els.searchClearBtn.classList.toggle('hidden', !state.searchQuery);
      renderCatalog();
    });

    els.searchClearBtn.addEventListener('click', () => {
      els.searchInput.value = '';
      state.searchQuery = '';
      els.searchClearBtn.classList.add('hidden');
      renderCatalog();
      els.searchInput.focus();
    });

    els.genreSelect.addEventListener('change', () => {
      state.filterGenre = els.genreSelect.value;
      renderCatalog();
    });

    els.sortSelect.addEventListener('change', () => {
      state.sortBy = els.sortSelect.value;
      renderCatalog();
    });

    const resetAllFilters = () => {
      state.filterType = 'all';
      state.filterGenre = 'all';
      state.searchQuery = '';
      els.searchInput.value = '';
      els.searchClearBtn.classList.add('hidden');
      els.genreSelect.value = 'all';
      els.tabButtons.forEach((b) => {
        const isAll = b.dataset.type === 'all';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-selected', String(isAll));
      });
      renderCatalog();
    };

    els.resetFiltersBtn.addEventListener('click', resetAllFilters);
    els.brandHome.addEventListener('click', (e) => {
      e.preventDefault();
      resetAllFilters();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Modal Kapatma
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.close);
        if (target) closeModal(target);
      });
    });

    [els.detailModal, els.loginModal, els.adminModal].forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          closeModal(overlay);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        [els.adminModal, els.loginModal, els.detailModal].forEach((modal) => {
          if (!modal.classList.contains('hidden')) {
            closeModal(modal);
          }
        });
      }
    });

    // Yönetici Girişi & Çıkış
    els.adminEntryBtn.addEventListener('click', () => {
      if (state.isAdmin) {
        openAdminWorkspace();
      } else {
        els.loginError.classList.add('hidden');
        els.adminPasswordInput.value = '';
        openModal(els.loginModal);
        setTimeout(() => els.adminPasswordInput.focus(), 50);
      }
    });

    els.togglePasswordBtn.addEventListener('click', () => {
      const isHidden = els.adminPasswordInput.type === 'password';
      els.adminPasswordInput.type = isHidden ? 'text' : 'password';
      els.togglePasswordBtn.textContent = isHidden ? 'Gizle' : 'Göster';
    });

    els.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (els.adminPasswordInput.value === ADMIN_PASSWORD) {
        state.isAdmin = true;
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        updateAdminHeaderUI();
        closeModal(els.loginModal);
        resetAdminForm();
        openAdminWorkspace();
        showToast('Yönetici paneline giriş yapıldı.', 'success');
      } else {
        els.loginError.classList.remove('hidden');
        els.adminPasswordInput.focus();
      }
    });

    els.adminLogoutBtn.addEventListener('click', () => {
      state.isAdmin = false;
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      updateAdminHeaderUI();
      if (!els.adminModal.classList.contains('hidden')) {
        closeModal(els.adminModal);
      }
      if (!els.detailModal.classList.contains('hidden')) {
        els.detailAdminActions.classList.add('hidden');
      }
      showToast('Yönetici oturumu kapatıldı.');
    });

    // Detay Ekranından Düzenlemeye Geç
    els.detailEditBtn.addEventListener('click', () => {
      const id = state.activeDetailId;
      closeModal(els.detailModal);
      if (state.isAdmin && id) {
        openAdminWorkspace();
        startEditingItem(id);
      }
    });

    // İzleyici Değerlendirmesi Gönder
    els.reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.activeDetailId) return;

      const author = els.reviewAuthor.value.trim();
      const score = Number(els.reviewScore.value);
      const comment = els.reviewComment.value.trim();

      if (!author || !comment || Number.isNaN(score)) return;

      if (!state.reviews[state.activeDetailId]) {
        state.reviews[state.activeDetailId] = [];
      }
      state.reviews[state.activeDetailId].unshift({
        author,
        score: Math.min(10, Math.max(1, score)),
        comment
      });
      saveReviews();
      renderReviews(state.activeDetailId);
      els.reviewForm.reset();
      els.reviewScore.value = '9';
      showToast('Değerlendirmeniz eklendi!', 'success');
    });

    // Admin Form İşlemleri
    els.itemPoster.addEventListener('input', () => {
      updatePosterPreview(els.itemPoster.value);
    });

    els.cancelEditBtn.addEventListener('click', resetAdminForm);

    els.itemForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const payload = {
        type: els.itemType.value === 'Dizi' ? 'Dizi' : 'Film',
        title: els.itemTitle.value.trim(),
        genre: els.itemGenre.value.trim(),
        year: Number(els.itemYear.value),
        rating: Number(formatScore(els.itemRating.value)),
        creator: els.itemCreator.value.trim(),
        duration: els.itemDuration.value.trim(),
        poster: els.itemPoster.value.trim(),
        summary: els.itemSummary.value.trim()
      };

      if (!payload.title || !payload.genre || !payload.poster || !payload.summary) {
        showToast('Lütfen zorunlu alanları doldurun.', 'error');
        return;
      }

      if (state.editingId) {
        const idx = state.catalog.findIndex((entry) => entry.id === state.editingId);
        if (idx !== -1) {
          state.catalog[idx] = { ...state.catalog[idx], ...payload };
          showToast(`"${payload.title}" güncellendi.`, 'success');
        }
      } else {
        const newItem = {
          id: generateId(payload.title),
          ...payload
        };
        state.catalog.unshift(newItem);
        showToast(`"${payload.title}" vitrine eklendi.`, 'success');
      }

      saveCatalog();
      renderCatalog();
      resetAdminForm();
    });

    els.adminListSearch.addEventListener('input', renderAdminList);

    els.adminResetCatalogBtn.addEventListener('click', () => {
      els.resetConfirmBar.classList.remove('hidden');
    });

    els.confirmResetNo.addEventListener('click', () => {
      els.resetConfirmBar.classList.add('hidden');
    });

    els.confirmResetYes.addEventListener('click', () => {
      state.catalog = DEFAULT_CATALOG.map((item) => ({ ...item }));
      saveCatalog();
      renderCatalog();
      resetAdminForm();
      els.resetConfirmBar.classList.add('hidden');
      showToast('Katalog varsayılan örneklere sıfırlandı.', 'success');
    });
  }

  // Başlatma
  function init() {
    state.catalog = loadCatalog();
    state.reviews = loadReviews();
    state.isAdmin = sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';

    updateAdminHeaderUI();
    bindEvents();
    renderCatalog();

    // Eğer adres çubuğunda detay bağlantısı varsa aç
    if (window.location.hash.startsWith('#/detay/')) {
      const targetId = window.location.hash.replace('#/detay/', '').trim();
      if (targetId) {
        openDetailModal(targetId);
      }
    }
  }

  init();
})();
