(() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    slideshow: {
      autoplay: true,
      intervalMs: 4400,
    },
    hover: {
      zoom: 1.035,
      zoomMs: 280,
    },
    reel: {
      speedPxPerSec: 36,
    },
  };

  const SETTING_LIMITS = {
    'slideshow.intervalMs': [1200, 20000],
    'hover.zoom': [1, 1.2],
    'hover.zoomMs': [0, 2000],
    'reel.speedPxPerSec': [8, 160],
  };

  function validateGallerySettings(input) {
    const result = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    for (const [group, fields] of Object.entries(DEFAULT_SETTINGS)) {
      const source = input?.[group];
      if (!source || typeof source !== 'object' || Array.isArray(source)) continue;
      for (const [name, fallback] of Object.entries(fields)) {
        const candidate = source[name];
        const range = SETTING_LIMITS[`${group}.${name}`];
        if (range && typeof candidate === 'number' && Number.isFinite(candidate)) {
          result[group][name] = Math.max(range[0], Math.min(range[1], candidate));
        } else if (typeof fallback === 'boolean' && typeof candidate === 'boolean') {
          result[group][name] = candidate;
        }
      }
    }
    return result;
  }

  const settings = validateGallerySettings(window.ProjectGallerySettings);
  const root = document.documentElement;
  const reduceMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DRAG_CLICK_DELAY = 140;

  const SLIDES = [
    {
      kicker: '01 · Tổng thể hệ thống',
      title: 'Mô hình tủ điện và tải thực nghiệm HEMS',
      description: 'Tích hợp đồng hồ MFM384, PLC Siemens S7-1200, biến tần GD20, nút dừng khẩn cấp E-Stop và các tải tiêu biểu.',
      thumb: 'assets/gallery/thumbs/01-mo-hinh-tong-the.webp',
      full: 'assets/gallery/full/01-mo-hinh-tong-the.webp',
      alt: 'Ảnh chụp mô hình tổng thể hệ thống HEMS trong tủ điện và bảng tải thực nghiệm',
    },
    {
      kicker: '02 · Đấu nối phần cứng',
      title: 'Bố trí tủ điện và mạch động lực – điều khiển',
      description: 'Hoàn thiện đi dây RS485, nguồn 24VDC, contactor đóng cắt tải và các tuyến bảo vệ phần cứng trước kiểm thử.',
      thumb: 'assets/gallery/thumbs/02-dau-noi-tu-dien.webp',
      full: 'assets/gallery/full/02-dau-noi-tu-dien.webp',
      alt: 'Ảnh chụp chi tiết đấu nối dây bên trong tủ điện điều khiển HEMS',
    },
    {
      kicker: '03 · Giao diện tại tủ',
      title: 'Màn hình HMI Siemens KTP700 tại hiện trường',
      description: 'Hiển thị trực quan điện áp, dòng điện, công suất và trạng thái đóng cắt tại tủ điều khiển trung tâm.',
      thumb: 'assets/gallery/thumbs/03-hmi-ktp700.webp',
      full: 'assets/gallery/full/03-hmi-ktp700.webp',
      alt: 'Màn hình HMI Siemens KTP700 hiển thị thông số giám sát chính',
    },
    {
      kicker: '04 · Đo lường Modbus RTU',
      title: 'Đồng hồ đa năng Selec MFM384 trên mặt tủ',
      description: 'Đo trực tiếp V, I, kW, kWh ba pha/một pha và truyền thông qua chuẩn RS485 Modbus RTU về PLC S7-1200.',
      thumb: 'assets/gallery/thumbs/04-mfm384-lcd.webp',
      full: 'assets/gallery/full/04-mfm384-lcd.webp',
      alt: 'Mặt hiển thị LCD của đồng hồ đo điện năng Selec MFM384',
    },
    {
      kicker: '05 · Đối chiếu đo kiểm',
      title: 'So sánh giá trị MFM384 với ampe kìm KEW2200',
      description: 'Kiểm tra sai lệch dòng điện và điện áp giữa thiết bị đo chuẩn cầm tay và đồng hồ tủ điện trong phòng thí nghiệm.',
      thumb: 'assets/gallery/thumbs/05-doi-chieu-kew2200.webp',
      full: 'assets/gallery/full/05-doi-chieu-kew2200.webp',
      alt: 'Đo đối chiếu giữa ampe kìm Kyoritsu KEW2200 và đồng hồ MFM384',
    },
    {
      kicker: '06 · Bảo vệ & truyền động',
      title: 'Biến tần INVT GD20 và liên động E-Stop',
      description: 'Kiểm soát quạt/động cơ qua thanh ghi tần số và ưu tiên trạng thái dừng khẩn cấp vật lý tại phần cứng.',
      thumb: 'assets/gallery/thumbs/06-gd20-estop.webp',
      full: 'assets/gallery/full/06-gd20-estop.webp',
      alt: 'Biến tần INVT GD20 và nút dừng khẩn cấp E-Stop trên mặt tủ',
    },
    {
      kicker: '07 · Ứng dụng đa nền tảng',
      title: 'Mobile App Smart Home AI 3 phân hệ chính',
      description: 'Tổng quan điện năng, điều khiển theo phòng và màn hình phân tích/dự báo phụ tải 24 giờ trên thiết bị di động.',
      thumb: 'assets/gallery/thumbs/07-mobile-app-3panel.webp',
      full: 'assets/gallery/full/07-mobile-app-3panel.webp',
      alt: 'Ba màn hình chính của ứng dụng di động Smart Home AI',
    },
    {
      kicker: '08 · Cảnh báo tức thời',
      title: 'Kênh thông báo sự kiện qua Telegram và Zalo',
      description: 'Backend gửi cảnh báo vượt hạn mức, bất thường phụ tải hoặc mất kết nối tới chủ nhà theo thời gian thực.',
      thumb: 'assets/gallery/thumbs/08-canh-bao-telegram-zalo.webp',
      full: 'assets/gallery/full/08-canh-bao-telegram-zalo.webp',
      alt: 'Giao diện tin nhắn cảnh báo năng lượng trên Telegram và Zalo',
    },
  ];

  const TECH_REEL_ITEMS = [
    'MFM384 RS485',
    'PLC S7-1200 1215C',
    'HMI KTP700',
    'Biến tần INVT GD20',
    'E-Stop Liên động cứng',
    'Flask REST API',
    'SQLite & Audit Log',
    'Random Forest / XGBoost',
    'Telegram & Zalo Alert',
    'Expo Mobile & Web Portal',
  ];

  const photoCache = new Map();
  function decodedPhoto(src, priority = 'low') {
    if (!photoCache.has(src)) {
      const img = new Image();
      img.decoding = 'async';
      img.fetchPriority = priority;
      img.src = src;
      const job = typeof img.decode === 'function'
        ? img.decode().then(() => src).catch(() => src)
        : Promise.resolve(src);
      photoCache.set(src, job);
    }
    return photoCache.get(src);
  }

  function isMotionPaused() {
    return (
      document.hidden ||
      root.dataset.motion === 'paused' ||
      (reduceMotionMedia.matches && root.dataset.motion !== 'running')
    );
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function circularOffset(index, active, length) {
    let diff = mod(index - active, length);
    if (diff > length / 2) diff -= length;
    return diff;
  }

  function initGallery() {
    const viewport = document.getElementById('galleryViewport');
    const timeline = document.getElementById('galleryTimeline');
    const kickerEl = document.getElementById('galleryKicker');
    const titleEl = document.getElementById('gallerySlideTitle');
    const descEl = document.getElementById('gallerySlideDesc');
    const counterEl = document.getElementById('galleryCounter');
    const prevBtn = document.getElementById('galleryPrevBtn');
    const nextBtn = document.getElementById('galleryNextBtn');
    const playBtn = document.getElementById('galleryPlayBtn');
    const zoomBtn = document.getElementById('galleryZoomBtn');

    const lightbox = document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('lightboxImage');
    const lightboxKicker = document.getElementById('lightboxKicker');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxPrev = document.getElementById('lightboxPrevBtn');
    const lightboxNext = document.getElementById('lightboxNextBtn');
    const lightboxClose = document.getElementById('lightboxCloseBtn');
    const lightboxThumbs = document.getElementById('lightboxThumbs');

    if (!viewport || !timeline) return;

    let activeIndex = 0;
    let playing = settings.slideshow.autoplay && !isMotionPaused();
    let hovered = false;
    let autoplayTimer = null;
    let drag = null;

    const cards = SLIDES.map((slide, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-card';
      btn.setAttribute('aria-label', `Xem ${slide.title}`);

      const img = document.createElement('img');
      img.src = slide.thumb;
      img.alt = slide.alt;
      img.width = 640;
      img.height = 420;
      img.draggable = false;
      img.decoding = 'async';

      const badge = document.createElement('span');
      badge.className = 'gallery-card-badge';
      badge.textContent = String(index + 1).padStart(2, '0');

      btn.append(img, badge);
      btn.addEventListener('click', () => {
        if (performance.now() - (drag?.ended || 0) < DRAG_CLICK_DELAY) return;
        if (index === activeIndex) {
          openLightbox(index);
        } else {
          goTo(index);
          setPlaying(false);
        }
      });

      viewport.append(btn);
      return btn;
    });

    const ticks = SLIDES.map((slide, index) => {
      const tick = document.createElement('button');
      tick.type = 'button';
      tick.className = 'gallery-tick';
      tick.setAttribute('aria-label', `Chuyển tới ảnh ${index + 1}: ${slide.title}`);
      tick.addEventListener('click', () => {
        goTo(index);
        setPlaying(false);
      });
      timeline.append(tick);
      return tick;
    });

    const thumbButtons = SLIDES.map((slide, index) => {
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = 'lightbox-thumb';
      thumbBtn.setAttribute('aria-label', `Ảnh ${index + 1}: ${slide.title}`);
      const img = document.createElement('img');
      img.src = slide.thumb;
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      thumbBtn.append(img);
      thumbBtn.addEventListener('click', () => {
        goTo(index);
        syncLightbox();
      });
      lightboxThumbs?.append(thumbBtn);
      return thumbBtn;
    });

    function preloadNeighbors(idx) {
      const next = SLIDES[mod(idx + 1, SLIDES.length)];
      const prev = SLIDES[mod(idx - 1, SLIDES.length)];
      void decodedPhoto(SLIDES[idx].full, 'high');
      void decodedPhoto(next.full, 'low');
      void decodedPhoto(prev.full, 'low');
    }

    function updatePlayButton() {
      if (!playBtn) return;
      const isPlaying = playing && !isMotionPaused();
      playBtn.setAttribute('aria-pressed', String(isPlaying));
      playBtn.setAttribute('aria-label', isPlaying ? 'Tạm dừng trình chiếu ảnh' : 'Tiếp tục trình chiếu ảnh');
      playBtn.textContent = isPlaying ? 'Tạm dừng' : 'Tự chạy';
    }

    function scheduleAutoplay() {
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
      if (!playing || isMotionPaused()) return;
      autoplayTimer = window.setInterval(() => {
        if (hovered || lightbox?.open || isMotionPaused()) return;
        goTo(activeIndex + 1, { fromAutoplay: true });
      }, settings.slideshow.intervalMs);
    }

    function setPlaying(nextPlaying) {
      playing = Boolean(nextPlaying);
      updatePlayButton();
      scheduleAutoplay();
    }

    function render() {
      const slide = SLIDES[activeIndex];
      if (kickerEl) kickerEl.textContent = slide.kicker;
      if (titleEl) titleEl.textContent = slide.title;
      if (descEl) descEl.textContent = slide.description;
      if (counterEl) {
        counterEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(SLIDES.length).padStart(2, '0')}`;
      }

      const compact = window.innerWidth < 720;
      const spreadX = compact ? 150 : 250;

      cards.forEach((card, index) => {
        const offset = circularOffset(index, activeIndex, SLIDES.length);
        const abs = Math.abs(offset);
        const visible = abs <= 2;

        card.classList.toggle('is-active', offset === 0);
        card.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
        card.tabIndex = visible ? 0 : -1;

        if (!visible) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.transform = `translate3d(${offset * spreadX}px, 16px, -240px) scale(0.7)`;
          card.style.zIndex = '0';
          return;
        }

        const tx = offset * spreadX;
        const tz = -abs * 110;
        const ry = offset * -14;
        const scale = offset === 0 ? 1 : abs === 1 ? 0.84 : 0.7;
        const opacity = offset === 0 ? 1 : abs === 1 ? 0.68 : 0.34;

        card.style.opacity = String(opacity);
        card.style.pointerEvents = 'auto';
        card.style.zIndex = String(10 - abs);
        card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`;
      });

      ticks.forEach((tick, index) => {
        tick.classList.toggle('is-active', index === activeIndex);
        tick.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
      });

      preloadNeighbors(activeIndex);
    }

    function goTo(index) {
      activeIndex = mod(index, SLIDES.length);
      render();
      if (lightbox?.open) syncLightbox();
    }

    function syncLightbox() {
      if (!lightbox || !lightboxImg) return;
      const slide = SLIDES[activeIndex];
      if (lightboxKicker) lightboxKicker.textContent = slide.kicker;
      if (lightboxTitle) lightboxTitle.textContent = slide.title;
      if (lightboxDesc) lightboxDesc.textContent = slide.description;
      if (lightboxCounter) {
        lightboxCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(SLIDES.length).padStart(2, '0')}`;
      }

      thumbButtons.forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === activeIndex);
        btn.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
      });

      const targetSrc = slide.full;
      lightboxImg.alt = slide.alt;
      void decodedPhoto(targetSrc, 'high').then((resolvedSrc) => {
        if (SLIDES[activeIndex]?.full === targetSrc) {
          lightboxImg.src = resolvedSrc;
        }
      });
    }

    function openLightbox(index = activeIndex) {
      if (!lightbox) return;
      goTo(index);
      syncLightbox();
      if (typeof lightbox.showModal === 'function') {
        if (!lightbox.open) lightbox.showModal();
      } else {
        lightbox.setAttribute('open', '');
      }
      lightboxClose?.focus();
    }

    function closeLightbox() {
      if (!lightbox) return;
      if (typeof lightbox.close === 'function') {
        if (lightbox.open) lightbox.close();
      } else {
        lightbox.removeAttribute('open');
      }
    }

    prevBtn?.addEventListener('click', () => {
      goTo(activeIndex - 1);
      setPlaying(false);
    });
    nextBtn?.addEventListener('click', () => {
      goTo(activeIndex + 1);
      setPlaying(false);
    });
    playBtn?.addEventListener('click', () => {
      setPlaying(!playing);
    });
    zoomBtn?.addEventListener('click', () => {
      openLightbox(activeIndex);
    });

    lightboxPrev?.addEventListener('click', () => goTo(activeIndex - 1));
    lightboxNext?.addEventListener('click', () => goTo(activeIndex + 1));
    lightboxClose?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox?.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
    });

    viewport.addEventListener('pointerenter', () => {
      hovered = true;
    });
    viewport.addEventListener('pointerleave', () => {
      hovered = false;
    });

    viewport.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      drag = { startX: event.clientX, moved: false, ended: 0 };
    });
    window.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      if (Math.abs(dx) > 42) {
        drag.moved = true;
        goTo(activeIndex + (dx < 0 ? 1 : -1));
        setPlaying(false);
        drag.startX = event.clientX;
      }
    });
    window.addEventListener('pointerup', () => {
      if (!drag) return;
      if (drag.moved) drag.ended = performance.now();
      drag = null;
    });

    window.addEventListener('resize', render);
    document.addEventListener('visibilitychange', () => {
      updatePlayButton();
      scheduleAutoplay();
    });
    reduceMotionMedia.addEventListener('change', () => {
      updatePlayButton();
      scheduleAutoplay();
    });

    const motionObserver = new MutationObserver(() => {
      updatePlayButton();
      scheduleAutoplay();
    });
    motionObserver.observe(root, { attributeFilter: ['data-motion'] });

    render();
    updatePlayButton();
    scheduleAutoplay();
  }

  function initTechReel() {
    const reel = document.getElementById('techReel');
    const track = reel?.querySelector('.tech-reel-track');
    if (!reel || !track) return;

    const createSet = (hidden) => {
      const set = document.createElement('div');
      set.className = 'tech-reel-set';
      if (hidden) set.setAttribute('aria-hidden', 'true');
      for (const label of TECH_REEL_ITEMS) {
        const chip = document.createElement('span');
        chip.className = 'tech-reel-chip';
        chip.textContent = label;
        set.append(chip);
      }
      return set;
    };

    const primarySet = createSet(false);
    const repeatSet = createSet(true);
    track.replaceChildren(primarySet, repeatSet);

    let step = primarySet.getBoundingClientRect().width || 800;
    let offset = 0;
    let speed = 1;
    let hovered = false;
    let focused = false;
    let lastTime;
    let frameId;

    const measure = () => {
      const measured = primarySet.getBoundingClientRect().width;
      if (measured > 0) step = measured;
    };

    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measure);
      observer.observe(primarySet);
    }

    function tick(now) {
      frameId = undefined;
      // Clamp elapsed time so switching back from a background tab never jumps.
      const elapsed = Math.max(0, Math.min(now - (lastTime ?? now), 32));
      lastTime = now;

      if (isMotionPaused()) {
        lastTime = undefined;
        return;
      }

      const held = hovered || focused;
      speed = held ? Math.max(0, speed - elapsed / 180) : Math.min(1, speed + elapsed / 220);

      if (elapsed > 0 && speed > 0 && step > 0) {
        offset = (offset + (elapsed / 1000) * settings.reel.speedPxPerSec * speed) % step;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }

      if (!held || speed > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        lastTime = undefined;
      }
    }

    function schedule() {
      if (frameId === undefined && !isMotionPaused()) {
        frameId = requestAnimationFrame(tick);
      }
    }

    reel.addEventListener('pointerenter', () => {
      hovered = true;
      schedule();
    });
    reel.addEventListener('pointerleave', () => {
      hovered = false;
      schedule();
    });
    reel.addEventListener('focusin', () => {
      focused = true;
      schedule();
    });
    reel.addEventListener('focusout', () => {
      focused = false;
      schedule();
    });

    document.addEventListener('visibilitychange', () => {
      lastTime = undefined;
      hovered = false;
      schedule();
    });
    reduceMotionMedia.addEventListener('change', schedule);
    new MutationObserver(schedule).observe(root, { attributeFilter: ['data-motion'] });

    measure();
    schedule();
  }

  function initStageControls() {
    const motionBtn = document.getElementById('motionToggleBtn');
    const fullscreenBtn = document.getElementById('fullscreenToggleBtn');
    const statusEl = document.getElementById('stageControlsStatus');

    const announce = (msg) => {
      if (statusEl) statusEl.textContent = msg;
    };

    if (motionBtn) {
      const syncMotionButton = () => {
        const paused = isMotionPaused();
        motionBtn.setAttribute('aria-pressed', String(paused));
        const label = paused ? 'Tiếp tục chuyển động' : 'Tạm dừng chuyển động';
        motionBtn.setAttribute('aria-label', label);
        motionBtn.title = label;
      };

      motionBtn.addEventListener('click', () => {
        const nextPaused = !isMotionPaused();
        root.dataset.motion = nextPaused ? 'paused' : 'running';
        syncMotionButton();
        announce(nextPaused ? 'Đã tạm dừng chuyển động trình chiếu.' : 'Đã bật lại chuyển động trình chiếu.');
      });

      reduceMotionMedia.addEventListener('change', syncMotionButton);
      syncMotionButton();
    }

    if (fullscreenBtn) {
      if (document.fullscreenEnabled === false || typeof document.documentElement.requestFullscreen !== 'function') {
        fullscreenBtn.hidden = true;
      } else {
        const syncFullscreenButton = () => {
          const active = Boolean(document.fullscreenElement);
          fullscreenBtn.setAttribute('aria-pressed', String(active));
          const label = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
          fullscreenBtn.setAttribute('aria-label', label);
          fullscreenBtn.title = label;
        };

        fullscreenBtn.addEventListener('click', () => {
          if (document.fullscreenElement) {
            void document.exitFullscreen?.().catch(() => {});
          } else {
            void document.documentElement.requestFullscreen?.().catch(() => {});
          }
        });

        document.addEventListener('fullscreenchange', syncFullscreenButton);
        syncFullscreenButton();
      }
    }
  }

  function initContactDraftForm() {
    const form = document.getElementById('contactDraftForm');
    const nameInput = document.getElementById('draftNameInput');
    const emailInput = document.getElementById('draftEmailInput');
    const messageInput = document.getElementById('draftMessageInput');
    const statusEl = document.getElementById('draftStatus');
    const outputEl = document.getElementById('draftOutput');
    if (!form || !nameInput || !emailInput || !messageInput) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const body = messageInput.value.trim();
      if (!name || !email || !body) {
        if (statusEl) statusEl.textContent = 'Vui lòng điền đủ họ tên, email và nội dung trao đổi.';
        return;
      }

      const draft = [
        `Người gửi: ${name} (${email})`,
        'Dự án: Smart Home AI / HEMS',
        '',
        body,
      ].join('\n');

      if (outputEl) {
        outputEl.value = draft;
        outputEl.hidden = false;
      }

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(draft);
          if (statusEl) statusEl.textContent = 'Đã sao chép lời nhắn vào clipboard. Bạn có thể dán để gửi qua email.';
          return;
        }
      } catch {
        // Fallback below shows the readonly draft textarea for manual copy.
      }

      if (outputEl) {
        outputEl.focus();
        outputEl.select();
      }
      if (statusEl) statusEl.textContent = 'Đã tạo bản nháp bên dưới để bạn sao chép thủ công.';
    });
  }

  initGallery();
  initTechReel();
  initStageControls();
  initContactDraftForm();
})();
