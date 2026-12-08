// =========================================================
// E-portfolio Tomas Billaud · Onglets, Historique, Clavier, Langue & Copier
// =========================================================

const root = document.documentElement;
const body = document.body;

// --- 1. Langue (URL ?lang=en|fr > localStorage > défaut fr) ---
const urlParams = new URLSearchParams(window.location.search);
const paramLang = (urlParams.get('lang') || '').toLowerCase();
const savedLang = localStorage.getItem('lang');

if (paramLang === 'fr' || paramLang === 'en') {
    root.lang = paramLang;
    localStorage.setItem('lang', paramLang);
} else if (savedLang === 'fr' || savedLang === 'en') {
    root.lang = savedLang;
}

const langToggle = document.querySelector('.lang-toggle');
if (langToggle) {
    langToggle.addEventListener('click', () => {
        root.lang = root.lang === 'fr' ? 'en' : 'fr';
        localStorage.setItem('lang', root.lang);
    });
}

// --- 2. Vrais onglets + option "Tout voir" + support bouton Retour & Clavier ---
const tabs = Array.from(document.querySelectorAll('.tab[data-tab]'));
const panels = document.querySelectorAll('.tab-panel[data-panel]');
const allToggle = document.querySelector('.all-toggle');
const tabsBar = document.querySelector('.tabs');

function showTab(tabId, scrollToTop = true, focusTab = false) {
    if (!document.querySelector(`.tab-panel[data-panel="${tabId}"]`)) {
        tabId = 'accueil';
    }

    body.classList.remove('show-all');
    body.classList.add('tabbed');
    if (allToggle) allToggle.setAttribute('aria-pressed', 'false');

    panels.forEach(p => p.classList.toggle('active', p.dataset.panel === tabId));
    tabs.forEach(t => {
        const isActive = t.dataset.tab === tabId;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        t.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive) {
            if (focusTab) t.focus();
            if (tabsBar && tabsBar.scrollWidth > tabsBar.clientWidth) {
                const relLeft = t.offsetLeft - tabsBar.offsetLeft;
                const left = relLeft - (tabsBar.clientWidth / 2) + (t.offsetWidth / 2);
                tabsBar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
            }
        }
    });

    if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function showAll() {
    body.classList.remove('tabbed');
    body.classList.add('show-all');
    if (allToggle) allToggle.setAttribute('aria-pressed', 'true');
    tabs.forEach((t, idx) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', idx === 0 ? '0' : '-1');
    });
}

function navigateToHash(hash, smooth = false) {
    const clean = (hash || '').replace(/^#/, '');
    if (!clean) {
        showTab('accueil', smooth);
        return;
    }
    const directPanel = document.querySelector(`.tab-panel[data-panel="${clean}"]`);
    if (directPanel) {
        if (body.classList.contains('show-all')) {
            directPanel.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
        } else {
            showTab(clean, smooth);
        }
        return;
    }
    const targetEl = document.getElementById(clean);
    const parentPanel = targetEl ? targetEl.closest('.tab-panel[data-panel]') : null;
    if (parentPanel) {
        if (!body.classList.contains('show-all')) {
            showTab(parentPanel.dataset.panel, false);
        }
        requestAnimationFrame(() => {
            targetEl.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
        });
    } else {
        showTab('accueil', smooth);
    }
}

tabs.forEach((t, index) => {
    t.addEventListener('click', () => {
        const id = t.dataset.tab;
        showTab(id, true);
        if (history.pushState && location.hash !== '#' + id) {
            history.pushState({ tab: id }, '', '#' + id);
        }
    });

    t.addEventListener('keydown', (e) => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        let nextIdx = index;
        if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        const nextId = tabs[nextIdx].dataset.tab;
        showTab(nextId, true, true);
        if (history.pushState && location.hash !== '#' + nextId) {
            history.pushState({ tab: nextId }, '', '#' + nextId);
        }
    });
});

document.querySelectorAll('[data-tab-link]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const tabId = link.dataset.tabLink;
        const scrollTargetId = link.dataset.scrollTarget;
        const hashTarget = scrollTargetId || tabId;

        if (body.classList.contains('show-all')) {
            const el = document.getElementById(hashTarget);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        } else {
            showTab(tabId, !scrollTargetId);
            if (scrollTargetId) {
                requestAnimationFrame(() => {
                    const el = document.getElementById(scrollTargetId);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                });
            }
        }
        if (history.pushState && location.hash !== '#' + hashTarget) {
            history.pushState({ tab: tabId, target: hashTarget }, '', '#' + hashTarget);
        }
    });
});

if (allToggle) {
    allToggle.addEventListener('click', () => {
        if (body.classList.contains('show-all')) {
            const current = (location.hash || '#accueil').slice(1);
            navigateToHash(current, true);
        } else {
            showAll();
        }
    });
}

// --- 3. Bouton discret "Copier l'email" ---
const copyBtn = document.querySelector('[data-copy-email]');
if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
        const email = copyBtn.dataset.copyEmail;
        try {
            await navigator.clipboard.writeText(email);
            copyBtn.classList.add('copied');
            const labelFr = copyBtn.querySelector('[lang="fr"]');
            const labelEn = copyBtn.querySelector('[lang="en"]');
            if (labelFr) labelFr.textContent = 'Copié ✓';
            if (labelEn) labelEn.textContent = 'Copied ✓';
            setTimeout(() => {
                copyBtn.classList.remove('copied');
                if (labelFr) labelFr.textContent = 'Copier';
                if (labelEn) labelEn.textContent = 'Copy';
            }, 2000);
        } catch (_) {
            window.location.href = 'mailto:' + email;
        }
    });
}

window.addEventListener('popstate', () => {
    navigateToHash(location.hash, false);
});

window.addEventListener('hashchange', () => {
    navigateToHash(location.hash, true);
});

// Initialisation
navigateToHash(location.hash, false);
