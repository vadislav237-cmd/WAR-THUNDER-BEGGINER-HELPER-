/* ==========================================================================
   WT Старт — интерактив без зависимостей
   ========================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Язык (RU / EN) ---------- */
  const i18n = window.WT_I18N;
  const t = (key, vars) => (i18n ? i18n.t(key, vars) : key);
  const lang = () => (i18n ? i18n.getLang() : 'ru');
  const onLangChange = (handler) => {
    if (i18n) document.addEventListener('wt:langchange', handler);
  };

  const plural = (n, forms) => {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  };

  /* ---------- Тост ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
  };

  /* ---------- Шапка и мобильное меню ---------- */
  const header = $('.site-header');
  const nav = $('#primary-nav');
  const navToggle = $('.nav-toggle');

  const setMenu = (open) => {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', t(open ? 'common.menu.close' : 'common.menu.open'));
  };

  onLangChange(() => {
    if (!nav || !navToggle) return;
    navToggle.setAttribute('aria-label', t(nav.classList.contains('is-open') ? 'common.menu.close' : 'common.menu.open'));
  });

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (event.target.closest('#primary-nav') || event.target.closest('.nav-toggle')) return;
      setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  const syncHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* ---------- Подсветка активного пункта меню ---------- */
  const navLinks = $$('.nav__link');
  const navSections = $$('main section[id]');

  const clearActiveNav = () => {
    navLinks.forEach((link) => {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    });
  };

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-36% 0px -54% 0px', threshold: 0 });

    navSections.forEach((section) => navObserver.observe(section));

    window.addEventListener('scroll', () => {
      const doc = document.documentElement;
      const atTop = window.scrollY < 140;
      const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 80;
      if (atTop || atBottom) clearActiveNav();
    }, { passive: true });
  }

  /* ---------- Появление блоков при скролле ---------- */
  const revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Вкладки «Направления» ---------- */
  const dirTabs = $$('.dir-tab');
  const dirPanels = $$('.dir-panel');

  const activateDir = (tab, focus = false) => {
    const dir = tab.dataset.dir;
    dirTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      item.tabIndex = active ? 0 : -1;
    });
    dirPanels.forEach((panel) => {
      const active = panel.dataset.dir === dir;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    if (focus) tab.focus();
  };

  dirTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateDir(tab));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % dirTabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + dirTabs.length) % dirTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = dirTabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      activateDir(dirTabs[nextIndex], true);
    });
  });

  /* ---------- Шпаргалка: типы снарядов ---------- */
  const ammoButtons = $$('.ammo-chip');
  const ammoPanels = $$('[data-ammo-panel]');

  ammoButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const ammo = button.dataset.ammo;
      ammoButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      ammoPanels.forEach((panel) => {
        const active = panel.dataset.ammoPanel === ammo;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
  });

  /* ---------- Чек-лист с сохранением прогресса ---------- */
  const STORAGE_KEY = 'wt-start-checklist-v1';
  const stepInputs = $$('.task__input');
  const tasks = $$('.task');
  const totalSteps = stepInputs.length;
  const completedSteps = new Set();

  const progressCard = $('[data-progress-card]');
  const progressRing = $('[data-progress-ring]');
  const progressPercent = $('[data-progress-percent]');
  const progressCount = $('[data-progress-count]');
  const progressShort = $('[data-progress-short]');
  const progressPill = $('[data-progress-pill]');
  const progressMessage = $('[data-progress-message]');
  const progressDone = $('[data-progress-done]');
  const progressTotal = $('[data-progress-total]');
  const progressFill = $('[data-progress-fill]');
  const progressBar = $('[data-progressbar]');
  const checklistHint = $('[data-checklist-hint]');
  const resetChecklistBtn = $('#reset-checklist');
  const downloadChecklistBtn = $('#download-checklist');
  const resetDialog = $('#reset-dialog');
  const progressStepBars = $$('.progress-card__steps span');

  const readStoredSteps = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= totalSteps);
    } catch (error) {
      return [];
    }
  };

  const storeSteps = () => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(completedSteps).sort((a, b) => a - b))
      );
    } catch (error) {
      /* Приватный режим или запрет localStorage — просто работаем без сохранения */
    }
  };

  let wasComplete = false;

  const updateChecklistUI = () => {
    const done = completedSteps.size;
    const percent = totalSteps ? Math.round((done / totalSteps) * 100) : 0;
    const complete = totalSteps > 0 && done === totalSteps;

    tasks.forEach((task) => {
      const input = $('.task__input', task);
      task.classList.toggle('is-done', Boolean(input && input.checked));
    });

    if (progressCount) progressCount.textContent = `${done} / ${totalSteps}`;
    if (progressShort) progressShort.textContent = `${done} / ${totalSteps}`;
    if (progressPercent) progressPercent.textContent = `${percent}%`;
    if (progressDone) progressDone.textContent = String(done);
    if (progressTotal) progressTotal.textContent = String(totalSteps);
    if (progressRing) {
      progressRing.style.setProperty('--p', String(percent));
      progressRing.setAttribute('aria-label', t('progress.ringAria', { percent }));
    }
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressBar) {
      progressBar.setAttribute('aria-valuenow', String(done));
      progressBar.setAttribute('aria-valuemax', String(totalSteps));
    }
    progressStepBars.forEach((bar, index) => bar.classList.toggle('is-done', index < done));
    if (progressCard) progressCard.classList.toggle('is-complete', complete);
    if (progressPill) {
      progressPill.classList.toggle('is-complete', complete);
      progressPill.setAttribute('aria-label', t('progress.pillAria', { done, total: totalSteps }));
    }
    if (resetChecklistBtn) resetChecklistBtn.disabled = done === 0;

    if (progressMessage) {
      if (complete) progressMessage.textContent = t('progress.msg.complete');
      else if (done === 0) progressMessage.textContent = t('progress.msg.empty');
      else progressMessage.textContent = t('progress.msg.partial', { done, total: totalSteps });
    }
    if (checklistHint) {
      if (complete) checklistHint.textContent = t('checklist.hint.complete');
      else if (done === 0) checklistHint.textContent = t('checklist.hint.empty');
      else {
        const left = totalSteps - done;
        if (left === 1) {
          checklistHint.textContent = t('checklist.hint.one');
        } else {
          const word = lang() === 'en' ? 'steps' : plural(left, ['шаг', 'шага', 'шагов']);
          checklistHint.textContent = t('checklist.hint.left', { left, word });
        }
      }
    }
  };

  if (totalSteps) {
    readStoredSteps().forEach((step) => completedSteps.add(step));
    stepInputs.forEach((input) => {
      input.checked = completedSteps.has(Number(input.dataset.step));
    });
    updateChecklistUI();
    wasComplete = completedSteps.size === totalSteps;
    onLangChange(updateChecklistUI);

    stepInputs.forEach((input) => {
      input.addEventListener('change', () => {
        const step = Number(input.dataset.step);
        if (input.checked) completedSteps.add(step);
        else completedSteps.delete(step);
        storeSteps();
        updateChecklistUI();

        const nowComplete = completedSteps.size === totalSteps;
        if (nowComplete && !wasComplete) {
          showToast(t('toast.checklistComplete'));
        }
        wasComplete = nowComplete;
      });
    });

    const resetProgress = () => {
      completedSteps.clear();
      stepInputs.forEach((input) => { input.checked = false; });
      storeSteps();
      wasComplete = false;
      updateChecklistUI();
      showToast(t('toast.checklistReset'));
    };

    if (resetChecklistBtn) {
      resetChecklistBtn.addEventListener('click', () => {
        if (completedSteps.size === 0) return;
        if (resetDialog && typeof resetDialog.showModal === 'function') {
          resetDialog.returnValue = 'cancel';
          resetDialog.showModal();
        } else if (window.confirm(t('confirm.resetText'))) {
          resetProgress();
        }
      });
    }

    if (resetDialog) {
      resetDialog.addEventListener('close', () => {
        if (resetDialog.returnValue === 'confirm') resetProgress();
      });
      resetDialog.addEventListener('click', (event) => {
        if (event.target === resetDialog) resetDialog.close('cancel');
      });
      $$('[data-dialog-action]', resetDialog).forEach((button) => {
        button.addEventListener('click', () => resetDialog.close(button.dataset.dialogAction));
      });
    }

    if (downloadChecklistBtn) {
      downloadChecklistBtn.addEventListener('click', () => {
        const lines = [
          t('download.title'),
          t('download.progress', { done: completedSteps.size, total: totalSteps }),
          ''
        ];

        tasks.forEach((task, index) => {
          const input = $('.task__input', task);
          const title = $('.task__text strong', task);
          const note = $('.task__text small', task);
          lines.push(`${input && input.checked ? '[x]' : '[ ]'} ${index + 1}. ${title ? title.textContent.trim() : ''}`);
          if (note) lines.push(`      ${note.textContent.trim()}`);
        });

        lines.push('', t('download.tip'));

        try {
          const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'wt-start-checklist.txt';
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 1500);
          showToast(t('toast.saved'));
        } catch (error) {
          showToast(t('toast.saveFailed'));
        }
      });
    }
  }

  /* ---------- Словарь с живым поиском ---------- */
  const searchInput = $('#glossary-search');
  const clearSearchBtn = $('#glossary-clear');
  const resetSearchBtn = $('#glossary-reset');
  const glossaryCount = $('[data-glossary-count]');
  const glossaryGrid = $('#glossary-grid');
  const emptyState = $('#glossary-empty');
  const termCards = $$('#glossary-grid .term');

  const normalize = (value) => value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();

  const termIndex = termCards.map((el) => ({ el, text: '' }));

  const refreshTermIndex = () => {
    termIndex.forEach((entry) => {
      entry.text = normalize(entry.el.textContent || '');
    });
  };
  refreshTermIndex();

  const glossaryWord = (n) => {
    if (lang() === 'en') return n === 1 ? 'term' : 'terms';
    return plural(n, ['термин', 'термина', 'терминов']);
  };

  const filterGlossary = () => {
    if (!searchInput) return;
    const query = normalize(searchInput.value);
    const tokens = query.split(' ').filter(Boolean);
    let visible = 0;

    termIndex.forEach(({ el, text }) => {
      const matches = tokens.every((token) => text.includes(token));
      el.hidden = !matches;
      if (matches) visible += 1;
    });

    if (glossaryCount) {
      glossaryCount.textContent = query
        ? t('glossary.countFound', { n: visible, word: glossaryWord(visible) })
        : t('glossary.countTotal', { n: termCards.length, word: glossaryWord(termCards.length) });
    }
    if (glossaryGrid) glossaryGrid.hidden = visible === 0;
    if (emptyState) emptyState.hidden = visible !== 0;
    if (clearSearchBtn) clearSearchBtn.hidden = searchInput.value.length === 0;
  };

  if (searchInput) {
    onLangChange(() => {
      refreshTermIndex();
      filterGlossary();
    });
    searchInput.addEventListener('input', filterGlossary);
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterGlossary();
        searchInput.focus();
      });
    }
    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterGlossary();
        searchInput.focus();
      });
    }
    filterGlossary();
  }

  /* ---------- Совет дня: карусель ---------- */
  const tipRoot = $('[data-tip]');
  if (tipRoot) {
    const tipSlides = $$('[data-tip-slide]', tipRoot);
    const tipDots = $$('[data-tip-dot]', tipRoot);
    const tipPrev = $('[data-tip-prev]', tipRoot);
    const tipNext = $('[data-tip-next]', tipRoot);
    const tipPause = $('[data-tip-pause]', tipRoot);
    const tipCount = $('[data-tip-count]', tipRoot);
    const tipStatus = $('[data-tip-status]', tipRoot);
    const TIP_INTERVAL = 7000;
    const tipTotal = tipSlides.length;
    const tipAuto = !reduceMotion && tipTotal > 1;
    let tipIndex = 0;
    let tipTimer = null;
    let tipHovered = false;
    let tipReading = false;
    let tipPaused = false;

    const syncTipLabels = () => {
      tipSlides.forEach((slide, i) => {
        slide.setAttribute('aria-label', t('tip.slideAria', { n: i + 1, total: tipTotal }));
      });
      tipDots.forEach((dot, i) => {
        dot.setAttribute('aria-label', t('tip.dotAria', { n: i + 1, total: tipTotal }));
      });
      if (tipPause) {
        tipPause.setAttribute('aria-label', t(tipPaused ? 'tip.resumeAria' : 'tip.pauseAria'));
      }
    };

    const stopTipTimer = () => {
      if (tipTimer !== null) {
        window.clearTimeout(tipTimer);
        tipTimer = null;
      }
    };

    const showTip = (index, announce = false) => {
      tipIndex = ((index % tipTotal) + tipTotal) % tipTotal;
      tipSlides.forEach((slide, i) => {
        const active = i === tipIndex;
        slide.classList.toggle('is-active', active);
        if (active) slide.removeAttribute('aria-hidden');
        else slide.setAttribute('aria-hidden', 'true');
        slide.toggleAttribute('inert', !active);
        $$('a, button', slide).forEach((control) => {
          if (active) control.removeAttribute('tabindex');
          else control.setAttribute('tabindex', '-1');
        });
      });
      tipDots.forEach((dot, i) => {
        const active = i === tipIndex;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (tipCount) tipCount.textContent = `${tipIndex + 1} / ${tipTotal}`;
      if (announce && tipStatus) {
        const text = $('p', tipSlides[tipIndex]);
        tipStatus.textContent = t('tip.status', {
          n: tipIndex + 1,
          total: tipTotal,
          text: text ? text.textContent.trim() : ''
        });
      }
    };

    const scheduleTip = () => {
      stopTipTimer();
      if (!tipAuto || tipPaused || tipHovered || tipReading || document.hidden) return;
      tipTimer = window.setTimeout(() => {
        tipTimer = null;
        showTip(tipIndex + 1);
        scheduleTip();
      }, TIP_INTERVAL);
    };

    const goToTip = (index) => {
      showTip(index, true);
      scheduleTip();
    };

    if (tipPrev) tipPrev.addEventListener('click', () => goToTip(tipIndex - 1));
    if (tipNext) tipNext.addEventListener('click', () => goToTip(tipIndex + 1));
    tipDots.forEach((dot, i) => {
      dot.addEventListener('click', () => goToTip(i));
    });

    if (tipPause) {
      if (!tipAuto) {
        tipPause.hidden = true;
      } else {
        tipPause.addEventListener('click', () => {
          tipPaused = !tipPaused;
          tipPause.setAttribute('aria-pressed', tipPaused ? 'true' : 'false');
          tipPause.setAttribute('aria-label', t(tipPaused ? 'tip.resumeAria' : 'tip.pauseAria'));
          scheduleTip();
        });
      }
    }

    tipRoot.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      tipHovered = true;
      stopTipTimer();
    });
    tipRoot.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      tipHovered = false;
      scheduleTip();
    });

    tipRoot.addEventListener('focusin', (event) => {
      if (event.target.closest('[data-tip-slide]')) {
        tipReading = true;
        stopTipTimer();
      }
    });
    tipRoot.addEventListener('focusout', (event) => {
      if (!event.target.closest('[data-tip-slide]')) return;
      const next = event.relatedTarget;
      if (next && tipRoot.contains(next) && next.closest('[data-tip-slide]')) return;
      tipReading = false;
      scheduleTip();
    });

    tipRoot.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (!event.target.closest('.tip__controls, .tip__nav')) return;
      event.preventDefault();
      goToTip(tipIndex + (event.key === 'ArrowRight' ? 1 : -1));
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopTipTimer();
      else scheduleTip();
    });

    onLangChange(() => {
      syncTipLabels();
      if (tipStatus) tipStatus.textContent = '';
    });

    tipRoot.classList.add('is-ready');
    syncTipLabels();
    showTip(0);
    scheduleTip();
  }

  /* ---------- Пять шагов: подробности по клику ---------- */
  const stepDetailsList = $$('[data-step-details]');
  if (stepDetailsList.length) {
    stepDetailsList.forEach((details) => {
      const card = details.closest('.step-card');
      const summary = $('summary', details);
      const closeBtn = $('[data-step-close]', details);

      details.addEventListener('toggle', () => {
        if (card) card.classList.toggle('is-open', details.open);
        if (details.open) {
          stepDetailsList.forEach((other) => {
            if (other !== details && other.open) other.open = false;
          });
        }
      });

      if (closeBtn && summary) {
        closeBtn.addEventListener('click', () => {
          details.open = false;
          summary.focus();
        });
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      if (event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (nav && nav.classList.contains('is-open')) return;
      const openDetails = stepDetailsList.find((details) => details.open);
      if (!openDetails) return;
      event.preventDefault();
      const summary = $('summary', openDetails);
      openDetails.open = false;
      if (summary) summary.focus();
    }, true);
  }
})();