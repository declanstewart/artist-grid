/**
 * ArtistGrid Studio - Core Application Logic
 * Modern, responsive artist reference grid tool
 */

(function () {
  'use strict';

  // ==========================================================================
  // Application State
  // ==========================================================================
  const state = {
    originalImage: null,    // Pristine uploaded image
    activeImage: null,      // Image or Canvas element currently in use (post-crops)
    rotation: 0,            // Degrees: 0, 90, 180, 270
    grid: {
      visible: true,
      rows: 8,
      cols: 8,
      color: '#ffffff',
      lineWidth: 2,
      opacity: 80,
      sync: false,
      diagonals: false,
      labels: false,
      grayscale: false,
      brightness: 100,
      contrast: 100
    },
    crop: {
      active: false,
      // Normalized box coordinates [0, 1] relative to displayed canvas
      box: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 },
      drag: {
        isDragging: false,
        handle: null, // 'box' or 'nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'
        startX: 0,
        startY: 0,
        startBox: null
      },
      ratioMode: 'free', // 'page', 'free', '1:1', 'original'
      customRatio: null
    },
    isSidebarOpen: window.innerWidth > 768
  };

  // ==========================================================================
  // DOM Elements
  // ==========================================================================
  const elements = {
    // Header & Navigation
    toggleSidebarBtn: document.getElementById('toggle-sidebar'),
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    closeSidebarBtn: document.getElementById('close-sidebar-btn'),
    mobileSidebarDoneBtn: document.getElementById('mobile-sidebar-done-btn'),
    brandSection: document.querySelector('.brand-section'),
    headerActions: document.querySelector('.header-actions'),
    cropHeaderBar: document.getElementById('crop-header-bar'),
    cropHeaderCancelBtn: document.getElementById('crop-header-cancel-btn'),
    cropHeaderApplyBtn: document.getElementById('crop-header-apply-btn'),

    // Mobile Bottom Navigation
    mobileBottomBar: document.getElementById('mobile-bottom-bar'),
    mobileBtnRotate: document.getElementById('mobile-btn-rotate'),
    mobileBtnCrop: document.getElementById('mobile-btn-crop'),
    mobileCropLabel: document.getElementById('mobile-crop-label'),
    mobileBtnBw: document.getElementById('mobile-btn-bw'),
    mobileBwLabel: document.getElementById('mobile-bw-label'),
    mobileBtnGrid: document.getElementById('mobile-btn-grid'),
    mobileGridLabel: document.getElementById('mobile-grid-label'),
    mobileBtnSettings: document.getElementById('mobile-btn-settings'),
    mobileBtnExport: document.getElementById('mobile-btn-export'),

    // Mobile More Dropdown
    mobileMoreBtn: document.getElementById('mobile-more-btn'),
    mobileDropdownMenu: document.getElementById('mobile-dropdown-menu'),
    mobileMenuSample: document.getElementById('mobile-menu-sample'),
    mobileMenuFullscreen: document.getElementById('mobile-menu-fullscreen'),
    mobileMenuReset: document.getElementById('mobile-menu-reset'),
    mobileMenuClose: document.getElementById('mobile-menu-close'),

    // File Inputs & Upload Buttons
    fileInput: document.getElementById('file-input'),
    uploadBtn: document.getElementById('upload-btn'),
    sampleBtn: document.getElementById('sample-btn'),
    emptyUploadBtn: document.getElementById('empty-upload-btn'),
    emptySampleBtn: document.getElementById('empty-sample-btn'),

    // Transform Tools
    rotateCcwBtn: document.getElementById('rotate-ccw-btn'),
    rotateCwBtn: document.getElementById('rotate-cw-btn'),
    cropToggleBtn: document.getElementById('crop-toggle-btn'),
    resetImgBtn: document.getElementById('reset-img-btn'),
    clearImgBtn: document.getElementById('clear-img-btn'),
    clearSessionBtn: document.getElementById('clear-session-btn'),
    storageStatusBadge: document.getElementById('storage-status-badge'),
    gridToggleBtn: document.getElementById('grid-toggle-btn'),
    gridToggleBtnLabel: document.getElementById('grid-toggle-btn-label'),
    fullscreenBtn: document.getElementById('fullscreen-btn'),
    exitFullscreenBtn: document.getElementById('exit-fullscreen-btn'),
    exportBtn: document.getElementById('export-btn'),
    sidebarDownloadBtn: document.getElementById('sidebar-download-btn'),

    // Sliders & Style Controls
    rowsSlider: document.getElementById('rows-slider'),
    rowsVal: document.getElementById('rows-val'),
    colsSlider: document.getElementById('cols-slider'),
    colsVal: document.getElementById('cols-val'),
    syncAspectRatio: document.getElementById('sync-aspect-ratio'),
    gridColor: document.getElementById('grid-color'),
    colorHexInput: document.getElementById('color-hex-input'),
    colorHexVal: document.getElementById('color-hex-val'),
    presetBtns: document.querySelectorAll('.preset-btn'),
    colorR: document.getElementById('color-r'),
    colorG: document.getElementById('color-g'),
    colorB: document.getElementById('color-b'),
    colorRVal: document.getElementById('color-r-val'),
    colorGVal: document.getElementById('color-g-val'),
    colorBVal: document.getElementById('color-b-val'),
    widthSlider: document.getElementById('width-slider'),
    widthVal: document.getElementById('width-val'),
    opacitySlider: document.getElementById('opacity-slider'),
    opacityVal: document.getElementById('opacity-val'),

    // Page Size Calculator
    pagePreset: document.getElementById('page-preset'),
    pageUnit: document.getElementById('page-unit'),
    pageWidth: document.getElementById('page-width'),
    pageHeight: document.getElementById('page-height'),
    marginSplitToggle: document.getElementById('margin-split-toggle'),
    uniformMarginWrap: document.getElementById('uniform-margin-wrap'),
    splitMarginWrap: document.getElementById('split-margin-wrap'),
    pageMargin: document.getElementById('page-margin'),
    marginUnitBadge: document.getElementById('margin-unit-badge'),
    marginTop: document.getElementById('margin-top'),
    marginRight: document.getElementById('margin-right'),
    marginBottom: document.getElementById('margin-bottom'),
    marginLeft: document.getElementById('margin-left'),
    calcDrawingArea: document.getElementById('calc-drawing-area'),
    calcCropRatioBtn: document.getElementById('calc-crop-ratio-btn'),
    calcTargetRatioBadge: document.getElementById('calc-target-ratio-badge'),
    calcProportionBanner: document.getElementById('calc-proportion-banner'),
    calcPropBadge: document.getElementById('calc-prop-badge'),
    calcPropDesc: document.getElementById('calc-prop-desc'),
    calcSwapOrientationBtn: document.getElementById('calc-swap-orientation-btn'),
    calcOrientationText: document.getElementById('calc-orientation-text'),
    calcMatchRatioBtn: document.getElementById('calc-match-ratio-btn'),
    calcColSpacing: document.getElementById('calc-col-spacing'),
    calcRowSpacing: document.getElementById('calc-row-spacing'),
    calcCellShape: document.getElementById('calc-cell-shape'),
    rulerMarksToggle: document.getElementById('ruler-marks-toggle'),
    rulerMarksBox: document.getElementById('ruler-marks-box'),
    rulerMarksCols: document.getElementById('ruler-marks-cols'),
    rulerMarksRows: document.getElementById('ruler-marks-rows'),

    // Feature Toggles
    toggleGridVisible: document.getElementById('toggle-grid-visible'),
    gridVisibilityBadge: document.getElementById('grid-visibility-badge'),
    toggleDiagonals: document.getElementById('toggle-diagonals'),
    toggleLabels: document.getElementById('toggle-labels'),
    toggleGrayscale: document.getElementById('toggle-grayscale'),
    brightnessSlider: document.getElementById('brightness-slider'),
    brightnessVal: document.getElementById('brightness-val'),
    contrastSlider: document.getElementById('contrast-slider'),
    contrastVal: document.getElementById('contrast-val'),
    resetSettingsBtn: document.getElementById('reset-settings-btn'),

    // Workspace & Viewport
    dropzone: document.getElementById('dropzone'),
    viewportContainer: document.getElementById('viewport-container'),
    canvasWrapper: document.getElementById('canvas-wrapper'),
    mainCanvas: document.getElementById('main-canvas'),

    // Crop UI
    cropOverlay: document.getElementById('crop-overlay'),
    cropBox: document.getElementById('crop-box'),
    cropActionBar: document.getElementById('crop-action-bar'),
    cropRatioSelect: document.getElementById('crop-ratio-select'),
    cropCenterBtn: document.getElementById('crop-center-btn'),
    cropApplyBtn: document.getElementById('crop-apply-btn'),
    cropCancelBtn: document.getElementById('crop-cancel-btn'),

    // Notification Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
  };

  const ctx = elements.mainCanvas.getContext('2d');

  // ==========================================================================
  // Toast Notification
  // ==========================================================================
  let toastTimeout = null;
  function showToast(message, duration = 3000) {
    if (toastTimeout) clearTimeout(toastTimeout);
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');
    toastTimeout = setTimeout(() => {
      elements.toast.classList.remove('show');
    }, duration);
  }

  // ==========================================================================
  // Sidebar Responsive Handling
  // ==========================================================================
  function updateSidebarState() {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      elements.sidebar.classList.remove('sidebar-collapsed');
      if (state.isSidebarOpen) {
        elements.sidebar.classList.add('mobile-open');
        elements.sidebarBackdrop.classList.add('active');
      } else {
        elements.sidebar.classList.remove('mobile-open');
        elements.sidebarBackdrop.classList.remove('active');
      }
    } else {
      elements.sidebar.classList.remove('mobile-open');
      elements.sidebarBackdrop.classList.remove('active');
      if (state.isSidebarOpen) {
        elements.sidebar.classList.remove('sidebar-collapsed');
      } else {
        elements.sidebar.classList.add('sidebar-collapsed');
      }
    }
  }

  function toggleSidebar() {
    state.isSidebarOpen = !state.isSidebarOpen;
    updateSidebarState();
    debouncedSaveSettings(200);
  }

  function closeMobileSidebar() {
    if (window.innerWidth <= 768) {
      state.isSidebarOpen = false;
      updateSidebarState();
    }
  }

  // ==========================================================================
  // Color Utility Helpers
  // ==========================================================================
  function rgbToHex(r, g, b) {
    const toHex = c => ('0' + Math.max(0, Math.min(255, c)).toString(16)).slice(-2);
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hexToRgb(hex) {
    let clean = (hex || '#ffffff').replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  // ==========================================================================
  // Browser Storage Subsystem (IndexedDB for Images + LocalStorage for Settings)
  // ==========================================================================
  const STORAGE_KEYS = {
    DB_NAME: 'ArtistGridStudioDB',
    DB_VERSION: 1,
    IMAGE_STORE: 'session_images',
    IMAGE_RECORD_ID: 'active_session_image',
    SETTINGS: 'artistgrid_filter_settings_v1'
  };

  let activeSessionData = null; // In-memory reference to current stored image record

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        return reject(new Error('IndexedDB not supported in this browser'));
      }
      const request = window.indexedDB.open(STORAGE_KEYS.DB_NAME, STORAGE_KEYS.DB_VERSION);
      request.onupgradeneeded = function (event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORAGE_KEYS.IMAGE_STORE)) {
          db.createObjectStore(STORAGE_KEYS.IMAGE_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = function (event) {
        resolve(event.target.result);
      };
      request.onerror = function (event) {
        reject(event.target.error || new Error('Failed to open IndexedDB'));
      };
    });
  }

  async function saveImageRecord(record) {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_KEYS.IMAGE_STORE], 'readwrite');
        const store = transaction.objectStore(STORAGE_KEYS.IMAGE_STORE);
        record.id = STORAGE_KEYS.IMAGE_RECORD_ID;
        record.updatedAt = Date.now();
        const request = store.put(record);
        request.onsuccess = () => resolve(true);
        request.onerror = (e) => reject(e.target.error);
      });
    } catch (e) {
      console.warn('IndexedDB save failed, falling back to localStorage if size permits:', e);
      try {
        const serialized = JSON.stringify(record);
        if (serialized.length < 2500000) {
          localStorage.setItem(STORAGE_KEYS.IMAGE_RECORD_ID, serialized);
        }
      } catch (lsErr) {
        console.warn('LocalStorage image fallback also failed:', lsErr);
      }
    }
  }

  async function loadImageRecord() {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_KEYS.IMAGE_STORE], 'readonly');
        const store = transaction.objectStore(STORAGE_KEYS.IMAGE_STORE);
        const request = store.get(STORAGE_KEYS.IMAGE_RECORD_ID);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = (e) => reject(e.target.error);
      });
    } catch (e) {
      console.warn('IndexedDB load failed, attempting localStorage fallback:', e);
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.IMAGE_RECORD_ID);
        return raw ? JSON.parse(raw) : null;
      } catch (lsErr) {
        return null;
      }
    }
  }

  async function clearStoredImageRecord() {
    activeSessionData = null;
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_KEYS.IMAGE_STORE], 'readwrite');
        const store = transaction.objectStore(STORAGE_KEYS.IMAGE_STORE);
        const request = store.delete(STORAGE_KEYS.IMAGE_RECORD_ID);
        request.onsuccess = () => resolve(true);
        request.onerror = (e) => reject(e.target.error);
      });
    } catch (e) {
      console.warn('IndexedDB delete failed:', e);
    } finally {
      try {
        localStorage.removeItem(STORAGE_KEYS.IMAGE_RECORD_ID);
      } catch (_) {}
    }
  }

  function setStorageStatus(status) {
    if (!elements.storageStatusBadge) return;
    if (status === 'saving') {
      elements.storageStatusBadge.innerHTML = '<span class="storage-dot pulse"></span> Saving...';
      elements.storageStatusBadge.classList.add('saving');
    } else if (status === 'saved') {
      elements.storageStatusBadge.innerHTML = '<span class="storage-dot"></span> Saved';
      elements.storageStatusBadge.classList.remove('saving');
    } else if (status === 'cleared') {
      elements.storageStatusBadge.innerHTML = '<span class="storage-dot"></span> Empty';
      elements.storageStatusBadge.classList.remove('saving');
    }
  }

  function saveCurrentSessionImage(data) {
    activeSessionData = {
      hasImage: true,
      isSample: Boolean(data.isSample),
      imageName: data.imageName || 'Image',
      originalDataUrl: data.originalDataUrl,
      activeDataUrl: data.activeDataUrl || null,
      isCropped: Boolean(data.isCropped),
      rotation: Number(data.rotation || 0)
    };
    setStorageStatus('saving');
    saveImageRecord(activeSessionData).then(() => {
      setStorageStatus('saved');
    });
  }

  function updateStoredImageRotation(rotation) {
    if (!activeSessionData || !activeSessionData.hasImage) return;
    activeSessionData.rotation = Number(rotation || 0);
    setStorageStatus('saving');
    saveImageRecord(activeSessionData).then(() => setStorageStatus('saved'));
  }

  function updateStoredImageCrop(activeDataUrl) {
    if (!activeSessionData || !activeSessionData.hasImage) return;
    activeSessionData.isCropped = true;
    activeSessionData.activeDataUrl = activeDataUrl;
    activeSessionData.rotation = 0;
    setStorageStatus('saving');
    saveImageRecord(activeSessionData).then(() => setStorageStatus('saved'));
  }

  function updateStoredImageReset() {
    if (!activeSessionData || !activeSessionData.hasImage) return;
    activeSessionData.isCropped = false;
    activeSessionData.activeDataUrl = null;
    activeSessionData.rotation = 0;
    setStorageStatus('saving');
    saveImageRecord(activeSessionData).then(() => setStorageStatus('saved'));
  }

  let saveSettingsTimer = null;
  function debouncedSaveSettings(delay = 100) {
    setStorageStatus('saving');
    if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
    saveSettingsTimer = setTimeout(() => {
      saveSettingsImmediate();
    }, delay);
  }

  function saveSettingsImmediate() {
    if (saveSettingsTimer) {
      clearTimeout(saveSettingsTimer);
      saveSettingsTimer = null;
    }
    try {
      const settings = {
        grid: {
          visible: state.grid.visible,
          rows: state.grid.rows,
          cols: state.grid.cols,
          color: state.grid.color,
          lineWidth: state.grid.lineWidth,
          opacity: state.grid.opacity,
          sync: state.grid.sync,
          diagonals: state.grid.diagonals,
          labels: state.grid.labels,
          grayscale: state.grid.grayscale,
          brightness: state.grid.brightness,
          contrast: state.grid.contrast
        },
        calculator: {
          preset: elements.pagePreset ? elements.pagePreset.value : 'a4',
          unit: elements.pageUnit ? elements.pageUnit.value : 'cm',
          width: elements.pageWidth ? elements.pageWidth.value : '21',
          height: elements.pageHeight ? elements.pageHeight.value : '29.7',
          marginSplit: elements.marginSplitToggle ? elements.marginSplitToggle.checked : false,
          margin: elements.pageMargin ? elements.pageMargin.value : '0',
          marginTop: elements.marginTop ? elements.marginTop.value : '0',
          marginRight: elements.marginRight ? elements.marginRight.value : '0',
          marginBottom: elements.marginBottom ? elements.marginBottom.value : '0',
          marginLeft: elements.marginLeft ? elements.marginLeft.value : '0',
          rulerMarksOpen: elements.rulerMarksBox ? elements.rulerMarksBox.classList.contains('open') : false
        },
        ui: {
          isSidebarOpen: state.isSidebarOpen
        }
      };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      setStorageStatus('saved');
    } catch (e) {
      console.warn('Failed to save settings to localStorage:', e);
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved) return false;

      // Restore grid settings
      if (saved.grid) {
        if (typeof saved.grid.visible === 'boolean') state.grid.visible = saved.grid.visible;
        if (typeof saved.grid.rows === 'number') state.grid.rows = saved.grid.rows;
        if (typeof saved.grid.cols === 'number') state.grid.cols = saved.grid.cols;
        if (typeof saved.grid.lineWidth === 'number') state.grid.lineWidth = saved.grid.lineWidth;
        if (typeof saved.grid.opacity === 'number') state.grid.opacity = saved.grid.opacity;
        if (typeof saved.grid.color === 'string') state.grid.color = saved.grid.color;
        if (typeof saved.grid.sync === 'boolean') state.grid.sync = saved.grid.sync;
        if (typeof saved.grid.diagonals === 'boolean') state.grid.diagonals = saved.grid.diagonals;
        if (typeof saved.grid.labels === 'boolean') state.grid.labels = saved.grid.labels;
        if (typeof saved.grid.grayscale === 'boolean') state.grid.grayscale = saved.grid.grayscale;
        if (typeof saved.grid.brightness === 'number') state.grid.brightness = saved.grid.brightness;
        if (typeof saved.grid.contrast === 'number') state.grid.contrast = saved.grid.contrast;
      }

      // Sync DOM elements with state
      if (elements.rowsSlider) {
        elements.rowsSlider.value = state.grid.rows;
        if (elements.rowsVal) elements.rowsVal.textContent = state.grid.rows;
      }
      if (elements.colsSlider) {
        elements.colsSlider.value = state.grid.cols;
        if (elements.colsVal) elements.colsVal.textContent = state.grid.cols;
      }
      if (elements.syncAspectRatio) {
        elements.syncAspectRatio.checked = state.grid.sync;
      }
      if (elements.widthSlider) {
        elements.widthSlider.value = state.grid.lineWidth;
        if (elements.widthVal) elements.widthVal.textContent = `${state.grid.lineWidth} px`;
      }
      if (elements.opacitySlider) {
        elements.opacitySlider.value = state.grid.opacity;
        if (elements.opacityVal) elements.opacityVal.textContent = `${state.grid.opacity}%`;
      }
      if (elements.toggleDiagonals) elements.toggleDiagonals.checked = state.grid.diagonals;
      if (elements.toggleLabels) elements.toggleLabels.checked = state.grid.labels;
      if (elements.toggleGrayscale) elements.toggleGrayscale.checked = state.grid.grayscale;
      updateBwButtonState();
      if (elements.brightnessSlider) {
        elements.brightnessSlider.value = state.grid.brightness;
        if (elements.brightnessVal) elements.brightnessVal.textContent = `${state.grid.brightness}%`;
      }
      if (elements.contrastSlider) {
        elements.contrastSlider.value = state.grid.contrast;
        if (elements.contrastVal) elements.contrastVal.textContent = `${state.grid.contrast}%`;
      }

      // Sync color DOM elements
      if (elements.gridColor) elements.gridColor.value = state.grid.color;
      if (elements.colorHexInput) elements.colorHexInput.value = state.grid.color.toUpperCase();
      if (elements.colorHexVal) elements.colorHexVal.textContent = state.grid.color.toUpperCase();
      const rgb = hexToRgb(state.grid.color);
      if (rgb) {
        if (elements.colorR) { elements.colorR.value = rgb.r; elements.colorRVal.textContent = rgb.r; }
        if (elements.colorG) { elements.colorG.value = rgb.g; elements.colorGVal.textContent = rgb.g; }
        if (elements.colorB) { elements.colorB.value = rgb.b; elements.colorBVal.textContent = rgb.b; }
      }

      // Sync master grid visibility
      setGridVisibility(state.grid.visible, false);

      // Restore Calculator settings
      if (saved.calculator) {
        const c = saved.calculator;
        if (c.preset && elements.pagePreset) elements.pagePreset.value = c.preset;
        if (c.unit && elements.pageUnit) {
          elements.pageUnit.value = c.unit;
          if (elements.marginUnitBadge) elements.marginUnitBadge.textContent = c.unit;
        }
        if (c.width && elements.pageWidth) elements.pageWidth.value = c.width;
        if (c.height && elements.pageHeight) elements.pageHeight.value = c.height;
        if (typeof c.marginSplit === 'boolean' && elements.marginSplitToggle) {
          elements.marginSplitToggle.checked = c.marginSplit;
          if (c.marginSplit) {
            if (elements.uniformMarginWrap) elements.uniformMarginWrap.style.display = 'none';
            if (elements.splitMarginWrap) elements.splitMarginWrap.style.display = 'grid';
          } else {
            if (elements.uniformMarginWrap) elements.uniformMarginWrap.style.display = 'block';
            if (elements.splitMarginWrap) elements.splitMarginWrap.style.display = 'none';
          }
        }
        if (c.margin !== undefined && elements.pageMargin) elements.pageMargin.value = c.margin;
        if (c.marginTop !== undefined && elements.marginTop) elements.marginTop.value = c.marginTop;
        if (c.marginRight !== undefined && elements.marginRight) elements.marginRight.value = c.marginRight;
        if (c.marginBottom !== undefined && elements.marginBottom) elements.marginBottom.value = c.marginBottom;
        if (c.marginLeft !== undefined && elements.marginLeft) elements.marginLeft.value = c.marginLeft;
        if (c.rulerMarksOpen && elements.rulerMarksBox) {
          elements.rulerMarksBox.classList.add('open');
          if (elements.rulerMarksToggle) elements.rulerMarksToggle.textContent = 'Hide Ruler Pencil Marks ▲';
        }
        updatePageSizeCalculator();
      }

      // UI state
      if (saved.ui && typeof saved.ui.isSidebarOpen === 'boolean' && window.innerWidth > 768) {
        state.isSidebarOpen = saved.ui.isSidebarOpen;
        updateSidebarState();
      }

      return true;
    } catch (e) {
      console.warn('Failed to load settings:', e);
      return false;
    }
  }

  async function restoreSessionImage() {
    try {
      const record = await loadImageRecord();
      if (!record || !record.hasImage) {
        setStorageStatus('cleared');
        return false;
      }

      let src = record.originalDataUrl;
      if (!src && record.isSample) {
        if (typeof SAMPLE_IMAGE_DATA !== 'undefined' && SAMPLE_IMAGE_DATA) {
          src = SAMPLE_IMAGE_DATA;
        } else {
          src = 'sample.jpg';
        }
      }

      if (!src) {
        setStorageStatus('cleared');
        return false;
      }

      activeSessionData = record;

      const origImg = new Image();
      origImg.onload = function () {
        state.originalImage = origImg;
        state.rotation = Number(record.rotation || 0);

        if (record.isCropped && record.activeDataUrl) {
          const cropImg = new Image();
          cropImg.onload = function () {
            state.activeImage = cropImg;
            finalizeRestore(record.imageName || 'Saved Image');
          };
          cropImg.onerror = function () {
            state.activeImage = origImg;
            finalizeRestore(record.imageName || 'Saved Image');
          };
          cropImg.src = record.activeDataUrl;
        } else {
          state.activeImage = origImg;
          finalizeRestore(record.imageName || 'Saved Image');
        }
      };
      origImg.onerror = function () {
        console.warn('Failed to restore original image from storage');
        setStorageStatus('cleared');
      };
      origImg.src = src;
      return true;
    } catch (err) {
      console.warn('Error during session restore:', err);
      setStorageStatus('cleared');
      return false;
    }
  }

  function finalizeRestore(name) {
    exitCropMode(false);
    enableControls(true);
    elements.dropzone.style.display = 'none';
    elements.viewportContainer.style.display = 'flex';
    renderCanvas();
    updatePageSizeCalculator();
    setStorageStatus('saved');
    showToast(`Restored previous session (${name})`, 2500);
  }

  // ==========================================================================
  // Image Loading & Handling
  // ==========================================================================
  function handleFileSelect(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
      loadImageSource(e.target.result, file.name, true, false);
    };
    reader.readAsDataURL(file);
  }

  function loadImageSource(src, filename = 'Image', saveToStore = true, isSample = false) {
    const img = new Image();
    img.onload = function () {
      state.originalImage = img;
      state.activeImage = img;
      state.rotation = 0;
      exitCropMode(false);

      // Enable UI action buttons
      enableControls(true);

      // Switch view from dropzone to canvas viewport
      elements.dropzone.style.display = 'none';
      elements.viewportContainer.style.display = 'flex';

      renderCanvas();
      updatePageSizeCalculator();
      showToast(`Loaded ${filename} (${img.naturalWidth}×${img.naturalHeight}px)`);

      if (saveToStore) {
        saveCurrentSessionImage({
          hasImage: true,
          isSample: Boolean(isSample || filename === 'Sample Painting'),
          imageName: filename,
          originalDataUrl: src,
          activeDataUrl: null,
          isCropped: false,
          rotation: 0
        });
      }
    };
    img.onerror = function () {
      showToast('Failed to load image.');
    };
    img.src = src;
  }

  function loadSampleImage() {
    if (typeof SAMPLE_IMAGE_DATA !== 'undefined' && SAMPLE_IMAGE_DATA) {
      loadImageSource(SAMPLE_IMAGE_DATA, 'Sample Painting', true, true);
    } else {
      loadImageSource('sample.jpg', 'Sample Painting', true, true);
    }
  }

  function enableControls(enabled) {
    const actionButtons = [
      elements.rotateCcwBtn,
      elements.rotateCwBtn,
      elements.cropToggleBtn,
      elements.resetImgBtn,
      elements.clearImgBtn,
      elements.clearSessionBtn,
      elements.gridToggleBtn,
      elements.fullscreenBtn,
      elements.exportBtn,
      elements.sidebarDownloadBtn,
      elements.calcCropRatioBtn,
      elements.calcMatchRatioBtn,
      elements.mobileBtnRotate,
      elements.mobileBtnCrop,
      elements.mobileBtnBw,
      elements.mobileBtnGrid,
      elements.mobileBtnExport,
      elements.mobileMoreBtn,
      elements.mobileMenuSample,
      elements.mobileMenuFullscreen,
      elements.mobileMenuReset,
      elements.mobileMenuClose
    ];
    actionButtons.forEach(btn => {
      if (btn) btn.disabled = !enabled;
    });
  }

  // ==========================================================================
  // Canvas Rendering Pipeline (Image + Filter + Grid)
  // ==========================================================================
  function renderCanvas() {
    if (!state.activeImage) return;

    const img = state.activeImage;
    const isRotatedQuarter = (state.rotation === 90 || state.rotation === 270);
    const canvasWidth = isRotatedQuarter ? img.height || img.naturalHeight : img.width || img.naturalWidth;
    const canvasHeight = isRotatedQuarter ? img.width || img.naturalWidth : img.height || img.naturalHeight;

    elements.mainCanvas.width = canvasWidth;
    elements.mainCanvas.height = canvasHeight;

    ctx.save();

    // Handle Image Filters: Grayscale, Brightness, and Contrast
    const filterParts = [];
    if (state.grid.grayscale) {
      filterParts.push('grayscale(100%)');
    }
    if (typeof state.grid.brightness === 'number' && state.grid.brightness !== 100) {
      filterParts.push(`brightness(${state.grid.brightness}%)`);
    }
    if (typeof state.grid.contrast === 'number') {
      if (state.grid.contrast !== 100) {
        filterParts.push(`contrast(${state.grid.contrast}%)`);
      } else if (state.grid.grayscale) {
        filterParts.push('contrast(110%)');
      }
    }
    ctx.filter = filterParts.length > 0 ? filterParts.join(' ') : 'none';

    // Render Rotated Image
    ctx.translate(canvasWidth / 2, canvasHeight / 2);
    ctx.rotate((state.rotation * Math.PI) / 180);

    const origWidth = img.width || img.naturalWidth;
    const origHeight = img.height || img.naturalHeight;
    ctx.drawImage(img, -origWidth / 2, -origHeight / 2, origWidth, origHeight);

    ctx.restore();

    // Render Grid Overlay (unless actively cropping or grid is toggled off)
    if (!state.crop.active && state.grid.visible) {
      drawGrid(canvasWidth, canvasHeight);
    }

    // If crop mode is on, update crop box overlay DOM positioning
    if (state.crop.active) {
      updateCropBoxDom();
    }
  }

  // ==========================================================================
  // Grid Overlay Drawing
  // ==========================================================================
  function hexToRgba(hex, alphaPercent) {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    const r = parseInt(cleanHex.substring(0, 2), 16) || 255;
    const g = parseInt(cleanHex.substring(2, 4), 16) || 255;
    const b = parseInt(cleanHex.substring(4, 6), 16) || 255;
    const a = Math.max(0, Math.min(1, alphaPercent / 100));
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function drawGrid(w, h) {
    const rows = state.grid.rows;
    const cols = state.grid.cols;
    const strokeColor = hexToRgba(state.grid.color, state.grid.opacity);

    // Scale line width relative to display scale so lines stay crisp and visually balanced
    const displayRect = elements.mainCanvas.getBoundingClientRect();
    const scaleFactor = displayRect.width > 0 ? (w / displayRect.width) : 1;
    const lineWidth = Math.max(1, state.grid.lineWidth * scaleFactor);

    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'square';

    const cellW = w / cols;
    const cellH = h / rows;

    // Optional: Draw cell diagonals (X)
    if (state.grid.diagonals) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x1 = c * cellW;
          const y1 = r * cellH;
          const x2 = x1 + cellW;
          const y2 = y1 + cellH;

          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.moveTo(x2, y1);
          ctx.lineTo(x1, y2);
        }
      }
      ctx.stroke();
    }

    // Draw Main Grid Lines
    ctx.beginPath();

    // Vertical lines
    for (let c = 0; c <= cols; c++) {
      const x = Math.round(c * cellW);
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }

    // Horizontal lines
    for (let r = 0; r <= rows; r++) {
      const y = Math.round(r * cellH);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }

    ctx.stroke();

    // Optional: Grid Coordinate Labels (A, B, C... Columns / 1, 2, 3... Rows)
    if (state.grid.labels) {
      drawGridLabels(w, h, cols, rows, cellW, cellH, scaleFactor);
    }

    ctx.restore();
  }

  function drawGridLabels(w, h, cols, rows, cellW, cellH, scaleFactor) {
    const fontSize = Math.max(12, Math.min(cellW * 0.25, cellH * 0.25, 24 * scaleFactor));
    ctx.font = `600 ${fontSize}px 'Outfit', sans-serif`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const padding = Math.max(4, fontSize * 0.2);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Label format: A1, B2, C3 etc.
        const colLetter = getColumnLetter(c);
        const rowNumber = (r + 1).toString();
        const text = `${colLetter}${rowNumber}`;

        const x = c * cellW + padding;
        const y = r * cellH + padding;

        // Draw subtle pill background for readability
        const textMetrics = ctx.measureText(text);
        const pillW = textMetrics.width + padding * 2;
        const pillH = fontSize + padding * 1.5;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(x - padding * 0.5, y - padding * 0.2, pillW, pillH);

        // Text
        ctx.fillStyle = state.grid.color;
        ctx.fillText(text, x, y + padding * 0.2);
      }
    }
  }

  function getColumnLetter(index) {
    let result = '';
    let i = index;
    while (i >= 0) {
      result = String.fromCharCode((i % 26) + 65) + result;
      i = Math.floor(i / 26) - 1;
    }
    return result;
  }

  // ==========================================================================
  // Image Transformations (Rotate, Crop, Reset)
  // ==========================================================================
  function rotateImage(degrees) {
    if (!state.activeImage) return;
    if (state.crop.active) exitCropMode(false);

    state.rotation = (state.rotation + degrees + 360) % 360;
    renderCanvas();
    updateStoredImageRotation(state.rotation);
    updatePageSizeCalculator();
    showToast(`Rotated to ${state.rotation}°`);
  }

  function resetImage() {
    if (!state.originalImage) return;
    exitCropMode(false);
    state.activeImage = state.originalImage;
    state.rotation = 0;
    renderCanvas();
    updateStoredImageReset();
    updatePageSizeCalculator();
    showToast('Reset image to original state');
  }

  function clearCurrentSession() {
    state.originalImage = null;
    state.activeImage = null;
    state.rotation = 0;
    exitCropMode(false);
    enableControls(false);

    if (elements.fileInput) elements.fileInput.value = '';
    elements.dropzone.style.display = 'flex';
    elements.viewportContainer.style.display = 'none';

    clearStoredImageRecord();
    setStorageStatus('cleared');
    updatePageSizeCalculator();
    showToast('Cleared current image and session');
  }

  // ==========================================================================
  // Dimension & Ratio Helpers
  // ==========================================================================
  function getCanvasDisplayDimensions() {
    if (!state.activeImage) return { w: 1, h: 1 };
    const img = state.activeImage;
    const isRotatedQuarter = (state.rotation === 90 || state.rotation === 270);
    const w = isRotatedQuarter ? (img.height || img.naturalHeight) : (img.width || img.naturalWidth);
    const h = isRotatedQuarter ? (img.width || img.naturalWidth) : (img.height || img.naturalHeight);
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  function getPageDrawingArea() {
    const width = parseFloat(elements.pageWidth.value) || 21;
    const height = parseFloat(elements.pageHeight.value) || 29.7;
    const isSplit = elements.marginSplitToggle && elements.marginSplitToggle.checked;
    let mTop = 0, mRight = 0, mBottom = 0, mLeft = 0;
    if (!isSplit) {
      const m = Math.max(0, parseFloat(elements.pageMargin.value) || 0);
      mTop = mRight = mBottom = mLeft = m;
    } else {
      mTop = Math.max(0, parseFloat(elements.marginTop.value) || 0);
      mRight = Math.max(0, parseFloat(elements.marginRight.value) || 0);
      mBottom = Math.max(0, parseFloat(elements.marginBottom.value) || 0);
      mLeft = Math.max(0, parseFloat(elements.marginLeft.value) || 0);
    }
    const drawWidth = width - (mLeft + mRight);
    const drawHeight = height - (mTop + mBottom);
    const valid = drawWidth > 0 && drawHeight > 0;
    const finalW = valid ? drawWidth : width;
    const finalH = valid ? drawHeight : height;
    return {
      width,
      height,
      drawWidth: finalW,
      drawHeight: finalH,
      ratio: finalW / finalH, // width / height
      heightRatio: finalH / finalW, // height / width
      valid
    };
  }

  function formatRatioString(w, h) {
    if (!w || !h || w <= 0 || h <= 0) return '--';
    const r = w / h;
    if (Math.abs(r - 1) < 0.01) return '1 : 1';
    if (r > 1) {
      return `${r.toFixed(2)} : 1`;
    } else {
      return `1 : ${(1 / r).toFixed(2)}`;
    }
  }

  function getTargetAspectForCrop() {
    const mode = state.crop.ratioMode || 'free';
    if (mode === 'page') {
      return getPageDrawingArea().ratio;
    }
    if (mode === '1:1') {
      return 1.0;
    }
    if (mode === 'original') {
      const dims = getCanvasDisplayDimensions();
      return dims.w / dims.h;
    }
    if (mode === 'custom' && state.crop.customRatio) {
      return state.crop.customRatio;
    }
    return null;
  }

  // ==========================================================================
  // Interactive Crop Feature
  // ==========================================================================
  function toggleCropMode() {
    if (!state.activeImage) return;
    if (state.crop.active) {
      exitCropMode(false);
    } else {
      enterCropMode({ ratioMode: 'free' });
    }
  }

  function enterCropMode(options = {}) {
    if (!state.activeImage) return;
    closeMobileSidebar();
    state.crop.active = true;
    elements.cropToggleBtn.classList.add('btn-active');
    elements.cropOverlay.style.display = 'block';
    elements.cropActionBar.style.display = 'flex';

    if (elements.cropHeaderBar) {
      elements.cropHeaderBar.style.display = 'flex';
      if (elements.brandSection) elements.brandSection.style.display = 'none';
      if (elements.headerActions) elements.headerActions.style.display = 'none';
    }
    if (elements.mobileCropLabel) elements.mobileCropLabel.textContent = 'Cancel';
    if (elements.mobileBtnCrop) elements.mobileBtnCrop.classList.add('active');
    if (elements.mobileBottomBar) elements.mobileBottomBar.classList.add('cropping-mode');
    document.getElementById('app').classList.add('crop-mode-active');

    if (options.ratioMode) {
      state.crop.ratioMode = options.ratioMode;
      if (elements.cropRatioSelect) {
        elements.cropRatioSelect.value = options.ratioMode;
      }
    }
    if (options.customRatio !== undefined) {
      state.crop.customRatio = options.customRatio;
    }

    setCropBoxToRatio(state.crop.ratioMode, state.crop.customRatio);

    renderCanvas();
    updateCropBoxDom();

    if (state.crop.ratioMode === 'page') {
      const pageData = getPageDrawingArea();
      showToast(`Crop locked to Page Proportions (${formatRatioString(pageData.drawWidth, pageData.drawHeight)}). Adjust box, then click Apply.`);
    } else {
      showToast('Crop mode: drag edges or corners to adjust, then Apply');
    }
  }

  function setCropBoxToRatio(ratioMode, customRatio) {
    const dims = getCanvasDisplayDimensions();
    const canvasWidth = dims.w;
    const canvasHeight = dims.h;

    let targetRatio = null;
    if (ratioMode === 'page') {
      targetRatio = getPageDrawingArea().ratio;
    } else if (ratioMode === '1:1') {
      targetRatio = 1.0;
    } else if (ratioMode === 'original') {
      targetRatio = canvasWidth / canvasHeight;
    } else if (ratioMode === 'custom' && customRatio) {
      targetRatio = customRatio;
    }

    if (!targetRatio || targetRatio <= 0) {
      // Freeform default
      state.crop.box = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
      return;
    }

    // k is normalized box.w / box.h:
    // (box.w * canvasWidth) / (box.h * canvasHeight) = targetRatio
    // => box.w / box.h = targetRatio * (canvasHeight / canvasWidth)
    const k = targetRatio * (canvasHeight / canvasWidth);
    const maxBound = 0.92;
    let w = maxBound;
    let h = w / k;
    if (h > maxBound) {
      h = maxBound;
      w = h * k;
    }

    state.crop.box = {
      w: Math.max(0.05, Math.min(1, w)),
      h: Math.max(0.05, Math.min(1, h)),
      x: Math.max(0, (1 - w) / 2),
      y: Math.max(0, (1 - h) / 2)
    };
  }

  function exitCropMode(applied = false) {
    state.crop.active = false;
    elements.cropToggleBtn.classList.remove('btn-active');
    elements.cropOverlay.style.display = 'none';
    elements.cropActionBar.style.display = 'none';
    elements.cropBox.classList.remove('ratio-locked');

    if (elements.cropHeaderBar) {
      elements.cropHeaderBar.style.display = 'none';
      if (elements.brandSection) elements.brandSection.style.display = 'flex';
      if (elements.headerActions) elements.headerActions.style.display = 'flex';
    }
    if (elements.mobileCropLabel) elements.mobileCropLabel.textContent = 'Crop';
    if (elements.mobileBtnCrop) elements.mobileBtnCrop.classList.remove('active');
    if (elements.mobileBottomBar) elements.mobileBottomBar.classList.remove('cropping-mode');
    document.getElementById('app').classList.remove('crop-mode-active');

    renderCanvas();
    updatePageSizeCalculator();
  }

  function centerCropBox() {
    if (!state.crop.active) return;
    setCropBoxToRatio(state.crop.ratioMode, state.crop.customRatio);
    updateCropBoxDom();
    showToast('Crop box centered');
  }

  function updateCropBoxDom() {
    const canvasRect = elements.mainCanvas.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) return;

    const box = state.crop.box;
    const pxLeft = box.x * canvasRect.width;
    const pxTop = box.y * canvasRect.height;
    const pxWidth = box.w * canvasRect.width;
    const pxHeight = box.h * canvasRect.height;

    elements.cropBox.style.left = `${pxLeft}px`;
    elements.cropBox.style.top = `${pxTop}px`;
    elements.cropBox.style.width = `${pxWidth}px`;
    elements.cropBox.style.height = `${pxHeight}px`;

    const isLocked = state.crop.ratioMode && state.crop.ratioMode !== 'free';
    if (isLocked) {
      elements.cropBox.classList.add('ratio-locked');
    } else {
      elements.cropBox.classList.remove('ratio-locked');
    }
  }

  function calculateConstrainedCropBox(handle, start, dx, dy, k) {
    if (!k || k <= 0) return { ...start };
    const minW = 0.05;
    const minH = 0.05;
    const minAllowedW = Math.max(minW, minH * k);
    let newBox = { ...start };

    if (handle === 'se') {
      const x0 = start.x;
      const y0 = start.y;
      const maxW = Math.min(1 - x0, (1 - y0) * k);
      let candW = (Math.abs(dx) >= Math.abs(dy * k)) ? (start.w + dx) : ((start.h + dy) * k);
      const w = Math.max(minAllowedW, Math.min(maxW, candW));
      const h = w / k;
      newBox = { x: x0, y: y0, w: w, h: h };
    } else if (handle === 'nw') {
      const x1 = start.x + start.w;
      const y1 = start.y + start.h;
      const maxW = Math.min(x1, y1 * k);
      let candW = (Math.abs(-dx) >= Math.abs((-dy) * k)) ? (start.w - dx) : ((start.h - dy) * k);
      const w = Math.max(minAllowedW, Math.min(maxW, candW));
      const h = w / k;
      newBox = { x: x1 - w, y: y1 - h, w: w, h: h };
    } else if (handle === 'ne') {
      const x0 = start.x;
      const y1 = start.y + start.h;
      const maxW = Math.min(1 - x0, y1 * k);
      let candW = (Math.abs(dx) >= Math.abs((-dy) * k)) ? (start.w + dx) : ((start.h - dy) * k);
      const w = Math.max(minAllowedW, Math.min(maxW, candW));
      const h = w / k;
      newBox = { x: x0, y: y1 - h, w: w, h: h };
    } else if (handle === 'sw') {
      const x1 = start.x + start.w;
      const y0 = start.y;
      const maxW = Math.min(x1, (1 - y0) * k);
      let candW = (Math.abs(-dx) >= Math.abs(dy * k)) ? (start.w - dx) : ((start.h + dy) * k);
      const w = Math.max(minAllowedW, Math.min(maxW, candW));
      const h = w / k;
      newBox = { x: x1 - w, y: y0, w: w, h: h };
    } else if (handle === 'e' || handle === 'w') {
      const yc = start.y + start.h / 2;
      let candW = handle === 'e' ? (start.w + dx) : (start.w - dx);
      candW = Math.max(minAllowedW, Math.min(handle === 'e' ? (1 - start.x) : (start.x + start.w), candW));
      let candH = candW / k;
      if (candH > 1) {
        candH = 1;
        candW = candH * k;
      }
      let newY = Math.max(0, Math.min(1 - candH, yc - candH / 2));
      let newX = handle === 'e' ? start.x : (start.x + start.w - candW);
      newBox = { x: newX, y: newY, w: candW, h: candH };
    } else if (handle === 'n' || handle === 's') {
      const xc = start.x + start.w / 2;
      let candH = handle === 's' ? (start.h + dy) : (start.h - dy);
      candH = Math.max(minH, Math.min(handle === 's' ? (1 - start.y) : (start.y + start.h), candH));
      let candW = candH * k;
      if (candW > 1) {
        candW = 1;
        candH = candW / k;
      }
      let newX = Math.max(0, Math.min(1 - candW, xc - candW / 2));
      let newY = handle === 's' ? start.y : (start.y + start.h - candH);
      newBox = { x: newX, y: newY, w: candW, h: candH };
    }
    return newBox;
  }

  function applyCrop() {
    if (!state.crop.active || !state.activeImage) return;

    // Create a temporary canvas containing the currently displayed rotated image
    const isRotatedQuarter = (state.rotation === 90 || state.rotation === 270);
    const srcW = isRotatedQuarter ? (state.activeImage.height || state.activeImage.naturalHeight) : (state.activeImage.width || state.activeImage.naturalWidth);
    const srcH = isRotatedQuarter ? (state.activeImage.width || state.activeImage.naturalWidth) : (state.activeImage.height || state.activeImage.naturalHeight);

    // Temp canvas for rotated image
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = srcW;
    tempCanvas.height = srcH;
    const tempCtx = tempCanvas.getContext('2d');

    tempCtx.save();
    tempCtx.translate(srcW / 2, srcH / 2);
    tempCtx.rotate((state.rotation * Math.PI) / 180);
    const origW = state.activeImage.width || state.activeImage.naturalWidth;
    const origH = state.activeImage.height || state.activeImage.naturalHeight;
    tempCtx.drawImage(state.activeImage, -origW / 2, -origH / 2, origW, origH);
    tempCtx.restore();

    // Now extract crop region
    const box = state.crop.box;
    const cropX = Math.round(box.x * srcW);
    const cropY = Math.round(box.y * srcH);
    const cropW = Math.max(10, Math.round(box.w * srcW));
    const cropH = Math.max(10, Math.round(box.h * srcH));

    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = cropW;
    croppedCanvas.height = cropH;
    const croppedCtx = croppedCanvas.getContext('2d');

    croppedCtx.drawImage(tempCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    // Update active image to cropped canvas, reset rotation since crop was applied to rotated view
    state.activeImage = croppedCanvas;
    state.rotation = 0;

    exitCropMode(true);
    updateStoredImageCrop(croppedCanvas.toDataURL('image/png'));
    updatePageSizeCalculator();
    showToast(`Cropped to ${cropW}×${cropH}px (${formatRatioString(cropW, cropH)})`);
  }

  // Pointer Drag handling for Crop Box & Handles
  function initCropDragHandlers() {
    const cropBox = elements.cropBox;

    function onPointerDown(e) {
      if (!state.crop.active) return;
      e.preventDefault();

      const handle = e.target.getAttribute('data-handle') || (e.target === cropBox ? 'box' : null);
      if (!handle) return;

      state.crop.drag = {
        isDragging: true,
        handle: handle,
        startX: e.clientX,
        startY: e.clientY,
        startBox: { ...state.crop.box },
        pointerId: e.pointerId,
        target: e.target
      };

      try {
        if (e.target.setPointerCapture) {
          e.target.setPointerCapture(e.pointerId);
        }
      } catch (_) {}

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    function onPointerMove(e) {
      if (!state.crop.drag.isDragging) return;

      const canvasRect = elements.mainCanvas.getBoundingClientRect();
      if (canvasRect.width === 0 || canvasRect.height === 0) return;

      const dx = (e.clientX - state.crop.drag.startX) / canvasRect.width;
      const dy = (e.clientY - state.crop.drag.startY) / canvasRect.height;
      const handle = state.crop.drag.handle;
      const start = state.crop.drag.startBox;

      const minSize = 0.05; // Minimum 5% of dimensions
      let newBox = { ...start };

      if (handle === 'box') {
        newBox.x = Math.max(0, Math.min(1 - start.w, start.x + dx));
        newBox.y = Math.max(0, Math.min(1 - start.h, start.y + dy));
      } else {
        const isLocked = state.crop.ratioMode && state.crop.ratioMode !== 'free';
        if (isLocked) {
          const dims = getCanvasDisplayDimensions();
          const targetAspect = getTargetAspectForCrop();
          const k = targetAspect ? targetAspect * (dims.h / dims.w) : null;
          if (k) {
            newBox = calculateConstrainedCropBox(handle, start, dx, dy, k);
          } else {
            applyFreeformResize();
          }
        } else {
          applyFreeformResize();
        }

        function applyFreeformResize() {
          if (handle.includes('w')) {
            const newX = Math.max(0, Math.min(start.x + start.w - minSize, start.x + dx));
            newBox.w = (start.x + start.w) - newX;
            newBox.x = newX;
          }
          if (handle.includes('e')) {
            newBox.w = Math.max(minSize, Math.min(1 - start.x, start.w + dx));
          }
          if (handle.includes('n')) {
            const newY = Math.max(0, Math.min(start.y + start.h - minSize, start.y + dy));
            newBox.h = (start.y + start.h) - newY;
            newBox.y = newY;
          }
          if (handle.includes('s')) {
            newBox.h = Math.max(minSize, Math.min(1 - start.y, start.h + dy));
          }
        }
      }

      state.crop.box = newBox;
      updateCropBoxDom();
    }

    function onPointerUp(e) {
      if (state.crop.drag.isDragging) {
        if (state.crop.drag.target && state.crop.drag.pointerId !== undefined) {
          try {
            state.crop.drag.target.releasePointerCapture(state.crop.drag.pointerId);
          } catch (_) {}
        }
        state.crop.drag.isDragging = false;
        state.crop.drag.target = null;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      }
    }

    cropBox.addEventListener('pointerdown', onPointerDown);
  }

  // ==========================================================================
  // Fullscreen Mode
  // ==========================================================================
  function toggleFullScreen() {
    const container = document.getElementById('artist-grid');
    if (!document.fullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (container.msRequestFullscreen) {
        container.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  function handleFullscreenChange() {
    const isFullscreen = !!document.fullscreenElement;
    if (isFullscreen) {
      elements.fullscreenBtn.classList.add('btn-active');
      showToast('Entered Fullscreen (Press Esc or button to exit)');
    } else {
      elements.fullscreenBtn.classList.remove('btn-active');
    }
    // Re-render and re-position crop box if needed
    setTimeout(() => {
      renderCanvas();
    }, 100);
  }

  // ==========================================================================
  // Grid Overlay Visibility Toggling
  // ==========================================================================
  function setGridVisibility(visible, showNotification = true) {
    state.grid.visible = Boolean(visible);

    // Update Header Toolbar Button
    if (elements.gridToggleBtn) {
      if (state.grid.visible) {
        elements.gridToggleBtn.classList.add('btn-active');
        elements.gridToggleBtn.title = 'Hide Grid Overlay (Shortcut: G)';
        if (elements.gridToggleBtnLabel) elements.gridToggleBtnLabel.textContent = 'Grid On';
      } else {
        elements.gridToggleBtn.classList.remove('btn-active');
        elements.gridToggleBtn.title = 'Show Grid Overlay (Shortcut: G)';
        if (elements.gridToggleBtnLabel) elements.gridToggleBtnLabel.textContent = 'Grid Off';
      }
    }

    // Update Sidebar Toggle Switch & Status Badge
    if (elements.toggleGridVisible) {
      elements.toggleGridVisible.checked = state.grid.visible;
    }
    if (elements.gridVisibilityBadge) {
      if (state.grid.visible) {
        elements.gridVisibilityBadge.textContent = 'ON';
        elements.gridVisibilityBadge.className = 'calc-badge badge-square';
      } else {
        elements.gridVisibilityBadge.textContent = 'OFF';
        elements.gridVisibilityBadge.className = 'calc-badge badge-muted';
      }
    }

    // Update Mobile Bottom Bar Button
    if (elements.mobileBtnGrid) {
      if (state.grid.visible) {
        elements.mobileBtnGrid.classList.add('active');
        if (elements.mobileGridLabel) elements.mobileGridLabel.textContent = 'Grid On';
      } else {
        elements.mobileBtnGrid.classList.remove('active');
        if (elements.mobileGridLabel) elements.mobileGridLabel.textContent = 'Grid Off';
      }
    }

    renderCanvas();

    if (showNotification) {
      saveSettingsImmediate();
      if (state.activeImage) {
        showToast(state.grid.visible ? 'Grid overlay visible' : 'Grid overlay hidden', 1800);
      }
    }
  }

  function toggleGridVisibility() {
    setGridVisibility(!state.grid.visible, true);
  }

  function updateBwButtonState() {
    if (elements.mobileBtnBw) {
      if (state.grid.grayscale) {
        elements.mobileBtnBw.classList.add('active');
        if (elements.mobileBwLabel) elements.mobileBwLabel.textContent = 'B&W On';
      } else {
        elements.mobileBtnBw.classList.remove('active');
        if (elements.mobileBwLabel) elements.mobileBwLabel.textContent = 'B&W';
      }
    }
  }

  function toggleGrayscaleMode() {
    state.grid.grayscale = !state.grid.grayscale;
    if (elements.toggleGrayscale) elements.toggleGrayscale.checked = state.grid.grayscale;
    updateBwButtonState();
    renderCanvas();
    saveSettingsImmediate();
    showToast(state.grid.grayscale ? 'B&W Value Study mode on' : 'Color mode restored', 1800);
  }

  // ==========================================================================
  // Export Gridded Image
  // ==========================================================================
  function exportImage() {
    if (!state.activeImage) return;

    try {
      elements.mainCanvas.toBlob(function (blob) {
        if (!blob) {
          showToast('Failed to create image export file.');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const downloadName = state.grid.visible
          ? `artist-grid-${state.grid.rows}x${state.grid.cols}.png`
          : 'artist-reference-clean.png';
        link.download = downloadName;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(state.grid.visible ? 'Exported gridded image to downloads!' : 'Exported clean image to downloads!');
      }, 'image/png');
    } catch (err) {
      console.warn('toBlob export failed, trying dataURL fallback:', err);
      try {
        const dataUrl = elements.mainCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        const downloadName = state.grid.visible
          ? `artist-grid-${state.grid.rows}x${state.grid.cols}.png`
          : 'artist-reference-clean.png';
        link.download = downloadName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(state.grid.visible ? 'Exported gridded image to downloads!' : 'Exported clean image to downloads!');
      } catch (fallbackErr) {
        console.error('Canvas export error:', fallbackErr);
        showToast('Export blocked by browser security. Please upload your image using the Browse button.');
      }
    }
  }

  // ==========================================================================
  // Sidebar Controls Event Listeners & State Binding
  // ==========================================================================
  function setupControlListeners() {
    // Rows Slider (2 to 32)
    elements.rowsSlider.addEventListener('input', function (e) {
      const val = parseInt(e.target.value, 10);
      state.grid.rows = val;
      elements.rowsVal.textContent = val;

      if (state.grid.sync) {
        state.grid.cols = val;
        elements.colsSlider.value = val;
        elements.colsVal.textContent = val;
      }
      renderCanvas();
      updatePageSizeCalculator();
      debouncedSaveSettings(100);
    });

    // Columns Slider (2 to 32)
    elements.colsSlider.addEventListener('input', function (e) {
      const val = parseInt(e.target.value, 10);
      state.grid.cols = val;
      elements.colsVal.textContent = val;

      if (state.grid.sync) {
        state.grid.rows = val;
        elements.rowsSlider.value = val;
        elements.rowsVal.textContent = val;
      }
      renderCanvas();
      updatePageSizeCalculator();
      debouncedSaveSettings(100);
    });

    // Sync Rows & Columns
    elements.syncAspectRatio.addEventListener('change', function (e) {
      state.grid.sync = e.target.checked;
      if (state.grid.sync) {
        state.grid.cols = state.grid.rows;
        elements.colsSlider.value = state.grid.rows;
        elements.colsVal.textContent = state.grid.rows;
        renderCanvas();
        updatePageSizeCalculator();
      }
      saveSettingsImmediate();
    });

    // Grid Colour Picker
    elements.gridColor.addEventListener('input', function (e) {
      const hex = e.target.value;
      updateGridColor(hex);
    });

    // Hex Input Field
    elements.colorHexInput.addEventListener('change', function (e) {
      let hex = e.target.value.trim();
      if (!hex.startsWith('#')) hex = '#' + hex;
      if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
        updateGridColor(hex);
        saveSettingsImmediate();
      } else {
        elements.colorHexInput.value = state.grid.color.toUpperCase();
      }
    });

    // Preset Color Buttons
    elements.presetBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const color = btn.getAttribute('data-color');
        if (color) {
          updateGridColor(color);
          saveSettingsImmediate();
        }
      });
    });

    // RGB Channel Sliders
    [elements.colorR, elements.colorG, elements.colorB].forEach(slider => {
      slider.addEventListener('input', function () {
        const r = parseInt(elements.colorR.value, 10);
        const g = parseInt(elements.colorG.value, 10);
        const b = parseInt(elements.colorB.value, 10);
        elements.colorRVal.textContent = r;
        elements.colorGVal.textContent = g;
        elements.colorBVal.textContent = b;
        const hex = rgbToHex(r, g, b);
        state.grid.color = hex;
        elements.gridColor.value = hex;
        elements.colorHexInput.value = hex.toUpperCase();
        elements.colorHexVal.textContent = hex.toUpperCase();
        renderCanvas();
        debouncedSaveSettings(100);
      });
    });

    function updateGridColor(hex) {
      state.grid.color = hex;
      elements.gridColor.value = hex;
      elements.colorHexInput.value = hex.toUpperCase();
      elements.colorHexVal.textContent = hex.toUpperCase();

      const rgb = hexToRgb(hex);
      if (rgb) {
        elements.colorR.value = rgb.r;
        elements.colorG.value = rgb.g;
        elements.colorB.value = rgb.b;
        elements.colorRVal.textContent = rgb.r;
        elements.colorGVal.textContent = rgb.g;
        elements.colorBVal.textContent = rgb.b;
      }

      renderCanvas();
      debouncedSaveSettings(100);
    }

    // Grid Line Width (1 to 10 px)
    elements.widthSlider.addEventListener('input', function (e) {
      const val = parseInt(e.target.value, 10);
      state.grid.lineWidth = val;
      elements.widthVal.textContent = `${val} px`;
      renderCanvas();
      debouncedSaveSettings(100);
    });

    // Grid Line Opacity (0% to 100%)
    elements.opacitySlider.addEventListener('input', function (e) {
      const val = parseInt(e.target.value, 10);
      state.grid.opacity = val;
      elements.opacityVal.textContent = `${val}%`;
      renderCanvas();
      debouncedSaveSettings(100);
    });

    // Master Grid Overlay Visibility Toggle
    if (elements.toggleGridVisible) {
      elements.toggleGridVisible.addEventListener('change', function (e) {
        setGridVisibility(e.target.checked, true);
      });
    }

    // Toggle Diagonals
    elements.toggleDiagonals.addEventListener('change', function (e) {
      state.grid.diagonals = e.target.checked;
      renderCanvas();
      saveSettingsImmediate();
    });

    // Toggle Labels
    elements.toggleLabels.addEventListener('change', function (e) {
      state.grid.labels = e.target.checked;
      renderCanvas();
      saveSettingsImmediate();
    });

    // Toggle Grayscale Tonal Study
    elements.toggleGrayscale.addEventListener('change', function (e) {
      state.grid.grayscale = e.target.checked;
      updateBwButtonState();
      renderCanvas();
      saveSettingsImmediate();
    });

    // Brightness Slider (20% to 200%)
    if (elements.brightnessSlider) {
      elements.brightnessSlider.addEventListener('input', function (e) {
        const val = parseInt(e.target.value, 10);
        state.grid.brightness = val;
        if (elements.brightnessVal) elements.brightnessVal.textContent = `${val}%`;
        renderCanvas();
        debouncedSaveSettings(100);
      });
      elements.brightnessSlider.addEventListener('dblclick', resetBrightness);
    }
    if (elements.brightnessVal) {
      elements.brightnessVal.addEventListener('click', resetBrightness);
    }

    // Contrast Slider (20% to 250%)
    if (elements.contrastSlider) {
      elements.contrastSlider.addEventListener('input', function (e) {
        const val = parseInt(e.target.value, 10);
        state.grid.contrast = val;
        if (elements.contrastVal) elements.contrastVal.textContent = `${val}%`;
        renderCanvas();
        debouncedSaveSettings(100);
      });
      elements.contrastSlider.addEventListener('dblclick', resetContrast);
    }
    if (elements.contrastVal) {
      elements.contrastVal.addEventListener('click', resetContrast);
    }

    function resetBrightness() {
      state.grid.brightness = 100;
      if (elements.brightnessSlider) elements.brightnessSlider.value = 100;
      if (elements.brightnessVal) elements.brightnessVal.textContent = '100%';
      renderCanvas();
      debouncedSaveSettings(100);
      showToast('Brightness reset to 100%');
    }

    function resetContrast() {
      state.grid.contrast = 100;
      if (elements.contrastSlider) elements.contrastSlider.value = 100;
      if (elements.contrastVal) elements.contrastVal.textContent = '100%';
      renderCanvas();
      debouncedSaveSettings(100);
      showToast('Contrast reset to 100%');
    }

    // Reset Grid Settings Defaults
    elements.resetSettingsBtn.addEventListener('click', function () {
      state.grid.rows = 8;
      state.grid.cols = 8;
      state.grid.lineWidth = 2;
      state.grid.opacity = 80;
      state.grid.color = '#ffffff';
      state.grid.sync = false;
      state.grid.diagonals = false;
      state.grid.labels = false;
      state.grid.grayscale = false;
      state.grid.brightness = 100;
      state.grid.contrast = 100;
      setGridVisibility(true, false);

      elements.rowsSlider.value = 8;
      elements.rowsVal.textContent = '8';
      elements.colsSlider.value = 8;
      elements.colsVal.textContent = '8';
      elements.syncAspectRatio.checked = false;
      elements.widthSlider.value = 2;
      elements.widthVal.textContent = '2 px';
      elements.opacitySlider.value = 80;
      elements.opacityVal.textContent = '80%';
      elements.gridColor.value = '#ffffff';
      elements.colorHexInput.value = '#FFFFFF';
      elements.colorHexVal.textContent = '#FFFFFF';
      elements.colorR.value = 255;
      elements.colorG.value = 255;
      elements.colorB.value = 255;
      elements.colorRVal.textContent = '255';
      elements.colorGVal.textContent = '255';
      elements.colorBVal.textContent = '255';
      elements.toggleDiagonals.checked = false;
      elements.toggleLabels.checked = false;
      elements.toggleGrayscale.checked = false;
      updateBwButtonState();
      if (elements.brightnessSlider) elements.brightnessSlider.value = 100;
      if (elements.brightnessVal) elements.brightnessVal.textContent = '100%';
      if (elements.contrastSlider) elements.contrastSlider.value = 100;
      if (elements.contrastVal) elements.contrastVal.textContent = '100%';

      renderCanvas();
      updatePageSizeCalculator();
      saveSettingsImmediate();
      showToast('Grid settings reset to defaults');
    });
  }

  // ==========================================================================
  // Page Size Calculator Logic
  // ==========================================================================
  const paperPresets = {
    'a4': { w: 21.0, h: 29.7, unit: 'cm' },
    'a3': { w: 29.7, h: 42.0, unit: 'cm' },
    'a2': { w: 42.0, h: 59.4, unit: 'cm' },
    'a5': { w: 14.8, h: 21.0, unit: 'cm' },
    '8x10': { w: 8.0, h: 10.0, unit: 'inches' },
    '9x12': { w: 9.0, h: 12.0, unit: 'inches' },
    '11x14': { w: 11.0, h: 14.0, unit: 'inches' },
    '12x16': { w: 12.0, h: 16.0, unit: 'inches' },
    '16x20': { w: 16.0, h: 20.0, unit: 'inches' },
    '18x24': { w: 18.0, h: 24.0, unit: 'inches' }
  };

  function updatePageSizeCalculator() {
    const width = parseFloat(elements.pageWidth.value);
    const height = parseFloat(elements.pageHeight.value);
    const unit = elements.pageUnit.value;
    const cols = state.grid.cols;
    const rows = state.grid.rows;

    // Update orientation toggle button text
    if (elements.calcOrientationText) {
      if (width >= height) {
        elements.calcOrientationText.textContent = 'Landscape (⇄ Swap)';
      } else {
        elements.calcOrientationText.textContent = 'Portrait (⇄ Swap)';
      }
    }

    if (isNaN(width) || isNaN(height) || width <= 0 || height <= 0 || cols <= 0 || rows <= 0) {
      elements.calcColSpacing.textContent = '--';
      elements.calcRowSpacing.textContent = '--';
      elements.calcCellShape.textContent = 'Invalid input';
      updateProportionStatus(width, height, '--');
      return;
    }

    const isSplit = elements.marginSplitToggle && elements.marginSplitToggle.checked;
    let mTop = 0, mRight = 0, mBottom = 0, mLeft = 0;
    if (!isSplit) {
      const m = Math.max(0, parseFloat(elements.pageMargin.value) || 0);
      mTop = mRight = mBottom = mLeft = m;
    } else {
      mTop = Math.max(0, parseFloat(elements.marginTop.value) || 0);
      mRight = Math.max(0, parseFloat(elements.marginRight.value) || 0);
      mBottom = Math.max(0, parseFloat(elements.marginBottom.value) || 0);
      mLeft = Math.max(0, parseFloat(elements.marginLeft.value) || 0);
    }

    const unitSuffix = unit === 'inches' ? ' in' : (unit === 'mm' ? ' mm' : ' cm');
    const decimals = unit === 'mm' ? 1 : (unit === 'inches' ? 3 : 2);

    const drawWidth = width - (mLeft + mRight);
    const drawHeight = height - (mTop + mBottom);

    if (drawWidth <= 0 || drawHeight <= 0) {
      elements.calcColSpacing.textContent = '--';
      elements.calcRowSpacing.textContent = '--';
      elements.calcCellShape.className = 'calc-badge badge-rect';
      elements.calcCellShape.textContent = 'Margins too large';
      elements.calcDrawingArea.textContent = 'Margins exceed page size!';
      elements.rulerMarksCols.innerHTML = '';
      elements.rulerMarksRows.innerHTML = '';
      if (elements.calcCropRatioBtn) elements.calcCropRatioBtn.disabled = true;
      if (elements.calcProportionBanner) {
        elements.calcProportionBanner.className = 'calc-proportion-banner mismatched';
        if (elements.calcPropBadge) {
          elements.calcPropBadge.className = 'calc-badge badge-rect';
          elements.calcPropBadge.textContent = 'Invalid Margins';
        }
        if (elements.calcPropDesc) {
          elements.calcPropDesc.textContent = 'Margins exceed page dimensions. Reduce margins to calculate grid proportions.';
        }
      }
      return;
    }

    if (elements.calcCropRatioBtn && state.activeImage) {
      elements.calcCropRatioBtn.disabled = false;
    }

    elements.calcDrawingArea.textContent = `Grid Area: ${drawWidth.toFixed(decimals)} × ${drawHeight.toFixed(decimals)}${unitSuffix}`;

    const colSpacing = drawWidth / cols;
    const rowSpacing = drawHeight / rows;

    elements.calcColSpacing.textContent = `${colSpacing.toFixed(decimals)}${unitSuffix}`;
    elements.calcRowSpacing.textContent = `${rowSpacing.toFixed(decimals)}${unitSuffix}`;

    // Aspect ratio & square check
    const ratio = colSpacing / rowSpacing;
    const diff = Math.abs(colSpacing - rowSpacing);
    const tolerance = 0.01 * Math.max(colSpacing, rowSpacing);

    if (diff <= tolerance) {
      elements.calcCellShape.className = 'calc-badge badge-square';
      elements.calcCellShape.textContent = '✓ Square (1 : 1)';
    } else {
      elements.calcCellShape.className = 'calc-badge badge-rect';
      if (ratio > 1) {
        elements.calcCellShape.textContent = `Wide (${ratio.toFixed(2)} : 1)`;
      } else {
        elements.calcCellShape.textContent = `Tall (1 : ${(1 / ratio).toFixed(2)})`;
      }
    }

    // Ruler marks
    updateRulerMarks(width, height, cols, rows, colSpacing, rowSpacing, mTop, mRight, mBottom, mLeft, unitSuffix, decimals);

    // Update Target Ratio Badge & Proportion Check
    const pageRatioStr = formatRatioString(drawWidth, drawHeight);
    if (elements.calcTargetRatioBadge) {
      elements.calcTargetRatioBadge.textContent = pageRatioStr;
    }

    updateProportionStatus(drawWidth, drawHeight, pageRatioStr);

    // If currently cropping in 'page' mode, dynamically adapt crop box to page size
    if (state.crop.active && state.crop.ratioMode === 'page') {
      setCropBoxToRatio('page');
      updateCropBoxDom();
    }
  }

  function updateProportionStatus(drawWidth, drawHeight, pageRatioStr) {
    if (!elements.calcProportionBanner) return;

    if (!state.activeImage) {
      elements.calcProportionBanner.className = 'calc-proportion-banner';
      if (elements.calcPropBadge) {
        elements.calcPropBadge.className = 'calc-badge badge-muted';
        elements.calcPropBadge.textContent = 'No Image';
      }
      if (elements.calcPropDesc) {
        elements.calcPropDesc.textContent = `Load an image to compare proportions against the ${pageRatioStr} page grid area.`;
      }
      if (elements.calcCropRatioBtn) {
        elements.calcCropRatioBtn.disabled = true;
      }
      return;
    }

    const dims = getCanvasDisplayDimensions();
    const imgAspect = dims.w / dims.h;
    const pageAspect = (drawWidth > 0 && drawHeight > 0) ? (drawWidth / drawHeight) : 1;
    const diffPercent = Math.abs(imgAspect - pageAspect) / pageAspect;
    const matches = diffPercent <= 0.008; // within ~0.8%
    const imgRatioStr = formatRatioString(dims.w, dims.h);

    if (matches) {
      elements.calcProportionBanner.className = 'calc-proportion-banner matched';
      if (elements.calcPropBadge) {
        elements.calcPropBadge.className = 'calc-badge badge-square';
        elements.calcPropBadge.textContent = '✓ Proportions Match';
      }
      if (elements.calcPropDesc) {
        elements.calcPropDesc.textContent = `Image (${imgRatioStr}) matches page grid area (${pageRatioStr}). Physical grid cells will be 100% distortion-free.`;
      }
      if (elements.calcCropRatioBtn) {
        elements.calcCropRatioBtn.disabled = false;
        elements.calcCropRatioBtn.title = 'Image already matches page proportions, but you can re-crop to reframe.';
      }
    } else {
      elements.calcProportionBanner.className = 'calc-proportion-banner mismatched';
      if (elements.calcPropBadge) {
        elements.calcPropBadge.className = 'calc-badge badge-rect';
        elements.calcPropBadge.textContent = '⚠ Ratio Mismatch';
      }
      if (elements.calcPropDesc) {
        elements.calcPropDesc.textContent = `Image (${imgRatioStr}) differs from page (${pageRatioStr}). Force crop to prevent distorted grid cells when drawing.`;
      }
      if (elements.calcCropRatioBtn) {
        elements.calcCropRatioBtn.disabled = false;
        elements.calcCropRatioBtn.title = 'Force an image crop to match page drawing area height/width ratio';
      }
    }
  }

  function cropImageToPageRatio() {
    if (!state.activeImage) {
      showToast('Load an image first to crop to page proportions');
      return;
    }
    const pageData = getPageDrawingArea();
    if (pageData.drawWidth <= 0 || pageData.drawHeight <= 0) {
      showToast('Page margins exceed dimensions. Please adjust page size or margins first.');
      return;
    }

    closeMobileSidebar();
    enterCropMode({ ratioMode: 'page', customRatio: pageData.ratio });
  }

  function swapPageOrientation() {
    const curW = elements.pageWidth.value;
    const curH = elements.pageHeight.value;
    elements.pageWidth.value = curH;
    elements.pageHeight.value = curW;

    const isSplit = elements.marginSplitToggle && elements.marginSplitToggle.checked;
    if (isSplit) {
      const top = elements.marginTop.value;
      const bottom = elements.marginBottom.value;
      elements.marginTop.value = elements.marginLeft.value;
      elements.marginBottom.value = elements.marginRight.value;
      elements.marginLeft.value = top;
      elements.marginRight.value = bottom;
    }

    elements.pagePreset.value = 'custom';
    updatePageSizeCalculator();
    saveSettingsImmediate();
    showToast(`Orientation swapped to ${elements.pageWidth.value} × ${elements.pageHeight.value} ${elements.pageUnit.value}`);
  }

  function updateRulerMarks(w, h, cols, rows, colSpacing, rowSpacing, mTop, mRight, mBottom, mLeft, unitSuffix, decimals) {
    const colMarks = [];
    if (mLeft > 0) colMarks.push(`${mLeft.toFixed(decimals)} (margin)`);
    for (let i = 1; i < cols; i++) {
      colMarks.push((mLeft + i * colSpacing).toFixed(decimals));
    }
    if (mRight > 0) colMarks.push(`${(w - mRight).toFixed(decimals)} (margin)`);

    const rowMarks = [];
    if (mTop > 0) rowMarks.push(`${mTop.toFixed(decimals)} (margin)`);
    for (let j = 1; j < rows; j++) {
      rowMarks.push((mTop + j * rowSpacing).toFixed(decimals));
    }
    if (mBottom > 0) rowMarks.push(`${(h - mBottom).toFixed(decimals)} (margin)`);

    elements.rulerMarksCols.innerHTML = `<strong>Columns apart (top/bottom edge):</strong><br>${colMarks.join(', ')} ${unitSuffix}`;
    elements.rulerMarksRows.innerHTML = `<strong>Rows apart (left/right edge):</strong><br>${rowMarks.join(', ')} ${unitSuffix}`;
  }

  function matchImageAspectRatio() {
    if (!state.activeImage) {
      showToast('Load an image first to match its proportions');
      return;
    }

    const img = state.activeImage;
    const isRotatedQuarter = (state.rotation === 90 || state.rotation === 270);
    const imgW = isRotatedQuarter ? (img.height || img.naturalHeight) : (img.width || img.naturalWidth);
    const imgH = isRotatedQuarter ? (img.width || img.naturalWidth) : (img.height || img.naturalHeight);

    const isSplit = elements.marginSplitToggle && elements.marginSplitToggle.checked;
    const mTop = isSplit ? (parseFloat(elements.marginTop.value) || 0) : (parseFloat(elements.pageMargin.value) || 0);
    const mBottom = isSplit ? (parseFloat(elements.marginBottom.value) || 0) : (parseFloat(elements.pageMargin.value) || 0);
    const mLeft = isSplit ? (parseFloat(elements.marginLeft.value) || 0) : (parseFloat(elements.pageMargin.value) || 0);
    const mRight = isSplit ? (parseFloat(elements.marginRight.value) || 0) : (parseFloat(elements.pageMargin.value) || 0);

    const currentW = parseFloat(elements.pageWidth.value) || 21;
    const currentDrawW = Math.max(0.01, currentW - mLeft - mRight);

    // Calculate grid drawing area aspect ratio
    const gridAspect = (imgW / state.grid.cols) / (imgH / state.grid.rows);
    const newDrawH = (currentDrawW / state.grid.cols) / gridAspect * state.grid.rows;
    const newTotalH = newDrawH + mTop + mBottom;

    elements.pageHeight.value = parseFloat(newTotalH.toFixed(2));
    elements.pagePreset.value = 'custom';
    updatePageSizeCalculator();
    saveSettingsImmediate();
    showToast(`Updated height to ${elements.pageHeight.value} for matching proportions`);
  }

  function setupCalculatorListeners() {
    // Preset change
    elements.pagePreset.addEventListener('change', function (e) {
      const presetKey = e.target.value;
      if (paperPresets[presetKey]) {
        const p = paperPresets[presetKey];
        elements.pageUnit.value = p.unit;
        elements.pageWidth.value = p.w;
        elements.pageHeight.value = p.h;
        updatePageSizeCalculator();
        saveSettingsImmediate();
      }
    });

    // Unit change (with conversion)
    let prevUnit = elements.pageUnit.value;
    elements.pageUnit.addEventListener('change', function (e) {
      const newUnit = e.target.value;
      const w = parseFloat(elements.pageWidth.value);
      const h = parseFloat(elements.pageHeight.value);

      function convertVal(val) {
        if (isNaN(val)) return 0;
        let cm = prevUnit === 'inches' ? val * 2.54 : (prevUnit === 'mm' ? val / 10 : val);
        return newUnit === 'inches' ? cm / 2.54 : (newUnit === 'mm' ? cm * 10 : cm);
      }

      if (!isNaN(w) && !isNaN(h)) {
        elements.pageWidth.value = parseFloat(convertVal(w).toFixed(2));
        elements.pageHeight.value = parseFloat(convertVal(h).toFixed(2));
      }

      // Convert margins
      elements.pageMargin.value = parseFloat(convertVal(parseFloat(elements.pageMargin.value) || 0).toFixed(2));
      elements.marginTop.value = parseFloat(convertVal(parseFloat(elements.marginTop.value) || 0).toFixed(2));
      elements.marginRight.value = parseFloat(convertVal(parseFloat(elements.marginRight.value) || 0).toFixed(2));
      elements.marginBottom.value = parseFloat(convertVal(parseFloat(elements.marginBottom.value) || 0).toFixed(2));
      elements.marginLeft.value = parseFloat(convertVal(parseFloat(elements.marginLeft.value) || 0).toFixed(2));

      elements.marginUnitBadge.textContent = newUnit;
      prevUnit = newUnit;
      updatePageSizeCalculator();
      saveSettingsImmediate();
    });

    // Width & Height input
    elements.pageWidth.addEventListener('input', function () {
      elements.pagePreset.value = 'custom';
      updatePageSizeCalculator();
      debouncedSaveSettings(150);
    });

    elements.pageHeight.addEventListener('input', function () {
      elements.pagePreset.value = 'custom';
      updatePageSizeCalculator();
      debouncedSaveSettings(150);
    });

    // Margin split toggle
    elements.marginSplitToggle.addEventListener('change', function (e) {
      const isSplit = e.target.checked;
      if (isSplit) {
        elements.uniformMarginWrap.style.display = 'none';
        elements.splitMarginWrap.style.display = 'grid';
        const currentVal = elements.pageMargin.value || '0';
        elements.marginTop.value = currentVal;
        elements.marginRight.value = currentVal;
        elements.marginBottom.value = currentVal;
        elements.marginLeft.value = currentVal;
      } else {
        elements.uniformMarginWrap.style.display = 'block';
        elements.splitMarginWrap.style.display = 'none';
        elements.pageMargin.value = elements.marginTop.value || '0';
      }
      updatePageSizeCalculator();
      saveSettingsImmediate();
    });

    // Margin inputs listeners
    [elements.pageMargin, elements.marginTop, elements.marginRight, elements.marginBottom, elements.marginLeft].forEach(input => {
      input.addEventListener('input', function () {
        updatePageSizeCalculator();
        debouncedSaveSettings(150);
      });
    });

    // Force Crop to page ratio button
    if (elements.calcCropRatioBtn) {
      elements.calcCropRatioBtn.addEventListener('click', cropImageToPageRatio);
    }

    // Swap orientation button
    if (elements.calcSwapOrientationBtn) {
      elements.calcSwapOrientationBtn.addEventListener('click', swapPageOrientation);
    }

    // Match image proportions button (alternative)
    if (elements.calcMatchRatioBtn) {
      elements.calcMatchRatioBtn.addEventListener('click', matchImageAspectRatio);
    }

    // Crop Action Bar extra listeners
    if (elements.cropRatioSelect) {
      elements.cropRatioSelect.addEventListener('change', function (e) {
        const mode = e.target.value;
        state.crop.ratioMode = mode;
        setCropBoxToRatio(mode);
        updateCropBoxDom();
        if (mode === 'page') {
          showToast('Crop locked to Page Proportions');
        } else if (mode === '1:1') {
          showToast('Crop locked to 1:1 Square');
        } else if (mode === 'original') {
          showToast('Crop locked to Original Image Ratio');
        } else {
          showToast('Freeform Crop active');
        }
      });
    }

    if (elements.cropCenterBtn) {
      elements.cropCenterBtn.addEventListener('click', centerCropBox);
    }

    // Ruler marks expand/collapse toggle
    elements.rulerMarksToggle.addEventListener('click', function () {
      elements.rulerMarksBox.classList.toggle('open');
      const isOpen = elements.rulerMarksBox.classList.contains('open');
      elements.rulerMarksToggle.textContent = isOpen ? 'Hide Ruler Pencil Marks ▲' : 'Show Ruler Pencil Marks ▼';
      saveSettingsImmediate();
    });
  }

  // ==========================================================================
  // Drag & Drop File Upload
  // ==========================================================================
  function setupDragAndDrop() {
    const dropzone = elements.dropzone;
    const workspace = document.getElementById('artist-grid');

    ['dragenter', 'dragover'].forEach(eventName => {
      workspace.addEventListener(eventName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      workspace.addEventListener(eventName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });

    workspace.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        handleFileSelect(files[0]);
      }
    });

    dropzone.addEventListener('click', function (e) {
      if (e.target !== elements.emptySampleBtn && !elements.emptySampleBtn.contains(e.target)) {
        elements.fileInput.click();
      }
    });
  }

  // ==========================================================================
  // Window Resize & Keyboard Shortcuts
  // ==========================================================================
  function setupWindowEvents() {
    window.addEventListener('resize', () => {
      updateSidebarState();
      if (state.activeImage) {
        renderCanvas();
      }
      if (state.crop.active) {
        updateCropBoxDom();
      }
    });

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    // Keyboard Shortcuts
    window.addEventListener('keydown', function (e) {
      // Escape
      if (e.key === 'Escape') {
        if (state.crop.active) {
          exitCropMode(false);
          showToast('Crop cancelled');
        } else if (document.fullscreenElement) {
          document.exitFullscreen();
        }
      }
      // Enter: Apply crop if active
      if (e.key === 'Enter' && state.crop.active) {
        applyCrop();
      }

      // 'G' / 'g': Toggle Grid Overlay
      const activeEl = document.activeElement;
      const tag = activeEl ? activeEl.tagName.toUpperCase() : '';
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (activeEl && activeEl.isContentEditable);
      if (!isInput && (e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (state.activeImage) {
          e.preventDefault();
          toggleGridVisibility();
        }
      }
    });
  }

  // ==========================================================================
  // Attach Event Handlers & Initialize
  // ==========================================================================
  function init() {
    // Sidebar Toggles
    elements.toggleSidebarBtn.addEventListener('click', toggleSidebar);
    elements.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    elements.sidebarBackdrop.addEventListener('click', closeMobileSidebar);
    if (elements.mobileSidebarDoneBtn) {
      elements.mobileSidebarDoneBtn.addEventListener('click', closeMobileSidebar);
    }

    // Upload & Sample Buttons
    elements.uploadBtn.addEventListener('click', () => elements.fileInput.click());
    elements.emptyUploadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      elements.fileInput.click();
    });
    elements.fileInput.addEventListener('change', function (e) {
      if (e.target.files && e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
      }
    });

    elements.sampleBtn.addEventListener('click', loadSampleImage);
    elements.emptySampleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      loadSampleImage();
    });

    // Transform Buttons
    elements.rotateCcwBtn.addEventListener('click', () => rotateImage(-90));
    elements.rotateCwBtn.addEventListener('click', () => rotateImage(90));
    elements.cropToggleBtn.addEventListener('click', toggleCropMode);
    elements.resetImgBtn.addEventListener('click', resetImage);
    if (elements.clearImgBtn) {
      elements.clearImgBtn.addEventListener('click', clearCurrentSession);
    }
    if (elements.clearSessionBtn) {
      elements.clearSessionBtn.addEventListener('click', clearCurrentSession);
    }

    // Crop Action Bar & Crop Header Buttons
    elements.cropApplyBtn.addEventListener('click', applyCrop);
    elements.cropCancelBtn.addEventListener('click', () => {
      exitCropMode(false);
      showToast('Crop cancelled');
    });
    if (elements.cropHeaderApplyBtn) {
      elements.cropHeaderApplyBtn.addEventListener('click', applyCrop);
    }
    if (elements.cropHeaderCancelBtn) {
      elements.cropHeaderCancelBtn.addEventListener('click', () => {
        exitCropMode(false);
        showToast('Crop cancelled');
      });
    }

    // Mobile Bottom Bar Actions
    if (elements.mobileBtnRotate) {
      elements.mobileBtnRotate.addEventListener('click', () => rotateImage(90));
    }
    if (elements.mobileBtnCrop) {
      elements.mobileBtnCrop.addEventListener('click', toggleCropMode);
    }
    if (elements.mobileBtnBw) {
      elements.mobileBtnBw.addEventListener('click', toggleGrayscaleMode);
    }
    if (elements.mobileBtnGrid) {
      elements.mobileBtnGrid.addEventListener('click', toggleGridVisibility);
    }
    if (elements.mobileBtnSettings) {
      elements.mobileBtnSettings.addEventListener('click', toggleSidebar);
    }
    if (elements.mobileBtnExport) {
      elements.mobileBtnExport.addEventListener('click', exportImage);
    }

    // Mobile More Menu Actions
    if (elements.mobileMoreBtn && elements.mobileDropdownMenu) {
      elements.mobileMoreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = elements.mobileDropdownMenu.style.display === 'none';
        elements.mobileDropdownMenu.style.display = isHidden ? 'flex' : 'none';
      });

      document.addEventListener('click', (e) => {
        if (!elements.mobileMoreBtn.contains(e.target) && !elements.mobileDropdownMenu.contains(e.target)) {
          elements.mobileDropdownMenu.style.display = 'none';
        }
      });
    }

    if (elements.mobileMenuSample) {
      elements.mobileMenuSample.addEventListener('click', () => {
        elements.mobileDropdownMenu.style.display = 'none';
        loadSampleImage();
      });
    }
    if (elements.mobileMenuFullscreen) {
      elements.mobileMenuFullscreen.addEventListener('click', () => {
        elements.mobileDropdownMenu.style.display = 'none';
        toggleFullScreen();
      });
    }
    if (elements.mobileMenuReset) {
      elements.mobileMenuReset.addEventListener('click', () => {
        elements.mobileDropdownMenu.style.display = 'none';
        resetImage();
      });
    }
    if (elements.mobileMenuClose) {
      elements.mobileMenuClose.addEventListener('click', () => {
        elements.mobileDropdownMenu.style.display = 'none';
        clearCurrentSession();
      });
    }

    // Fullscreen & Export
    if (elements.gridToggleBtn) {
      elements.gridToggleBtn.addEventListener('click', toggleGridVisibility);
    }
    elements.fullscreenBtn.addEventListener('click', toggleFullScreen);
    elements.exitFullscreenBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
    });
    elements.exportBtn.addEventListener('click', exportImage);
    elements.sidebarDownloadBtn.addEventListener('click', exportImage);

    // Setup sub-systems
    setupControlListeners();
    setupCalculatorListeners();
    updatePageSizeCalculator();
    initCropDragHandlers();
    setupDragAndDrop();
    setupWindowEvents();
    updateSidebarState();

    // Restore saved filter/grid state and session image from storage
    loadSettings();
    restoreSessionImage();
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
