(function () {
  'use strict';

  // --- Единый блок контактов (заполнить после передачи от Елены Анатольевны Охлопковой — появятся везде автоматически) ---
  const SITE_CONTACTS = {
    phone: '',     // например: '+7 913 ...'
    email: '',     // например: 'name@yandex.ru'
    telegram: '',  // например: 'https://t.me/username'
    max: '',       // например: 'https://max.ru/...'
  };

  document.querySelectorAll('[data-contacts-slot]').forEach((slot) => {
    const items = [];
    if (SITE_CONTACTS.phone) {
      const cleanTel = SITE_CONTACTS.phone.replace(/[^\d+]/g, '');
      items.push(`<a href="tel:${escapeHtml(cleanTel)}">${escapeHtml(SITE_CONTACTS.phone)}</a>`);
    }
    if (SITE_CONTACTS.email) {
      items.push(`<a href="mailto:${escapeHtml(SITE_CONTACTS.email)}">${escapeHtml(SITE_CONTACTS.email)}</a>`);
    }
    if (SITE_CONTACTS.telegram) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.telegram)}" target="_blank" rel="noopener">Telegram</a>`);
    }
    if (SITE_CONTACTS.max) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.max)}" target="_blank" rel="noopener">MAX</a>`);
    }
    slot.innerHTML = items.length
      ? items.join(' · ')
      : '<em>Прямые контакты (телефон / мессенджеры / email) будут добавлены перед запуском.</em>';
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

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.openDialog);
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  // --- Просмотр дипломов в крупном окне ---
  const docDialog = document.getElementById('doc-dialog');
  const docDialogTitle = document.getElementById('doc-dialog-title');
  const docDialogImg = document.getElementById('doc-dialog-img');
  const docDialogNote = document.getElementById('doc-dialog-note');
  if (docDialog && docDialogImg) {
    document.querySelectorAll('[data-doc-src]').forEach((card) => {
      card.addEventListener('click', () => {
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
      tab: 'live', // live | chat | async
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
    const liveProblemWrap = document.getElementById('live-problem-wrap');
    const asyncFieldsWrap = document.getElementById('async-questionnaire-fields');
    const asyncCrisisAlert = document.getElementById('async-crisis-alert');
    const asyncCrisisInputs = document.querySelectorAll('input[name="async_crisis"]');

    const syncModeFields = () => {
      const isAsync = state.tab === 'async';
      if (liveProblemWrap) {
        liveProblemWrap.hidden = isAsync;
        liveProblemWrap.querySelectorAll('input, select, textarea').forEach((el) => {
          el.disabled = isAsync;
        });
      }
      if (asyncFieldsWrap) {
        asyncFieldsWrap.hidden = !isAsync;
        asyncFieldsWrap.querySelectorAll('input, select, textarea').forEach((el) => {
          el.disabled = !isAsync;
        });
      }
    };

    const syncCrisisWarning = () => {
      if (!asyncCrisisAlert) return false;
      const chosen = document.querySelector('input[name="async_crisis"]:checked');
      const isAcute = state.tab === 'async' && chosen && chosen.value === 'yes';
      asyncCrisisAlert.hidden = !isAcute;
      return Boolean(isAcute);
    };
    asyncCrisisInputs.forEach((inp) => inp.addEventListener('change', syncCrisisWarning));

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
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» (НПД) · при неявке на очную встречу удерживается бронь кабинета <strong>1 500 ₽</strong> (фактический расход, ст. 32 ЗоЗПП). Кабинет из 5 адресов назначает Елена Анатольевна Охлопкова после записи.`;
          } else {
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» (НПД) · перенос за 24 ч бесплатно. Для пакетов 5/10 встреч при досрочном отказе возвращается остаток по пакетной цене.`;
          }
        }
        if (submitBtn) submitBtn.textContent = `Перейти к оплате · ${fmt(total)} (демо)`;
      } else if (state.tab === 'chat') {
        if (totalEl) totalEl.textContent = '3 500 ₽';
        if (noteEl) noteEl.textContent = `Окно переписки 2–3 часа · ${state.messenger} · будни 10:00–21:00 МСК`;
        if (cabinetsBox) cabinetsBox.hidden = true;
        if (slotWrap) slotWrap.hidden = true;
        if (rulesSummary) {
          rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата · чек «Мой налог» (НПД) · время согласуется индивидуально в будни 10:00–21:00 МСК. Переписка хранится 12 мес., затем удаляется.`;
        }
        if (submitBtn) submitBtn.textContent = 'Перейти к оплате · 3 500 ₽ (демо)';
      } else {
        if (totalEl) totalEl.textContent = '2 500 ₽';
        if (noteEl) noteEl.textContent = 'Заочный письменный разбор в PDF · без созвона и привязки к часу';
        if (installmentEl) {
          installmentEl.textContent = 'Оплата картой РФ и СБП с автоматическим чеком «Мой налог» (НПД). Готовый разбор и 3–5 шагов приходят в PDF.';
        }
        if (cabinetsBox) cabinetsBox.hidden = true;
        if (slotWrap) slotWrap.hidden = true;
        if (rulesSummary) {
          rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> заполните подробный опросник выше (7 коротких блоков). Ответ и персональная методика в PDF приходят без созвона. Чек «Мой налог» (НПД) выдаётся автоматически.`;
        }
        if (submitBtn) submitBtn.textContent = 'Перейти к оплате · 2 500 ₽ (демо)';
      }
      syncModeFields();
      syncCrisisWarning();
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
        if (syncCrisisWarning()) {
          asyncCrisisAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        if (!bookingForm.checkValidity()) {
          const firstBad = bookingForm.querySelector(':invalid:not(:disabled)');
          if (firstBad) firstBad.focus();
          return;
        }
        const topic = topicSelect ? topicSelect.value : '';
        const name = (document.getElementById('req-name')?.value || '').trim();
        const label = state.tab === 'live'
          ? `${state.mode === 'offline' ? 'Очная консультация (Омск)' : state.mode === 'online' ? 'Онлайн-консультация' : 'Парная / семейная консультация'} (${state.duration} мин, ${state.pkg === 1 ? 'разовая' : 'пакет ' + state.pkg + ' встреч'}, слот ${state.slot})`
          : state.tab === 'chat'
            ? `Консультация по переписке 2–3 ч. (${state.messenger}, 3 500 ₽)`
            : 'Заочный разбор ситуации (подробный опросник → PDF, 2 500 ₽)';

        if (bookingResult) {
          bookingResult.innerHTML = `
            <strong>Демо-заявка проверена (без реального списания)</strong><br />
            Имя: <b>${escapeHtml(name)}</b><br />
            Формат: <b>${escapeHtml(label)}</b><br />
            Тема: <b>${escapeHtml(topic)}</b><br />
            <span class="small muted">На боевом сайте после нажатия этой кнопки откроется всплывающее окно оплаты (Prodamus / ЮKassa, СБП, карта РФ, чек «Мой налог») — без ухода с сайта.</span>
          `;
          bookingResult.classList.add('visible');
          bookingResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    renderSlots();
    updateSummary();
  }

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
        courseResult.innerHTML = `<strong>Предзапись принята (демо-режим)</strong><br />Спасибо, ${escapeHtml(name)}! Вы отметили программу «${escapeHtml(prog)}». На боевом сайте ссылка на оплату (с рассрочкой и чеком «Мой налог») придёт автоматически.`;
        courseResult.classList.add('visible');
      }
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
    if (/разниц|переписк|заочн/i.test(q)) {
      return '<strong>Переписка (3 500 ₽)</strong> — диалог в реальном времени в согласованное окно 2–3 часа. <strong>Заочный разбор (2 500 ₽)</strong> — вы заполняете подробный опросник из 7 блоков в любое время без слота и получаете готовый письменный разбор в PDF.';
    }
    if (/цен|стоим|пакет|рассроч|оплат/i.test(q)) {
      return 'Онлайн: 4 000 ₽ (60 мин) / 5 000 ₽ (90 мин). Очно Омск: 5 000 / 6 000 ₽. Парная: 6 000 / 7 000 ₽. Переписка 2–3 ч.: 3 500 ₽. Заочный разбор (PDF): 2 500 ₽. Пакеты 5 и 10 встреч — <strong>скидка 25%</strong>, возможна оплата частями.';
    }
    if (/отмен|перенос|неявк|возврат|брон/i.test(q)) {
      return '100% предоплата фиксирует слот и выдаётся чек «Мой налог». При неявке на очную встречу удерживается фактический расход — бронь кабинета <strong>1 500 ₽</strong> (ст. 32 ЗоЗПП). По пакетам при отказе возвращается остаток по пакетной цене.';
    }
    if (/адрес|кабинет|омск/i.test(q)) {
      return 'В Омске доступны 5 кабинетов (пр. Карла Маркса 18/10 и 24, ул. Орджоникидзе 48, ул. Красногвардейская 45, ул. Герцена 19). Конкретный адрес назначает Елена Анатольевна Охлопкова после записи.';
    }
    if (/подрост|16|17|возраст/i.test(q)) {
      return 'Елена Анатольевна Охлопкова работает с возрастом <strong>16+</strong>. Для клиентов 16–17 лет потребуется письменное согласие родителя или законного представителя.';
    }
    return 'Я помогу сориентироваться по ценам, расписанию, правилам отмены и отличию переписки от заочного разбора. Выберите быстрый вопрос выше или напишите свой.';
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
