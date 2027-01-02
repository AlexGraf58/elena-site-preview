(function () {
  'use strict';

  // --- Единый блок контактов Елены Анатольевны Охлопковой ---
  const SITE_CONTACTS = {
    phone: '+7 913 633-85-33',
    email: 'elenaanatolyevnao@yandex.ru',
    telegram: 'https://t.me/sazon64',
    max: 'https://max.ru/u/f9LHodD0cOKpuFtyerIHIxgz0vl0cS1lcH1gQPmWWJzSRrhzETxFIwKu9Do',
  };

  // --- Единый конфиг интеграций Волны 2 (S-13 / S-21: заполняется на боевом .ru после РКН) ---
  window.SITE_INTEGRATIONS = window.SITE_INTEGRATIONS || {
    emailService: 'Dashamail', // резерв: UniSender
    emailFormAction: '',
    senlerUrl: '',
    maxBotUrl: '',
    tgBotUrl: '',
  };

  document.querySelectorAll('[data-contacts-slot]').forEach((slot) => {
    const items = [];
    if (SITE_CONTACTS.phone) {
      const cleanTel = SITE_CONTACTS.phone.replace(/[^\d+]/g, '');
      items.push(`<a href="tel:${escapeHtml(cleanTel)}" data-goal="click_phone">${escapeHtml(SITE_CONTACTS.phone)}</a>`);
    }
    if (SITE_CONTACTS.email) {
      items.push(`<a href="mailto:${escapeHtml(SITE_CONTACTS.email)}" data-goal="contact_click">${escapeHtml(SITE_CONTACTS.email)}</a>`);
    }
    if (SITE_CONTACTS.telegram) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.telegram)}" target="_blank" rel="noopener" data-goal="contact_click">Telegram</a>`);
    }
    if (SITE_CONTACTS.max) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.max)}" target="_blank" rel="noopener" data-goal="contact_click">MAX</a>`);
    }
    if (items.length) slot.innerHTML = items.join(' · ');
  });

  // --- Мобильное меню ---
  const menuBtn = document.querySelector('[data-menu-btn]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Нативные модальные диалоги с light-dismiss fallback (Modern Web Guidance) ---
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.querySelectorAll('video').forEach((v) => v.pause());
    });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!inside) dialog.close();
      });
    }
  });

  // --- Обёртка целей Яндекс.Метрики (активируется при подключении YM_COUNTER_ID на домене .ru) ---
  window.YM_COUNTER_ID = window.YM_COUNTER_ID || null;
  window.trackGoal = function (name, params) {
    try {
      if (typeof window.ym === 'function' && window.YM_COUNTER_ID) {
        window.ym(window.YM_COUNTER_ID, 'reachGoal', name, params || {});
      }
    } catch (_) { /* noop */ }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-goal]');
    if (el) {
      window.trackGoal(el.dataset.goal, { label: (el.textContent || '').trim().slice(0, 60) });
      return;
    }
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) {
      window.trackGoal('click_phone', { href });
    } else if (
      href.startsWith('mailto:') ||
      /t\.me\/sazon64|max\.ru\/|vk\.ru\/psyholog_ohlopkova/i.test(href)
    ) {
      window.trackGoal('contact_click', { href });
    }
  });

  // --- Уведомление о cookie (152-ФЗ) ---
  const cookieBanner = document.getElementById('cookie-banner');
  const cookieOkBtn = document.getElementById('cookie-ok-btn');
  if (cookieBanner) {
    let accepted = false;
    try { accepted = localStorage.getItem('elena_cookie_ok') === '1'; } catch (_) { /* noop */ }
    if (!accepted) cookieBanner.hidden = false;
    if (cookieOkBtn) {
      cookieOkBtn.addEventListener('click', () => {
        try { localStorage.setItem('elena_cookie_ok', '1'); } catch (_) { /* noop */ }
        cookieBanner.hidden = true;
      });
    }
  }

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.openDialog);
      if (dlg && typeof dlg.showModal === 'function') {
        dlg.showModal();
        const vid = dlg.querySelector('video');
        if (vid) {
          vid.play().catch(() => {});
          window.trackGoal('video_play');
        }
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  // --- Просмотр дипломов в крупном окне (WebP + JPG-фолбэк) ---
  const docDialog = document.getElementById('doc-dialog');
  const docDialogTitle = document.getElementById('doc-dialog-title');
  const docDialogImg = document.getElementById('doc-dialog-img');
  const docDialogWebp = document.getElementById('doc-dialog-webp');
  const docDialogNote = document.getElementById('doc-dialog-note');
  if (docDialog && docDialogImg) {
    document.querySelectorAll('[data-doc-src]').forEach((card) => {
      card.addEventListener('click', () => {
        if (docDialogWebp) docDialogWebp.srcset = card.dataset.docWebp || '';
        docDialogImg.src = card.dataset.docSrc;
        docDialogImg.alt = card.dataset.docTitle || 'Документ об образовании';
        if (docDialogTitle) docDialogTitle.textContent = card.dataset.docTitle || 'Документ';
        if (docDialogNote) docDialogNote.textContent = card.dataset.docNote || '';
        docDialog.showModal();
      });
    });
  }

  // --- Синхронизация ARIA-валидации с :user-invalid (Modern Web Guidance) ---
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
  const flagged = new WeakSet();
  const dirty = new WeakMap();

  const syncFieldAria = (el) => {
    if (!el || !el.matches || !el.matches('input, select, textarea')) return;
    if (supportsUserInvalid) {
      const invalid = el.matches(':user-invalid');
      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
      }
    } else if (el.checkValidity) {
      const valid = el.validity.valid;
      el.classList.toggle('user-invalid-fallback', !valid);
      el.setAttribute('aria-invalid', valid ? 'false' : 'true');
      linkError(el, !valid);
    }
  };

  document.querySelectorAll('form input, form select, form textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
    // Защита приватности в Вебвизоре Яндекс.Метрики (152-ФЗ)
    el.classList.add('ym-disable-keys');
  });

  document.addEventListener('blur', (e) => {
    if (supportsUserInvalid) {
      syncFieldAria(e.target);
    } else if (e.target.checkValidity) {
      const st = dirty.get(e.target) || { i: false, b: false };
      st.b = true;
      dirty.set(e.target, st);
      if (st.i) syncFieldAria(e.target);
    }
  }, true);

  document.addEventListener('input', (e) => {
    if (supportsUserInvalid) {
      if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) syncFieldAria(e.target);
    } else if (e.target.checkValidity) {
      const st = dirty.get(e.target) || { i: false, b: false };
      st.i = true;
      dirty.set(e.target, st);
      if (st.b) syncFieldAria(e.target);
    }
  });

  document.addEventListener('change', (e) => {
    syncFieldAria(e.target);
  }, true);

  document.addEventListener('invalid', (e) => {
    syncFieldAria(e.target);
  }, true);

  // --- Фильтр тем запросов ---
  const topicChips = document.querySelectorAll('[data-topic-filter]');
  const topicCards = document.querySelectorAll('[data-topic-card]');
  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.topicFilter;
      topicChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      topicCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.topicCard === filter;
        card.hidden = !show;
      });
    });
  });

  // --- Калькулятор и форма записи (главная страница) ---
  const bookingSection = document.getElementById('booking');
  if (bookingSection) {
    const PRICES = {
      online: { 60: 4000, 90: 5000 },
      offline: { 60: 5000, 90: 6000 },
      pair: { 60: 6000, 90: 7000 },
    };
    const SLOTS = {
      online: {
        days: 'Пн, Ср, Пт',
        list: [
          ['Пн 11:00 МСК', '14:00 Омск'],
          ['Пн 13:00 МСК', '16:00 Омск'],
          ['Пн 20:00 МСК', '23:00 Омск'],
          ['Ср 11:00 МСК', '14:00 Омск'],
          ['Ср 13:00 МСК', '16:00 Омск'],
          ['Ср 20:00 МСК', '23:00 Омск'],
          ['Пт 11:00 МСК', '14:00 Омск'],
          ['Пт 13:00 МСК', '16:00 Омск'],
          ['Пт 20:00 МСК', '23:00 Омск'],
        ],
      },
      offline: {
        days: 'Вт, Чт, Сб',
        list: [
          ['Вт 10:00 МСК', '13:00 Омск'],
          ['Вт 12:00 МСК', '15:00 Омск'],
          ['Вт 13:00 МСК', '16:00 Омск'],
          ['Вт 20:00 МСК', '23:00 Омск'],
          ['Чт 10:00 МСК', '13:00 Омск'],
          ['Чт 12:00 МСК', '15:00 Омск'],
          ['Чт 13:00 МСК', '16:00 Омск'],
          ['Сб 10:00 МСК', '13:00 Омск'],
          ['Сб 12:00 МСК', '15:00 Омск'],
        ],
      },
      pair: {
        days: 'По выбору: онлайн (Пн/Ср/Пт) или очно (Вт/Чт/Сб)',
        list: [
          ['Вт 13:00 МСК', 'очно · 16:00 Омск'],
          ['Чт 12:00 МСК', 'очно · 15:00 Омск'],
          ['Ср 20:00 МСК', 'онлайн · 23:00 Омск'],
          ['Пт 13:00 МСК', 'онлайн · 16:00 Омск'],
        ],
      },
    };

    const state = {
      tab: 'live', // live | chat
      mode: 'online', // online | offline | pair
      duration: 60,
      pkg: 1, // 1 | 5 | 10
      slot: 'Пн 11:00 МСК',
      messenger: 'Telegram',
    };

    const fmt = (n) => `${n.toLocaleString('ru-RU')} ₽`;
    const tabBtns = document.querySelectorAll('[data-format-tab]');
    const panels = document.querySelectorAll('[data-format-panel]');
    const modeBtns = document.querySelectorAll('[data-mode]');
    const durBtns = document.querySelectorAll('[data-duration]');
    const pkgBtns = document.querySelectorAll('[data-pkg]');
    const msgBtns = document.querySelectorAll('[data-messenger]');
    const slotsContainer = document.getElementById('slots-container');
    const slotsDaysLabel = document.getElementById('slots-days-label');
    const cabinetsBox = document.getElementById('cabinets-box');
    const totalEl = document.getElementById('price-total');
    const noteEl = document.getElementById('price-note');
    const installmentEl = document.getElementById('installment-note');
    const rulesSummary = document.getElementById('form-summary-rules');
    const submitBtn = document.getElementById('booking-submit-btn');
    const topicSelect = document.getElementById('req-topic');
    const problemText = document.getElementById('req-problem');
    const problemCount = document.getElementById('req-problem-count');
    const bookingForm = document.getElementById('booking-form');
    const bookingResult = document.getElementById('booking-result');
    const slotWrap = document.getElementById('slot-picker-wrap');

    const renderSlots = () => {
      if (!slotsContainer) return;
      const cfg = SLOTS[state.mode];
      if (slotsDaysLabel) slotsDaysLabel.textContent = `Слоты (${cfg.days}):`;
      slotsContainer.innerHTML = '';
      if (!cfg.list.some(([label]) => label === state.slot)) {
        state.slot = cfg.list[0][0];
      }
      cfg.list.forEach(([label, sub]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot-btn';
        b.setAttribute('aria-pressed', String(label === state.slot));
        b.innerHTML = `${label}<small>${sub}</small>`;
        b.addEventListener('click', () => {
          state.slot = label;
          slotsContainer.querySelectorAll('.slot-btn').forEach((x) => {
            x.setAttribute('aria-pressed', String(x === b));
          });
          updateSummary();
        });
        slotsContainer.appendChild(b);
      });
    };

    const updateSummary = () => {
      if (state.tab === 'live') {
        const base = PRICES[state.mode][state.duration];
        const perSession = state.pkg === 1 ? base : Math.round(base * 0.75);
        const total = perSession * state.pkg;
        if (totalEl) totalEl.textContent = fmt(total);
        if (noteEl) {
          noteEl.textContent = state.pkg === 1
            ? `Разовая консультация · ${state.duration} мин`
            : `Пакет ${state.pkg} встреч со скидкой 25% (${fmt(perSession)} за сессию)`;
        }
        if (installmentEl) {
          installmentEl.textContent = state.pkg > 1
            ? `Для пакета ${fmt(total)} доступна оплата частями / рассрочка (Долями, Яндекс Сплит — при подключении Prodamus).`
            : 'Для разовых сессий и пакетов доступна оплата картой РФ и СБП с автоматическим чеком «Мой налог» (НПД).';
        }
        if (cabinetsBox) cabinetsBox.hidden = state.mode === 'online';
        if (slotWrap) slotWrap.hidden = false;
        if (rulesSummary) {
          if (state.mode === 'offline' || state.mode === 'pair') {
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» · бесплатный перенос/отмена за <strong>48 часов</strong>. При отмене менее чем за 48 ч. или неявке удерживается фактический расход на бронь кабинета (ориентир — от <strong>1 500 ₽</strong>, ст. 32 ЗоЗПП); при ожидании 20 мин без предупреждения слот считается предоставленным. Возврат остатка — банковским переводом на карту оплаты до 10 дней. Кабинет из 5 адресов назначает Елена Анатольевна Охлопкова после записи.`;
          } else {
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» · бесплатный перенос/отмена за <strong>48 часов</strong>. Если для онлайн-встречи арендован кабинет, при отмене менее чем за 48 ч. или неявке удерживается фактический расход на бронь (ориентир — от <strong>1 500 ₽</strong>, ст. 32 ЗоЗПП); при ожидании 20 мин без предупреждения слот считается предоставленным. Возврат остатка — банковским переводом на карту оплаты до 10 дней.`;
          }
        }
        if (submitBtn) submitBtn.textContent = `Перейти к оплате · ${fmt(total)} (демо)`;
      } else {
        if (totalEl) totalEl.textContent = '3 500 ₽';
        if (noteEl) noteEl.textContent = `Окно переписки 2–3 часа · ${state.messenger} · будни 10:00–21:00 МСК (13:00–00:00 Омск)`;
        if (installmentEl) {
          installmentEl.textContent = 'Оплата картой РФ и СБП с автоматическим чеком «Мой налог» (НПД).';
        }
        if (cabinetsBox) cabinetsBox.hidden = true;
        if (slotWrap) slotWrap.hidden = true;
        if (rulesSummary) {
          rulesSummary.innerHTML = '<strong>Перед оплатой:</strong> 100% предоплата · чек «Мой налог» · бесплатная отмена за 24 ч., возврат банковским переводом на карту оплаты · время согласуется в будни 10:00–21:00 МСК (13:00–00:00 Омск). Переписка хранится 12 мес., затем удаляется.';
        }
        if (submitBtn) submitBtn.textContent = 'Перейти к оплате · 3 500 ₽ (демо)';
      }
    };

    const switchTab = (name) => {
      state.tab = name;
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.formatTab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.formatPanel !== name; });
      if (bookingResult) bookingResult.classList.remove('visible');
      updateSummary();
    };

    tabBtns.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.formatTab)));
    modeBtns.forEach((b) => b.addEventListener('click', () => {
      state.mode = b.dataset.mode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderSlots();
      updateSummary();
    }));
    durBtns.forEach((b) => b.addEventListener('click', () => {
      state.duration = Number(b.dataset.duration);
      durBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));
    pkgBtns.forEach((b) => b.addEventListener('click', () => {
      state.pkg = Number(b.dataset.pkg);
      pkgBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));
    msgBtns.forEach((b) => b.addEventListener('click', () => {
      state.messenger = b.dataset.messenger;
      msgBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));

    // Внешние кнопки быстрого перехода к нужному формату/теме
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.jumpTab);
        bookingSection.scrollIntoView({ behavior: 'smooth' });
      });
    });
    document.querySelectorAll('[data-pick-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (topicSelect) topicSelect.value = btn.dataset.pickTopic;
        switchTab('live');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
        if (problemText) setTimeout(() => problemText.focus(), 400);
      });
    });

    // Живой счётчик символов в обязательном поле проблемы
    if (problemText && problemCount) {
      const syncCount = () => {
        const len = problemText.value.trim().length;
        problemCount.textContent = `${len} / 3 000 зн.`;
      };
      problemText.addEventListener('input', syncCount);
      syncCount();
    }

    if (bookingForm) {
      bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!bookingForm.checkValidity()) {
          const firstBad = bookingForm.querySelector(':invalid:not(:disabled)');
          if (firstBad) firstBad.focus();
          return;
        }
        const topic = topicSelect ? topicSelect.value : '';
        const name = (document.getElementById('req-name')?.value || '').trim();
        const label = state.tab === 'live'
          ? `${state.mode === 'offline' ? 'Очная консультация (Омск)' : state.mode === 'online' ? 'Онлайн-консультация' : 'Парная / семейная консультация'} (${state.duration} мин, ${state.pkg === 1 ? 'разовая' : 'пакет ' + state.pkg + ' встреч'}, слот ${state.slot})`
          : `Консультация по переписке 2–3 ч. (${state.messenger}, 3 500 ₽)`;

        if (bookingResult) {
          bookingResult.innerHTML = `
            <strong>Демо-заявка проверена (без реального списания)</strong><br />
            Имя: <b>${escapeHtml(name)}</b><br />
            Формат: <b>${escapeHtml(label)}</b><br />
            Тема: <b>${escapeHtml(topic)}</b><br />
            <span class="small muted">На боевом сайте после нажатия этой кнопки откроется окно оплаты (Prodamus / ЮKassa, СБП, карта РФ, чек «Мой налог»).</span>
          `;
          bookingResult.classList.add('visible');
          bookingResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          window.trackGoal('booking_submit', { format: state.tab, mode: state.mode, pkg: state.pkg });
        }
      });
    }

    renderSlots();
    updateSummary();
  }

  // --- Быстрый выбор программы на странице курсов ---
  const cwProgram = document.getElementById('cw-program');
  const waitlistSection = document.getElementById('waitlist');
  document.querySelectorAll('[data-pick-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cwProgram) cwProgram.value = btn.dataset.pickCourse;
      if (waitlistSection) waitlistSection.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('cw-name');
      if (nameInput) setTimeout(() => nameInput.focus(), 400);
    });
  });

  // --- Форма предзаписи на странице курсов ---
  const courseForm = document.getElementById('course-waitlist-form');
  const courseResult = document.getElementById('course-waitlist-result');
  if (courseForm) {
    courseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!courseForm.checkValidity()) {
        const firstBad = courseForm.querySelector(':invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      const prog = document.getElementById('cw-program')?.value || '';
      const name = (document.getElementById('cw-name')?.value || '').trim();
      if (courseResult) {
        courseResult.innerHTML = `<strong>Предзапись принята (демо-режим)</strong><br />Спасибо, ${escapeHtml(name)}! Вы отметили программу «${escapeHtml(prog)}». На боевом сайте уведомление о старте и ссылка на оплату (с чеком «Мой налог») придут на указанный контакт.`;
        courseResult.classList.add('visible');
        window.trackGoal('waitlist_submit', { program: prog });
      }
    });
  }

  // --- Фильтр острых состояний (16+ / 112) и выбор тарифа на странице практикума ---
  const safetyForm = document.getElementById('course-safety-form');
  const buyBlock = document.getElementById('course-buy-block');
  const crisisCard = document.getElementById('course-crisis-card');
  const tariffSelect = document.getElementById('co-tariff');
  const orderForm = document.getElementById('course-order-form');
  const orderResult = document.getElementById('course-order-result');

  if (safetyForm && buyBlock && crisisCard) {
    safetyForm.addEventListener('change', () => {
      const val = safetyForm.querySelector('input[name="acute"]:checked')?.value;
      if (val === 'yes') {
        buyBlock.hidden = true;
        crisisCard.hidden = false;
      } else if (val === 'no') {
        buyBlock.hidden = false;
        crisisCard.hidden = true;
      }
    });
  }

  document.querySelectorAll('[data-pick-tariff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (tariffSelect) tariffSelect.value = btn.dataset.pickTariff;
      window.trackGoal('course_tariff_select', { tariff: btn.dataset.pickTariff });
      const target = document.getElementById('order');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  if (orderForm && orderResult) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!orderForm.checkValidity()) {
        const firstBad = orderForm.querySelector(':invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      const name = (document.getElementById('co-name')?.value || '').trim();
      const tariff = tariffSelect?.value || '';
      orderResult.innerHTML = `<strong>Заявка проверена (демо-режим)</strong><br />${escapeHtml(name)}, выбран тариф «${escapeHtml(tariff)}». На боевом сайте здесь откроется оплата <code>Prodamus</code> (карта РФ / СБП / Долями / Сплит) с авточеком «Мой налог» и автовыдачей доступа в личный кабинет <strong>Skillspace</strong>.`;
      orderResult.classList.add('visible');
      window.trackGoal('course_order_demo', { tariff });
    });
  }

  // --- Форма заказа PDF-справочника «Спокойное "нет"» (1 490 ₽, Skillspace + промокод 14 дн.) ---
  const pdfSafetyForm = document.getElementById('pdf-safety-form');
  const pdfBuyBlock = document.getElementById('pdf-buy-block');
  const pdfCrisisCard = document.getElementById('pdf-crisis-card');
  const pdfOrderForm = document.getElementById('pdf-order-form');
  const pdfOrderResult = document.getElementById('pdf-order-result');

  if (pdfSafetyForm && pdfBuyBlock && pdfCrisisCard) {
    pdfSafetyForm.addEventListener('change', () => {
      const val = pdfSafetyForm.querySelector('input[name="pdf_acute"]:checked')?.value;
      if (val === 'yes') {
        pdfBuyBlock.hidden = true;
        pdfCrisisCard.hidden = false;
      } else if (val === 'no') {
        pdfBuyBlock.hidden = false;
        pdfCrisisCard.hidden = true;
      }
    });
  }

  if (pdfOrderForm && pdfOrderResult) {
    pdfOrderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pdfOrderForm.checkValidity()) {
        const firstBad = pdfOrderForm.querySelector(':invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      const name = (document.getElementById('pdf-name')?.value || '').trim();
      pdfOrderResult.innerHTML = `<strong>Заявка на PDF проверена (демо-режим)</strong><br />${escapeHtml(name)}, на боевом сайте откроется оплата <code>Prodamus «Старт»</code> на <strong>1 490 ₽</strong> (карта РФ / СБП) с авточеком «Мой налог», выдачей 2 PDF (Mobile 29 стр. + A4 16 стр.) в <strong>Skillspace</strong> и промокодом на доплату 3 000 ₽ до практикума «Личные границы» в течение 14 дней.`;
      pdfOrderResult.classList.add('visible');
      window.trackGoal('pdf_order_demo', { product: 'spokoinoe-net' });
    });
  }

  // --- Чат-помощник с кризисной веткой 112 ---
  const chatFab = document.getElementById('chat-fab');
  const chatPanel = document.getElementById('chat-panel');
  const chatClose = document.getElementById('chat-close');
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');

  const addChat = (html, who = 'bot') => {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${who}`;
    div.innerHTML = html;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const replyFor = (raw) => {
    const q = raw.toLowerCase();
    if (/суицид|не хочу жить|покончить|самоповреж|насилие прямо|остр(ый|ая|ое)|паническ.*сейчас|кризис/i.test(q)) {
      return 'Если вам или близким сейчас угрожает опасность, онлайн-чат не заменяет экстренную помощь. Позвоните <strong>112</strong> (единый номер экстренных служб) или на круглосуточный телефон доверия МЧС / скорую помощь.';
    }
    if (/связ|контакт|написат|почт|телефон|звон|телеграм|tg|max|вк|vk|уточнит/i.test(q)) {
      return 'Позвонить: <a href="tel:+79136338533">+7 913 633-85-33</a>. Написать напрямую или уточнить запрос до оплаты: <a href="https://t.me/sazon64" target="_blank" rel="noopener">Telegram (@sazon64)</a>, <a href="https://max.ru/u/f9LHodD0cOKpuFtyerIHIxgz0vl0cS1lcH1gQPmWWJzSRrhzETxFIwKu9Do" target="_blank" rel="noopener">MAX</a>, <a href="https://vk.ru/psyholog_ohlopkova" target="_blank" rel="noopener">ВКонтакте</a> или <a href="mailto:elenaanatolyevnao@yandex.ru">elenaanatolyevnao@yandex.ru</a>.';
    }
    if (/переписк|мессенджер|текст/i.test(q)) {
      return '<strong>Переписка (3 500 ₽)</strong> — диалог в реальном времени в согласованное окно 2–3 часа (будни, 10:00–21:00 МСК / 13:00–00:00 Омск) в Telegram, VK или MAX. Заранее вы присылаете запрос до 3 000 знаков, в конце получаете 3–5 конкретных шагов.';
    }
    if (/цен|стоим|пакет|рассроч|оплат/i.test(q)) {
      return 'Онлайн: 4 000 ₽ (60 мин) / 5 000 ₽ (90 мин). Очно Омск: 5 000 / 6 000 ₽. Парная: 6 000 / 7 000 ₽. Переписка 2–3 ч.: 3 500 ₽. Пакеты 5 и 10 встреч — <strong>скидка 25%</strong>, возможна оплата частями.';
    }
    if (/отмен|перенос|неявк|возврат|брон/i.test(q)) {
      return '100% предоплата фиксирует слот и выдаётся чек «Мой налог». Бесплатный перенос очной или онлайн-встречи из арендуемого кабинета — за <strong>48 часов</strong> (переписки — за 24 ч.). При поздней отмене или неявке удерживается фактический расход на бронь кабинета (ориентир — от <strong>1 500 ₽</strong>, ст. 32 ЗоЗПП); при ожидании 20 мин без предупреждения слот считается предоставленным. Возврат остатка — банковским переводом на карту оплаты до 10 дней.';
    }
    if (/адрес|кабинет|омск/i.test(q)) {
      return 'В Омске доступны 5 кабинетов (пр. Карла Маркса 18/10 и 24, ул. Орджоникидзе 48, ул. Красногвардейская 45, ул. Герцена 19). Конкретный адрес назначает Елена Анатольевна Охлопкова после записи.';
    }
    if (/подрост|16|17|возраст/i.test(q)) {
      return 'Елена Анатольевна Охлопкова работает с возрастом <strong>16+</strong>. Для клиентов 16–17 лет потребуется письменное согласие родителя или законного представителя.';
    }
    return 'Я помогу сориентироваться по ценам, расписанию, правилам отмены и правилам переписки. Выберите быстрый вопрос выше или напишите свой.';
  };

  if (chatFab && chatPanel) {
    chatFab.addEventListener('click', () => {
      const open = chatPanel.classList.toggle('open');
      chatFab.setAttribute('aria-expanded', String(open));
      if (open && chatInput) chatInput.focus();
    });
  }
  if (chatClose && chatPanel) {
    chatClose.addEventListener('click', () => {
      chatPanel.classList.remove('open');
      if (chatFab) chatFab.setAttribute('aria-expanded', 'false');
    });
  }
  if (chatMessages && chatPanel) {
    chatMessages.addEventListener('click', (e) => {
      if (e.target.closest('a[href^="#"]')) {
        chatPanel.classList.remove('open');
        if (chatFab) chatFab.setAttribute('aria-expanded', 'false');
      }
    });
  }
  document.querySelectorAll('[data-chat-q]').forEach((b) => {
    b.addEventListener('click', () => {
      const text = b.textContent.trim();
      addChat(escapeHtml(text), 'user');
      addChat(replyFor(b.dataset.chatQ || text), 'bot');
    });
  });
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      addChat(escapeHtml(val), 'user');
      addChat(replyFor(val), 'bot');
      chatInput.value = '';
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }
})();
