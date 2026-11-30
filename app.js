/**
 * ==============================================================================
 * SISTEM INVENTARIS LAB JARINGAN - JAVASCRIPT ENGINE
 * Penanggung Jawab: Muhammad Rafi (Absen 22 / Kelas 12 TKJ 2)
 * Pure Vanilla JavaScript (ES6+), Font Awesome Icons, Dark/Light Mode, 15 Default Data
 * ==============================================================================
 */

(function () {
  'use strict';

  // Constants & Storage Keys
  const STORAGE_KEY = 'tkj_inventaris_rafi_v3';
  const THEME_KEY = 'tkj_theme_mode_rafi';
  const JSON_DATA_URL = 'inventaris.json';

  // Application State
  const state = {
    metadata: {
      nama_lab: 'Lab Infrastruktur Jaringan & Server TKJ',
      penanggung_jawab: 'Muhammad Rafi',
      kelas: '12 TKJ 2',
      absen: '22'
    },
    items: [],
    theme: 'dark',
    searchQuery: '',
    filterCategory: '',
    filterCondition: '',
    filterBrand: '',
    filterRack: '',
    sortColumn: null, // null preserves unshift insertion order (newest items at top!)
    sortDirection: 'asc',
    lastAddedId: null,
    currentlyViewingId: null
  };

  // DOM Elements Cache
  const DOM = {
    // Theme
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    themeIcon: document.getElementById('themeIcon'),

    // Stats
    statTotalItems: document.getElementById('statTotalItems'),
    statTotalUnits: document.getElementById('statTotalUnits'),
    statGoodCount: document.getElementById('statGoodCount'),
    statGoodPercent: document.getElementById('statGoodPercent'),
    statWarningCount: document.getElementById('statWarningCount'),
    statWarningPercent: document.getElementById('statWarningPercent'),
    statDangerCount: document.getElementById('statDangerCount'),
    statDangerPercent: document.getElementById('statDangerPercent'),

    // Progress Bar
    barGood: document.getElementById('barGood'),
    barWarning: document.getElementById('barWarning'),
    barDanger: document.getElementById('barDanger'),
    legendGood: document.getElementById('legendGood'),
    legendWarning: document.getElementById('legendWarning'),
    legendDanger: document.getElementById('legendDanger'),
    readinessScore: document.getElementById('readinessScore'),
    syncTimestamp: document.getElementById('syncTimestamp'),

    // Table & Filters
    inventoryTableBody: document.getElementById('inventoryTableBody'),
    tableEmptyState: document.getElementById('tableEmptyState'),
    filterCountBadge: document.getElementById('filterCountBadge'),
    showingCount: document.getElementById('showingCount'),
    totalAvailableCount: document.getElementById('totalAvailableCount'),
    searchInput: document.getElementById('searchInput'),
    filterCategory: document.getElementById('filterCategory'),
    filterCondition: document.getElementById('filterCondition'),
    filterBrand: document.getElementById('filterBrand'),
    filterRack: document.getElementById('filterRack'),
    btnClearFilters: document.getElementById('btnClearFilters'),
    btnQuickFilterBaik: document.getElementById('btnQuickFilterBaik'),
    btnQuickFilterRusak: document.getElementById('btnQuickFilterRusak'),
    btnEmptyReset: document.getElementById('btnEmptyReset'),

    // Nav & Action Buttons
    btnOpenAddModal: document.getElementById('btnOpenAddModal'),
    btnResetDefault: document.getElementById('btnResetDefault'),
    btnExportJson: document.getElementById('btnExportJson'),
    btnExportExcel: document.getElementById('btnExportExcel'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnPrintReport: document.getElementById('btnPrintReport'),

    // Form Modal
    formModal: document.getElementById('formModal'),
    modalFormTitle: document.getElementById('modalFormTitle'),
    deviceForm: document.getElementById('deviceForm'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCancelModal: document.getElementById('btnCancelModal'),
    btnGenId: document.getElementById('btnGenId'),
    editOriginalId: document.getElementById('editOriginalId'),

    // Form Inputs
    formId: document.getElementById('formId'),
    formName: document.getElementById('formName'),
    formCategory: document.getElementById('formCategory'),
    formBrand: document.getElementById('formBrand'),
    formRack: document.getElementById('formRack'),
    formYear: document.getElementById('formYear'),
    formCondition: document.getElementById('formCondition'),
    formQty: document.getElementById('formQty'),
    formUnit: document.getElementById('formUnit'),
    formNotes: document.getElementById('formNotes'),

    // Detail Modal
    detailModal: document.getElementById('detailModal'),
    detailTitle: document.getElementById('detailTitle'),
    detailBody: document.getElementById('detailBody'),
    btnCloseDetail: document.getElementById('btnCloseDetail'),
    btnCloseDetailBottom: document.getElementById('btnCloseDetailBottom'),
    btnEditFromDetail: document.getElementById('btnEditFromDetail'),

    // Toast & Labels
    toastContainer: document.getElementById('toastContainer'),
    labNameDisplay: document.getElementById('labNameDisplay')
  };

  /**
   * Helper: Category Icon Mapping (Font Awesome)
   */
  function getCategoryIcon(cat) {
    if (!cat) return 'fa-solid fa-cube';
    if (cat.includes('Router')) return 'fa-solid fa-route';
    if (cat.includes('Switch')) return 'fa-solid fa-network-wired';
    if (cat.includes('Server')) return 'fa-solid fa-server';
    if (cat.includes('Wireless')) return 'fa-solid fa-wifi';
    if (cat.includes('Fiber')) return 'fa-solid fa-bolt-lightning';
    if (cat.includes('Tools')) return 'fa-solid fa-screwdriver-wrench';
    if (cat.includes('Komputer')) return 'fa-solid fa-desktop';
    return 'fa-solid fa-microchip';
  }

  /**
   * Run Initial Loading Preloader Animation (~2.4s Smooth Duration)
   */
  function runPreloader() {
    const preloader = document.getElementById('appPreloader');
    const bar = document.getElementById('preloaderBar');
    const percent = document.getElementById('preloaderPercent');
    const statusText = document.getElementById('preloaderStatusText');

    if (!preloader) return;

    let progress = 0;
    const steps = [
      { at: 20, text: 'Memuat modul jaringan & router...' },
      { at: 45, text: 'Memeriksa status perangkat lab...' },
      { at: 70, text: 'Sinkronisasi basis data inventaris...' },
      { at: 90, text: 'Menyiapkan antarmuka NetLab...' },
      { at: 100, text: 'Sistem siap digunakan' }
    ];

    const interval = setInterval(() => {
      // Smooth gradual progress increments (averaging ~3.5% per 70ms = ~2.0s + 450ms wait)
      const increment = progress < 50 ? (Math.random() * 4 + 2) : (Math.random() * 5 + 2.5);
      progress = Math.min(100, Math.round(progress + increment));

      if (bar) bar.style.width = `${progress}%`;
      if (percent) percent.textContent = `${progress}%`;

      const currentStep = steps.find(s => progress <= s.at) || steps[steps.length - 1];
      if (currentStep && statusText) {
        statusText.textContent = currentStep.text;
      }

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('fade-out');
          setTimeout(() => {
            preloader.style.display = 'none';
          }, 600);
        }, 450);
      }
    }, 70);
  }

  /**
   * Initialize Application
   */
  async function init() {
    initTheme();
    runPreloader();
    setupEventListeners();
    await loadData();
    populateDropdownFilters();
    render();
  }

  /**
   * Theme Management (Dark / Light Mode)
   */
  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);

    if (DOM.themeIcon) {
      if (theme === 'dark') {
        DOM.themeIcon.className = 'fa-solid fa-sun';
        DOM.btnThemeToggle.setAttribute('title', 'Beralih ke Light Mode');
      } else {
        DOM.themeIcon.className = 'fa-solid fa-moon';
        DOM.btnThemeToggle.setAttribute('title', 'Beralih ke Dark Mode');
      }
    }
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(`Mode tampilan diubah ke ${nextTheme === 'dark' ? 'Dark Mode Cyber' : 'Light Mode Clean'}`, 'info');
  }

  /**
   * Load data from localStorage or fetch default 15 items from JSON
   */
  async function loadData() {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.inventaris)) {
          state.items = parsed.inventaris;
          if (parsed.lab_info) {
            state.metadata = parsed.lab_info;
            if (DOM.labNameDisplay) {
              DOM.labNameDisplay.textContent = state.metadata.nama_lab || 'Lab Infrastruktur Jaringan & Server';
            }
          }
          updateTimestamp();
          return;
        }
      }
      // If not cached, fetch from JSON
      await fetchFromJSON();
    } catch (err) {
      console.warn('Gagal memuat cache, beralih ke file JSON:', err);
      await fetchFromJSON();
    }
  }

  /**
   * Fetch 15 Default items from data/inventaris.json
   */
  async function fetchFromJSON() {
    try {
      const response = await fetch(JSON_DATA_URL);
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      const data = await response.json();
      state.items = (data.inventaris || []).slice(0, 15);
      if (data.lab_info) {
        state.metadata = data.lab_info;
        if (DOM.labNameDisplay) {
          DOM.labNameDisplay.textContent = state.metadata.nama_lab;
        }
      }
      saveToStorage();
      updateTimestamp();
    } catch (error) {
      console.error('Gagal mengambil data JSON:', error);
      showToast('Gagal memuat inventaris.json. Pastikan file tersedia.', 'error');
    }
  }

  /**
   * Save current state to localStorage
   */
  function saveToStorage() {
    try {
      const payload = {
        lab_info: state.metadata,
        inventaris: state.items
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      updateTimestamp();
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }

  function updateTimestamp() {
    if (DOM.syncTimestamp) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      DOM.syncTimestamp.textContent = `Tersinkronisasi ${timeStr} (Default 15 Data)`;
    }
  }

  /**
   * Reset data back to default 15 data in data/inventaris.json
   */
  async function resetToDefault() {
    if (confirm('Kembalikan inventaris ke 15 data awal default dari inventaris.json? Data modifikasi saat ini akan ditimpa kembali ke 15 item awal.')) {
      localStorage.removeItem(STORAGE_KEY);
      await fetchFromJSON();
      populateDropdownFilters();
      render();
      showToast('Data berhasil direset kembali ke 15 data default!', 'success');
    }
  }

  /**
   * Dynamic Filter Dropdowns (Brand & Rack)
   */
  function populateDropdownFilters() {
    // Unique brands
    const brands = [...new Set(state.items.map(item => item.merk).filter(Boolean))].sort();
    const currentBrand = DOM.filterBrand.value;
    DOM.filterBrand.innerHTML = '<option value="">Semua Merk / Brand</option>';
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      DOM.filterBrand.appendChild(opt);
    });
    DOM.filterBrand.value = brands.includes(currentBrand) ? currentBrand : '';

    // Unique racks
    const racks = [...new Set(state.items.map(item => item.rak_meja).filter(Boolean))].sort();
    const currentRack = DOM.filterRack.value;
    DOM.filterRack.innerHTML = '<option value="">Semua Rak / Meja</option>';
    racks.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      DOM.filterRack.appendChild(opt);
    });
    DOM.filterRack.value = racks.includes(currentRack) ? currentRack : '';
  }

  /**
   * Get filtered and sorted list
   */
  function getFilteredItems() {
    const q = state.searchQuery.toLowerCase().trim();

    return state.items.filter(item => {
      // Query search
      if (q) {
        const matchSearch =
          (item.id && item.id.toLowerCase().includes(q)) ||
          (item.nama && item.nama.toLowerCase().includes(q)) ||
          (item.kategori && item.kategori.toLowerCase().includes(q)) ||
          (item.merk && item.merk.toLowerCase().includes(q)) ||
          (item.rak_meja && item.rak_meja.toLowerCase().includes(q)) ||
          (item.keterangan && item.keterangan.toLowerCase().includes(q));

        if (!matchSearch) return false;
      }

      // Category filter
      if (state.filterCategory && item.kategori !== state.filterCategory) {
        return false;
      }

      // Condition filter
      if (state.filterCondition && item.kondisi !== state.filterCondition) {
        return false;
      }

      // Brand filter
      if (state.filterBrand && item.merk !== state.filterBrand) {
        return false;
      }

      // Rack filter
      if (state.filterRack && item.rak_meja !== state.filterRack) {
        return false;
      }

      return true;
    });

    // ONLY sort if user explicitly clicked a column header to sort!
    if (state.sortColumn) {
      filtered.sort((a, b) => {
        let valA = a[state.sortColumn];
        let valB = b[state.sortColumn];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    // Default: completely untouched array insertion order (newest unshifted item strictly at index 0)
    return filtered;
  }

  /**
   * Render Everything: Stats, Progress Bars, Table
   */
  function render() {
    renderStatsAndProgress();
    renderTable();
  }

  /**
   * Compute and Render Statistics & Multi-Segment Progress Bar
   */
  function renderStatsAndProgress() {
    const totalItems = state.items.length;
    let totalUnits = 0;
    let goodCount = 0;
    let goodUnits = 0;
    let warningCount = 0;
    let warningUnits = 0;
    let dangerCount = 0;
    let dangerUnits = 0;

    state.items.forEach(item => {
      const qty = parseInt(item.jumlah, 10) || 1;
      totalUnits += qty;

      if (item.kondisi === 'Baik') {
        goodCount++;
        goodUnits += qty;
      } else if (item.kondisi === 'Rusak Ringan') {
        warningCount++;
        warningUnits += qty;
      } else if (item.kondisi === 'Rusak Berat') {
        dangerCount++;
        dangerUnits += qty;
      }
    });

    // Update Minimalist Cards (Pilihan 6A)
    DOM.statTotalItems.textContent = totalItems;
    DOM.statTotalUnits.textContent = `${totalUnits} Fisik Unit`;

    DOM.statGoodCount.textContent = goodCount;
    const goodPercent = totalItems > 0 ? Math.round((goodCount / totalItems) * 100) : 0;
    DOM.statGoodPercent.textContent = `${goodPercent}%`;

    DOM.statWarningCount.textContent = warningCount;
    const warningPercent = totalItems > 0 ? Math.round((warningCount / totalItems) * 100) : 0;
    DOM.statWarningPercent.textContent = `${warningPercent}%`;

    DOM.statDangerCount.textContent = dangerCount;
    const dangerPercent = totalItems > 0 ? Math.round((dangerCount / totalItems) * 100) : 0;
    DOM.statDangerPercent.textContent = `${dangerPercent}%`;

    // Update Progress Bars (Pilihan 6B)
    const pGood = totalItems > 0 ? ((goodCount / totalItems) * 100).toFixed(1) : 0;
    const pWarning = totalItems > 0 ? ((warningCount / totalItems) * 100).toFixed(1) : 0;
    const pDanger = totalItems > 0 ? ((dangerCount / totalItems) * 100).toFixed(1) : 0;

    DOM.barGood.style.width = `${pGood}%`;
    DOM.barWarning.style.width = `${pWarning}%`;
    DOM.barDanger.style.width = `${pDanger}%`;

    DOM.legendGood.textContent = `${pGood}% (${goodUnits} Unit)`;
    DOM.legendWarning.textContent = `${pWarning}% (${warningUnits} Unit)`;
    DOM.legendDanger.textContent = `${pDanger}% (${dangerUnits} Unit)`;

    // Lab Readiness Score
    const score = totalItems > 0 ? Math.round((goodCount + (warningCount * 0.5)) / totalItems * 100) : 0;
    DOM.readinessScore.textContent = `${score}% Kesiapan Praktik`;
    if (score >= 80) {
      DOM.readinessScore.style.color = 'var(--color-success)';
    } else if (score >= 60) {
      DOM.readinessScore.style.color = 'var(--color-warning)';
    } else {
      DOM.readinessScore.style.color = 'var(--color-danger)';
    }
  }

  /**
   * Render Interactive Data Table (Pilihan 3A)
   */
  function renderTable() {
    const filtered = getFilteredItems();
    DOM.inventoryTableBody.innerHTML = '';

    DOM.filterCountBadge.textContent = `${filtered.length} Perangkat`;
    DOM.showingCount.textContent = filtered.length;
    DOM.totalAvailableCount.textContent = state.items.length;

    if (filtered.length === 0) {
      DOM.tableEmptyState.style.display = 'block';
      return;
    } else {
      DOM.tableEmptyState.style.display = 'none';
    }

    filtered.forEach((item, index) => {
      const tr = document.createElement('tr');
      if (state.lastAddedId && item.id === state.lastAddedId) {
        tr.classList.add('row-new-highlight');
      }

      // Condition badge styling - clean modern dot
      let condClass = 'baik';
      let condLabel = 'Baik';

      if (item.kondisi === 'Rusak Ringan') {
        condClass = 'rusak-ringan';
        condLabel = 'Rusak Ringan';
      } else if (item.kondisi === 'Rusak Berat') {
        condClass = 'rusak-berat';
        condLabel = 'Rusak Berat';
      }

      const catIcon = getCategoryIcon(item.kategori);

      tr.innerHTML = `
        <td style="text-align: center; color: var(--text-muted); font-family: var(--font-mono); font-size: 0.74rem;">
          ${index + 1}
        </td>
        <td>
          <span class="cell-code">${escapeHtml(item.id)}</span>
        </td>
        <td>
          <span class="device-title btn-title-view" data-id="${item.id}" style="cursor: pointer;" title="Lihat detail spesifikasi">${escapeHtml(item.nama)}</span>
        </td>
        <td>
          <span class="badge-category">
            <i class="${catIcon}"></i> ${escapeHtml(item.kategori || '-')}
          </span>
        </td>
        <td>
          <span class="badge-brand">${escapeHtml(item.merk || '-')}</span>
        </td>
        <td>
          <span class="badge-rack">
            ${escapeHtml(item.rak_meja || '-')}
          </span>
        </td>
        <td>
          <span class="badge-year">${escapeHtml(item.tahun || '-')}</span>
        </td>
        <td>
          <span class="badge-condition ${condClass}">
            <span class="pulse-dot-sm" style="width: 6px; height: 6px; border-radius: 50%; background: currentColor;"></span>
            <span>${condLabel}</span>
          </span>
        </td>
        <td style="text-align: right;">
          <span class="badge-qty">${item.jumlah || 1}</span> <span style="font-size: 0.7rem; color: var(--text-muted);">${escapeHtml(item.satuan || 'Unit')}</span>
        </td>
        <td style="text-align: center;">
          <div class="row-actions">
            <button class="action-btn btn-view" data-id="${item.id}" title="Lihat Detail">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="action-btn btn-edit" data-id="${item.id}" title="Edit Data">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="action-btn btn-delete" data-id="${item.id}" title="Hapus Data">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      `;

      DOM.inventoryTableBody.appendChild(tr);
    });

    // Attach row events
    DOM.inventoryTableBody.querySelectorAll('.btn-view, .btn-title-view').forEach(btn => {
      btn.addEventListener('click', () => openDetailModal(btn.getAttribute('data-id')));
    });

    DOM.inventoryTableBody.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
    });

    DOM.inventoryTableBody.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteItem(btn.getAttribute('data-id')));
    });
  }

  /**
   * Sort Handler
   */
  function handleSort(col) {
    if (state.sortColumn === col) {
      state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortColumn = col;
      state.sortDirection = 'asc';
    }

    // Update table header arrows
    document.querySelectorAll('.cyber-table th.sortable').forEach(th => {
      th.classList.remove('active');
      const arrow = th.querySelector('.sort-arrow');
      if (th.getAttribute('data-sort') === state.sortColumn) {
        th.classList.add('active');
        arrow.textContent = state.sortDirection === 'asc' ? '▲' : '▼';
      } else {
        arrow.textContent = '↕';
      }
    });

    renderTable();
  }

  /**
   * Open Add Modal (Pilihan 4A)
   */
  function openAddModal() {
    DOM.modalFormTitle.innerHTML = '<i class="fa-solid fa-circle-plus"></i> Tambah Perangkat Baru';
    DOM.deviceForm.reset();
    DOM.editOriginalId.value = '';
    DOM.formYear.value = new Date().getFullYear();
    DOM.formQty.value = 1;
    DOM.formUnit.value = 'Unit';
    DOM.formCondition.value = 'Baik';

    generateNextId();
    DOM.formModal.classList.add('active');
  }

  /**
   * Open Edit Modal
   */
  function openEditModal(id) {
    const item = state.items.find(i => i.id === id);
    if (!item) return;

    DOM.modalFormTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Edit Perangkat: ${escapeHtml(item.id)}`;
    DOM.editOriginalId.value = item.id;
    DOM.formId.value = item.id;
    DOM.formName.value = item.nama || '';
    DOM.formCategory.value = item.kategori || '';
    DOM.formBrand.value = item.merk || '';
    DOM.formRack.value = item.rak_meja || '';
    DOM.formYear.value = item.tahun || new Date().getFullYear();
    DOM.formCondition.value = item.kondisi || 'Baik';
    DOM.formQty.value = item.jumlah || 1;
    DOM.formUnit.value = item.satuan || 'Unit';
    DOM.formNotes.value = item.keterangan || '';

    closeDetailModal();
    DOM.formModal.classList.add('active');
  }

  /**
   * Close Form Modal
   */
  function closeFormModal() {
    DOM.formModal.classList.remove('active');
    DOM.deviceForm.reset();
  }

  /**
   * Generate Next Unique ID based on Category
   */
  function generateNextId() {
    const category = DOM.formCategory.value || 'Umum';
    let prefix = 'TKJ-DEV';

    if (category.includes('Router')) prefix = 'TKJ-RTR';
    else if (category.includes('Switch')) prefix = 'TKJ-SWT';
    else if (category.includes('Server')) prefix = 'TKJ-SRV';
    else if (category.includes('Wireless')) prefix = 'TKJ-WRL';
    else if (category.includes('Fiber')) prefix = 'TKJ-FBR';
    else if (category.includes('Tools')) prefix = 'TKJ-TLS';
    else if (category.includes('Komputer')) prefix = 'TKJ-PC';

    let maxNum = 0;
    state.items.forEach(item => {
      if (item.id && item.id.startsWith(prefix)) {
        const parts = item.id.split('-');
        const lastPart = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(lastPart) && lastPart > maxNum) {
          maxNum = lastPart;
        }
      }
    });

    const nextNum = String(maxNum + 1).padStart(3, '0');
    DOM.formId.value = `${prefix}-${nextNum}`;
  }

  /**
   * Form Submit Handler (Create / Update)
   */
  function handleFormSubmit(e) {
    e.preventDefault();

    const id = DOM.formId.value.trim().toUpperCase();
    const originalId = DOM.editOriginalId.value;
    const isEdit = Boolean(originalId);

    // Duplicate check
    if (!isEdit || (isEdit && id !== originalId)) {
      const exists = state.items.some(i => i.id.toUpperCase() === id);
      if (exists) {
        showToast(`ID Aset "${id}" sudah terdaftar di sistem! Gunakan ID lain.`, 'error');
        DOM.formId.focus();
        return;
      }
    }

    const payload = {
      id: id,
      nama: DOM.formName.value.trim(),
      kategori: DOM.formCategory.value,
      merk: DOM.formBrand.value.trim(),
      rak_meja: DOM.formRack.value.trim(),
      tahun: parseInt(DOM.formYear.value, 10) || new Date().getFullYear(),
      kondisi: DOM.formCondition.value,
      jumlah: parseInt(DOM.formQty.value, 10) || 1,
      satuan: DOM.formUnit.value,
      keterangan: DOM.formNotes.value.trim()
    };

    if (isEdit) {
      const index = state.items.findIndex(i => i.id === originalId);
      if (index !== -1) {
        state.items[index] = payload;
        showToast(`Perangkat ${id} berhasil diperbarui!`, 'success');
      }
    } else {
      // Place at the very top (index 0)
      state.items.unshift(payload);
      
      // Reset active search & filters so the new item is immediately visible at the top
      state.sortColumn = null;
      state.searchQuery = '';
      DOM.searchInput.value = '';
      state.filterCategory = '';
      DOM.filterCategory.value = '';
      state.filterCondition = '';
      DOM.filterCondition.value = '';
      state.filterBrand = '';
      DOM.filterBrand.value = '';
      state.filterRack = '';
      DOM.filterRack.value = '';

      // Reset sort header indicators
      document.querySelectorAll('.cyber-table th.sortable').forEach(th => {
        th.classList.remove('active');
        const arrow = th.querySelector('.sort-arrow');
        if (arrow) arrow.textContent = '↕';
      });

      state.lastAddedId = id;
      showToast(`Perangkat baru ${id} berhasil ditambahkan di urutan paling atas!`, 'success');
    }

    saveToStorage();
    populateDropdownFilters();
    render();
    closeFormModal();
  }

  /**
   * Delete Item
   */
  function deleteItem(id) {
    const item = state.items.find(i => i.id === id);
    if (!item) return;

    if (confirm(`Yakin ingin menghapus perangkat "${item.nama}" (${item.id}) dari inventaris?`)) {
      state.items = state.items.filter(i => i.id !== id);
      saveToStorage();
      populateDropdownFilters();
      render();
      showToast(`Perangkat ${id} telah dihapus dari inventaris.`, 'success');
    }
  }

  /**
   * Open Detail Modal (Quick View)
   */
  function openDetailModal(id) {
    const item = state.items.find(i => i.id === id);
    if (!item) return;

    state.currentlyViewingId = id;
    DOM.detailTitle.innerHTML = `<i class="fa-solid fa-microchip"></i> ${escapeHtml(item.id)} - ${escapeHtml(item.nama)}`;

    let condColor = 'var(--neon-green)';
    let condIcon = 'fa-solid fa-circle-check';
    if (item.kondisi === 'Rusak Ringan') {
      condColor = 'var(--neon-amber)';
      condIcon = 'fa-solid fa-triangle-exclamation';
    } else if (item.kondisi === 'Rusak Berat') {
      condColor = 'var(--neon-red)';
      condIcon = 'fa-solid fa-circle-xmark';
    }

    const catIcon = getCategoryIcon(item.kategori);

    DOM.detailBody.innerHTML = `
      <div style="background: var(--bg-surface); border: 1px solid var(--border-cyber); border-radius: 8px; padding: 1rem; margin-bottom: 1.2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
        <div>
          <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">
            <i class="fa-solid fa-barcode"></i> Barcode Aset / Serial Lab
          </div>
          <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 700; color: var(--neon-cyan); letter-spacing: 2px;">
            *${escapeHtml(item.id)}*
          </div>
          <div style="font-size: 0.7rem; color: var(--text-secondary); margin-top: 0.2rem;">
            <i class="fa-solid fa-user-shield"></i> Admin: Muhammad Rafi (XII TKJ 2)
          </div>
        </div>
        <div style="background: #ffffff; padding: 6px; border-radius: 6px; display: inline-flex;">
          <!-- SVG Barcode Representation -->
          <svg width="130" height="42" viewBox="0 0 130 42">
            <rect width="130" height="42" fill="#ffffff" />
            <g fill="#070a13">
              <rect x="5" y="4" width="3" height="34" />
              <rect x="11" y="4" width="2" height="34" />
              <rect x="16" y="4" width="4" height="34" />
              <rect x="23" y="4" width="1" height="34" />
              <rect x="27" y="4" width="5" height="34" />
              <rect x="35" y="4" width="2" height="34" />
              <rect x="40" y="4" width="3" height="34" />
              <rect x="46" y="4" width="1" height="34" />
              <rect x="50" y="4" width="4" height="34" />
              <rect x="57" y="4" width="2" height="34" />
              <rect x="62" y="4" width="3" height="34" />
              <rect x="68" y="4" width="5" height="34" />
              <rect x="76" y="4" width="2" height="34" />
              <rect x="81" y="4" width="4" height="34" />
              <rect x="88" y="4" width="1" height="34" />
              <rect x="92" y="4" width="3" height="34" />
              <rect x="98" y="4" width="4" height="34" />
              <rect x="105" y="4" width="2" height="34" />
              <rect x="110" y="4" width="5" height="34" />
              <rect x="118" y="4" width="2" height="34" />
              <rect x="123" y="4" width="3" height="34" />
            </g>
          </svg>
        </div>
      </div>

      <div class="form-grid">
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-microchip"></i> Nama Perangkat</span>
          <span class="detail-value">${escapeHtml(item.nama)}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="${catIcon}"></i> Kategori</span>
          <span class="detail-value">${escapeHtml(item.kategori || '-')}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-tag"></i> Merk / Brand</span>
          <span class="detail-value" style="color: var(--neon-cyan);">${escapeHtml(item.merk || '-')}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-location-dot"></i> Nomor Rak / Meja</span>
          <span class="detail-value">${escapeHtml(item.rak_meja || '-')}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-calendar-days"></i> Tahun Pengadaan</span>
          <span class="detail-value" style="font-family: var(--font-mono);">${escapeHtml(item.tahun || '-')}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="${condIcon}"></i> Kondisi Alat</span>
          <span class="detail-value" style="color: ${condColor};">
            <i class="${condIcon}"></i> ${escapeHtml(item.kondisi || '-')}
          </span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-cubes-stacked"></i> Jumlah Fisik</span>
          <span class="detail-value">${item.jumlah || 1} ${escapeHtml(item.satuan || 'Unit')}</span>
        </div>
        <div class="detail-item-card">
          <span class="detail-label"><i class="fa-solid fa-building-columns"></i> Laboratorium</span>
          <span class="detail-value">Lab Jaringan & Server TKJ 2</span>
        </div>
        <div class="detail-item-card col-span-2">
          <span class="detail-label"><i class="fa-solid fa-comment-dots"></i> Keterangan / Catatan Spesifikasi</span>
          <span class="detail-value" style="font-weight: normal; font-size: 0.82rem; line-height: 1.6; color: var(--text-secondary);">
            ${escapeHtml(item.keterangan || 'Tidak ada catatan spesifikasi tambahan untuk perangkat ini.')}
          </span>
        </div>
      </div>
    `;

    DOM.detailModal.classList.add('active');
  }

  /**
   * Close Detail Modal
   */
  function closeDetailModal() {
    DOM.detailModal.classList.remove('active');
    state.currentlyViewingId = null;
  }

  /**
   * Export Current Data as JSON
   */
  function exportJSON() {
    const data = {
      lab_info: state.metadata,
      waktu_ekspor: new Date().toISOString(),
      inventaris: state.items
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventaris-lab-tkj-muhammad-rafi-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('File JSON berhasil diunduh!', 'success');
  }

  /**
   * Helper to get items to export (respecting any active filters/search)
   */
  function getItemsForExport() {
    const filtered = getFilteredItems();
    return filtered.length > 0 ? filtered : state.items;
  }

  /**
   * Export as Formatted Microsoft Excel (.xls) Spreadsheet
   * Generates a fully-styled, bordered table with student identity & summary
   */
  function exportExcel() {
    const items = getItemsForExport();
    if (!items.length) {
      showToast('Tidak ada data inventaris untuk diekspor!', 'warning');
      return;
    }

    const totalUnits = items.reduce((acc, curr) => acc + (Number(curr.jumlah) || 1), 0);
    const countBaik = items.filter(i => i.kondisi === 'Baik').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);
    const countRingan = items.filter(i => i.kondisi === 'Rusak Ringan').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);
    const countBerat = items.filter(i => i.kondisi === 'Rusak Berat').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);

    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';

    let tableRows = '';
    items.forEach((item, idx) => {
      const rowBg = idx % 2 === 0 ? 'bg-even' : 'bg-odd';
      let condClass = 'badge-baik';
      if (item.kondisi === 'Rusak Ringan') condClass = 'badge-ringan';
      else if (item.kondisi === 'Rusak Berat') condClass = 'badge-berat';

      tableRows += `
        <tr class="${rowBg}">
          <td class="td-cell text-center" style="font-weight: 500;">${idx + 1}</td>
          <td class="td-cell cell-id">${escapeHtml(item.id)}</td>
          <td class="td-cell cell-name">${escapeHtml(item.nama)}</td>
          <td class="td-cell text-left">${escapeHtml(item.kategori || '-')}</td>
          <td class="td-cell text-center">${escapeHtml(item.merk || '-')}</td>
          <td class="td-cell text-left">${escapeHtml(item.rak_meja || '-')}</td>
          <td class="td-cell text-center">${escapeHtml(item.tahun || '-')}</td>
          <td class="td-cell ${condClass}">${escapeHtml(item.kondisi || '-')}</td>
          <td class="td-cell text-right" style="font-weight: bold; mso-number-format:'\\#\\,\\#\\#0';">${item.jumlah || 1}</td>
          <td class="td-cell text-center">${escapeHtml(item.satuan || 'Unit')}</td>
          <td class="td-cell text-left" style="color: #475569; font-size: 9pt;">${escapeHtml(item.keterangan || '-')}</td>
        </tr>
      `;
    });

    const excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" 
            xmlns:x="urn:schemas-microsoft-com:office:excel" 
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Inventaris Lab TKJ</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                  <x:Print>
                    <x:ValidPrinterInfo/>
                    <x:PaperSizeIndex>9</x:PaperSizeIndex>
                    <x:HorizontalResolution>600</x:HorizontalResolution>
                    <x:VerticalResolution>600</x:VerticalResolution>
                  </x:Print>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body, table, td, th {
            font-family: 'Segoe UI', Calibri, Arial, sans-serif;
            font-size: 10pt;
            color: #0f172a;
          }
          table {
            border-collapse: collapse;
            table-layout: auto;
            width: 100%;
          }
          .header-banner {
            background-color: #0f172a;
            color: #38bdf8;
            font-size: 14pt;
            font-weight: bold;
            text-align: center;
            height: 40px;
            vertical-align: middle;
            border: 1px solid #0f172a;
          }
          .sub-banner {
            background-color: #1e293b;
            color: #f8fafc;
            font-size: 10pt;
            font-weight: 600;
            text-align: center;
            height: 26px;
            vertical-align: middle;
            border: 1px solid #1e293b;
          }
          .meta-box {
            background-color: #f8fafc;
            color: #334155;
            font-size: 9pt;
            padding: 6px 10px;
            border: 1px solid #cbd5e1;
            vertical-align: middle;
          }
          .meta-title {
            font-weight: bold;
            color: #0f172a;
          }
          .th-col {
            background-color: #0284c7;
            color: #ffffff;
            font-weight: bold;
            font-size: 9.5pt;
            text-align: center;
            vertical-align: middle;
            height: 32px;
            border: 1px solid #0369a1;
            padding: 6px 8px;
          }
          .td-cell {
            border: 1px solid #cbd5e1;
            padding: 6px 8px;
            font-size: 9.5pt;
            vertical-align: middle;
          }
          .bg-even {
            background-color: #ffffff;
          }
          .bg-odd {
            background-color: #f8fafc;
          }
          .text-center {
            text-align: center;
          }
          .text-right {
            text-align: right;
          }
          .text-left {
            text-align: left;
          }
          .cell-id {
            font-family: 'Consolas', 'Courier New', monospace;
            font-weight: bold;
            color: #0284c7;
            text-align: center;
          }
          .cell-name {
            font-weight: 600;
            color: #0f172a;
          }
          .badge-baik {
            background-color: #dcfce7;
            color: #15803d;
            font-weight: bold;
            text-align: center;
            border: 1px solid #bbf7d0;
          }
          .badge-ringan {
            background-color: #fef3c7;
            color: #b45309;
            font-weight: bold;
            text-align: center;
            border: 1px solid #fde68a;
          }
          .badge-berat {
            background-color: #fee2e2;
            color: #b91c1c;
            font-weight: bold;
            text-align: center;
            border: 1px solid #fecaca;
          }
          .total-row {
            background-color: #e2e8f0;
            font-weight: bold;
            color: #0f172a;
            border-top: 2px solid #0284c7;
            border-bottom: 2px solid #0284c7;
            height: 30px;
          }
        </style>
      </head>
      <body>
        <table>
          <colgroup>
            <col width="45">
            <col width="125">
            <col width="280">
            <col width="140">
            <col width="110">
            <col width="140">
            <col width="65">
            <col width="110">
            <col width="70">
            <col width="65">
            <col width="340">
          </colgroup>
          <tr>
            <th colspan="11" class="header-banner">LAPORAN DATA INVENTARIS PERANGKAT LABORATORIUM TKJ</th>
          </tr>
          <tr>
            <th colspan="11" class="sub-banner">LAB INFRASTRUKTUR JARINGAN & SERVER &bull; TAHUN AJARAN 2025/2026</th>
          </tr>
          <tr>
            <td colspan="4" class="meta-box"><span class="meta-title">Penanggung Jawab:</span> Muhammad Rafi</td>
            <td colspan="3" class="meta-box"><span class="meta-title">Kelas / Absen:</span> 12 TKJ 2 (Absen: 22)</td>
            <td colspan="4" class="meta-box"><span class="meta-title">Waktu Ekspor:</span> ${dateStr}, ${timeStr}</td>
          </tr>
          <tr>
            <td colspan="4" class="meta-box"><span class="meta-title">Total Perangkat:</span> ${items.length} Jenis Perangkat</td>
            <td colspan="3" class="meta-box"><span class="meta-title">Total Unit Fisik:</span> ${totalUnits} Unit</td>
            <td colspan="4" class="meta-box"><span class="meta-title">Status Kondisi:</span> ${countBaik} Baik &bull; ${countRingan} Rusak Ringan &bull; ${countBerat} Rusak Berat</td>
          </tr>
          <tr>
            <td colspan="11" style="height: 12px; border: none;"></td>
          </tr>
          <thead>
            <tr>
              <th class="th-col">No</th>
              <th class="th-col">ID Aset</th>
              <th class="th-col">Nama Perangkat</th>
              <th class="th-col">Kategori</th>
              <th class="th-col">Merk / Brand</th>
              <th class="th-col">Lokasi Rak / Meja</th>
              <th class="th-col">Tahun</th>
              <th class="th-col">Kondisi Fisik</th>
              <th class="th-col">Jumlah</th>
              <th class="th-col">Satuan</th>
              <th class="th-col">Spesifikasi & Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr class="total-row">
              <td colspan="8" class="td-cell text-right" style="font-weight: bold;">TOTAL KESELURUHAN UNIT FISIK:</td>
              <td class="td-cell text-right" style="font-weight: bold; font-size: 11pt; color: #0284c7;">${totalUnits}</td>
              <td class="td-cell text-center" style="font-weight: bold;">Unit</td>
              <td class="td-cell"></td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="11" style="height: 25px; border: none;"></td>
            </tr>
            <tr>
              <td colspan="4" style="border: none; text-align: center; vertical-align: top;">
                <div style="font-size: 9.5pt; color: #334155;">Mengetahui,</div>
                <div style="font-weight: bold; font-size: 10pt; margin-top: 3px; margin-bottom: 55px;">Kepala Program Keahlian TKJ</div>
                <div style="font-weight: bold; text-decoration: underline;">( .................................................... )</div>
                <div style="font-size: 8.5pt; color: #64748b; margin-top: 2px;">NIP. ....................................................</div>
              </td>
              <td colspan="3" style="border: none;"></td>
              <td colspan="4" style="border: none; text-align: center; vertical-align: top;">
                <div style="font-size: 9.5pt; color: #334155;">Disahkan pada ${dateStr}</div>
                <div style="font-weight: bold; font-size: 10pt; margin-top: 3px; margin-bottom: 55px;">Petugas Administrator Lab TKJ</div>
                <div style="font-weight: bold; text-decoration: underline; color: #0284c7;">Muhammad Rafi</div>
                <div style="font-size: 8.5pt; color: #64748b; margin-top: 2px;">NIS / Absen: 22 &bull; Kelas 12 TKJ 2</div>
              </td>
            </tr>
          </tfoot>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-inventaris-lab-tkj-rafi.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Berhasil mengunduh laporan Excel (.xls) rapi untuk ${items.length} perangkat!`, 'success');
  }

  /**
   * Export Clean Delimited CSV (.csv) Report
   * Features sep=; directive, UTF-8 BOM, and escaped cells for neat Excel opening
   */
  function exportCSV() {
    const items = getItemsForExport();
    if (!items.length) {
      showToast('Tidak ada data inventaris untuk diekspor!', 'warning');
      return;
    }

    const totalUnits = items.reduce((acc, curr) => acc + (Number(curr.jumlah) || 1), 0);
    const countBaik = items.filter(i => i.kondisi === 'Baik').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);
    const countRingan = items.filter(i => i.kondisi === 'Rusak Ringan').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);
    const countBerat = items.filter(i => i.kondisi === 'Rusak Berat').reduce((a, c) => a + (Number(c.jumlah) || 1), 0);

    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    // Helper to safely format CSV cells
    const cleanCell = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""').replace(/[\r\n]+/g, ' ');
      return `"${str}"`;
    };

    const lines = [
      'sep=;',
      `${cleanCell('LAPORAN DATA INVENTARIS LABORATORIUM TEKNIK KOMPUTER & JARINGAN')};;;;;;;;;;`,
      `${cleanCell('Lab: Lab Infrastruktur Jaringan & Server TKJ')};${cleanCell('Admin: Muhammad Rafi (Absen 22 - 12 TKJ 2)')};${cleanCell('Waktu Ekspor: ' + dateStr + ', ' + timeStr)};;;;;;;;`,
      `${cleanCell('Total Aset: ' + items.length + ' Jenis')};${cleanCell('Total Unit: ' + totalUnits + ' Fisik Unit')};${cleanCell('Kondisi: ' + countBaik + ' Baik, ' + countRingan + ' Rusak Ringan, ' + countBerat + ' Rusak Berat')};;;;;;;;`,
      ';;;;;;;;;;',
      [
        cleanCell('No'),
        cleanCell('ID Aset'),
        cleanCell('Nama Perangkat'),
        cleanCell('Kategori'),
        cleanCell('Merk / Brand'),
        cleanCell('Lokasi Rak / Meja'),
        cleanCell('Tahun Pengadaan'),
        cleanCell('Kondisi Fisik'),
        cleanCell('Jumlah'),
        cleanCell('Satuan'),
        cleanCell('Spesifikasi / Keterangan')
      ].join(';')
    ];

    items.forEach((item, idx) => {
      lines.push([
        idx + 1,
        cleanCell(item.id),
        cleanCell(item.nama),
        cleanCell(item.kategori),
        cleanCell(item.merk),
        cleanCell(item.rak_meja),
        item.tahun || '',
        cleanCell(item.kondisi),
        item.jumlah || 1,
        cleanCell(item.satuan || 'Unit'),
        cleanCell(item.keterangan || '')
      ].join(';'));
    });

    // Summary line
    lines.push([
      '""',
      '""',
      '""',
      '""',
      '""',
      '""',
      '""',
      cleanCell('TOTAL KESELURUHAN UNIT'),
      totalUnits,
      cleanCell('Unit'),
      '""'
    ].join(';'));

    const csvContent = lines.join('\r\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-inventaris-lab-tkj-rafi.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Berhasil mengunduh ${items.length} data dalam format CSV rapi!`, 'success');
  }

  // Backward compatibility alias
  const printReport = exportExcel;

  /**
   * Toast Notification Helper with Font Awesome Icons
   */
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconHtml = '<i class="fa-solid fa-circle-info" style="color: var(--neon-cyan);"></i>';
    if (type === 'success') {
      iconHtml = '<i class="fa-solid fa-circle-check" style="color: var(--neon-green);"></i>';
    } else if (type === 'error') {
      iconHtml = '<i class="fa-solid fa-circle-xmark" style="color: var(--neon-red);"></i>';
    }

    toast.innerHTML = `
      ${iconHtml}
      <span style="flex: 1;">${escapeHtml(message)}</span>
    `;

    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3500);
  }

  /**
   * Escape HTML to prevent XSS
   */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Event Listeners Registration
   */
  function setupEventListeners() {
    // Theme toggle
    if (DOM.btnThemeToggle) {
      DOM.btnThemeToggle.addEventListener('click', toggleTheme);
    }

    // Search input
    DOM.searchInput.addEventListener('input', e => {
      state.searchQuery = e.target.value;
      renderTable();
    });

    // Category filter
    DOM.filterCategory.addEventListener('change', e => {
      state.filterCategory = e.target.value;
      renderTable();
    });

    // Condition filter
    DOM.filterCondition.addEventListener('change', e => {
      state.filterCondition = e.target.value;
      renderTable();
    });

    // Brand filter
    DOM.filterBrand.addEventListener('change', e => {
      state.filterBrand = e.target.value;
      renderTable();
    });

    // Rack filter
    DOM.filterRack.addEventListener('change', e => {
      state.filterRack = e.target.value;
      renderTable();
    });

    // Quick filter buttons
    DOM.btnQuickFilterBaik.addEventListener('click', () => {
      state.filterCondition = 'Baik';
      DOM.filterCondition.value = 'Baik';
      renderTable();
      showToast('Filter aktif: Hanya perangkat dengan kondisi Baik', 'info');
    });

    DOM.btnQuickFilterRusak.addEventListener('click', () => {
      state.filterCondition = 'Rusak Ringan';
      DOM.filterCondition.value = 'Rusak Ringan';
      renderTable();
      showToast('Filter aktif: Perangkat yang memerlukan perbaikan teknisi', 'info');
    });

    // Clear filters
    const clearAllFilters = () => {
      state.searchQuery = '';
      state.filterCategory = '';
      state.filterCondition = '';
      state.filterBrand = '';
      state.filterRack = '';
      state.sortColumn = null;

      DOM.searchInput.value = '';
      DOM.filterCategory.value = '';
      DOM.filterCondition.value = '';
      DOM.filterBrand.value = '';
      DOM.filterRack.value = '';

      document.querySelectorAll('.cyber-table th.sortable').forEach(th => {
        th.classList.remove('active');
        const arrow = th.querySelector('.sort-arrow');
        if (arrow) arrow.textContent = '↕';
      });

      renderTable();
      showToast('Semua filter berhasil dibersihkan', 'info');
    };

    DOM.btnClearFilters.addEventListener('click', clearAllFilters);
    DOM.btnEmptyReset.addEventListener('click', clearAllFilters);

    // Table Header Sorting
    document.querySelectorAll('.cyber-table th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const col = th.getAttribute('data-sort');
        handleSort(col);
      });
    });

    // Action Buttons
    DOM.btnOpenAddModal.addEventListener('click', openAddModal);
    DOM.btnResetDefault.addEventListener('click', resetToDefault);
    DOM.btnExportJson.addEventListener('click', exportJSON);
    if (DOM.btnExportExcel) DOM.btnExportExcel.addEventListener('click', exportExcel);
    if (DOM.btnExportCsv) DOM.btnExportCsv.addEventListener('click', exportCSV);
    if (DOM.btnPrintReport) DOM.btnPrintReport.addEventListener('click', exportExcel);

    // Form Modal Events
    DOM.btnCloseModal.addEventListener('click', closeFormModal);
    DOM.btnCancelModal.addEventListener('click', closeFormModal);
    DOM.deviceForm.addEventListener('submit', handleFormSubmit);
    DOM.btnGenId.addEventListener('click', generateNextId);
    DOM.formCategory.addEventListener('change', () => {
      if (!DOM.editOriginalId.value) {
        generateNextId();
      }
    });

    // Detail Modal Events
    DOM.btnCloseDetail.addEventListener('click', closeDetailModal);
    DOM.btnCloseDetailBottom.addEventListener('click', closeDetailModal);
    DOM.btnEditFromDetail.addEventListener('click', () => {
      if (state.currentlyViewingId) {
        openEditModal(state.currentlyViewingId);
      }
    });

    // Close modals on overlay backdrop click
    DOM.formModal.addEventListener('click', e => {
      if (e.target === DOM.formModal) closeFormModal();
    });

    DOM.detailModal.addEventListener('click', e => {
      if (e.target === DOM.detailModal) closeDetailModal();
    });

    // Escape key to close modals
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeFormModal();
        closeDetailModal();
      }
    });
  }

  // Boot up application
  document.addEventListener('DOMContentLoaded', init);
})();
