(async function () {
    const { plans, courses, resources } = window.CTECH_DATA;
    const config = window.CTECH_CONFIG;
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // Builds elements with textContent only, so user input is never parsed as HTML.
    function el(tag, attrs = {}, ...children) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
            else if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value);
        }
        node.append(...children.filter(c => c != null));
        return node;
    }

    let toastTimer;
    function toast(text, type = 'success') {
        const box = $('#toast');
        box.textContent = text;
        box.className = `toast show ${type}`;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => box.classList.remove('show'), 5000);
    }

    let backend;
    let user = null;
    try {
        backend = await window.createBackend(config);
        user = await backend.getUser();
    } catch (error) {
        console.error(error);
        toast('The server is unreachable, so the site is running in preview mode.', 'error');
        backend = await window.createBackend({});
    }
    $('#demoBanner').hidden = !backend.demo;
    if (backend.demo) $('#authNote').textContent = 'Preview mode: accounts are saved only on this device and passwords are not checked or stored.';

    // Line icons for course covers (24x24 paths).
    const icons = {
        'digital-marketing': 'M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1zM18 9a4 4 0 0 1 0 6',
        'full-stack': 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
        'data-science': 'M4 20V10M10 20V4M16 20v-7M22 20H2',
        'python': 'M4 17l6-5-6-5M12 19h8',
        'php': 'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
        'creative-writing': 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3'
    };
    function icon(id) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', icons[id] || 'M4 5h16v14H4z');
        svg.append(path);
        return svg;
    }

    function courseCard(course) {
        const select = el('select', { 'aria-label': `Plan for ${course.title}` },
            ...plans.map(p => el('option', { value: p.id, selected: p.id === 'premium' }, `${p.name}: $${p.price}`)));
        return el('article', { class: 'card lift' },
            el('div', { class: `cover ${course.level}`, 'aria-hidden': 'true' }, icon(course.id)),
            el('div', { class: 'card-body' },
                el('p', { class: 'tag' }, `${course.level} · ${course.weeks} weeks`),
                el('h3', {}, course.title),
                el('p', { class: 'muted' }, course.text),
                el('a', { href: `#/course/${course.id}` }, 'View syllabus →'),
                el('div', { class: 'row' }, select,
                    el('button', { class: 'btn', onclick: () => enroll(course, select.value) }, 'Enroll'))));
    }

    const lms = window.createLms({ $, el, toast, backend, config, getUser: () => user, actions: { pay: (row, course) => pay(row, course), cancel: id => cancel(id) } });

    // ---------- Syllabus ----------
    function renderSyllabus(id) {
        const course = courses.find(c => c.id === id);
        if (!course) return location.replace('#/courses');
        const info = window.CTECH_SYLLABUS[id];
        const select = el('select', { 'aria-label': 'Plan' },
            ...plans.map(p => el('option', { value: p.id, selected: p.id === 'premium' }, `${p.name}: $${p.price}`)));
        const list = items => el('ul', {}, ...items.map(item => el('li', {}, item)));
        let week = 1;
        $('#syllabus').replaceChildren(
            el('a', { href: '#/courses' }, '← All courses'),
            el('h1', {}, course.title),
            el('p', { class: 'tag' }, `${course.level} · ${course.weeks} weeks`),
            el('p', {}, course.text),
            el('div', { class: 'card card-body' },
                el('h2', {}, 'Who it is for'), el('p', {}, info.audience),
                el('h2', {}, 'What you need'), el('p', {}, info.needs),
                el('h2', {}, 'What you will learn'), list(info.outcomes)),
            el('h2', {}, 'Week by week'),
            ...info.modules.map(([title, weeks, topics], i) => {
                const range = weeks === 1 ? `Week ${week}` : `Weeks ${week}–${week + weeks - 1}`;
                week += weeks;
                return el('details', { class: 'faq', open: i === 0 }, el('summary', {}, `${range}: ${title}`), list(topics));
            }),
            el('div', { class: 'task' }, el('strong', {}, 'Final project'), el('p', {}, info.project)),
            el('p', { class: 'muted' }, `${window.CTECH_LESSONS[id].lessons.length} starter lessons and a quiz are online now.`),
            el('div', { class: 'row' }, select, el('button', { class: 'btn', onclick: () => enroll(course, select.value) }, 'Enroll')));
        document.title = `${course.title} | C-Tech Solutions`;
    }

    // ---------- Courses ----------
    let level = 'all';
    function renderCourses() {
        const query = $('#courseSearch').value.trim().toLowerCase();
        const shown = courses.filter(c => (level === 'all' || c.level === level) && `${c.title} ${c.text}`.toLowerCase().includes(query));
        $('#courseGrid').replaceChildren(...shown.map(courseCard));
        $('#noCourses').hidden = shown.length > 0;
    }

    async function enroll(course, planId) {
        if (!user) {
            toast('Please log in to enroll.', 'error');
            location.hash = '#/login';
            return;
        }
        try {
            await backend.enroll(course.id, planId);
            toast(`Enrolled in ${course.title}.`);
            location.hash = '#/dashboard';
        } catch (error) {
            toast(error.message, 'error');
        }
    }

    // ---------- Resources ----------
    let area = 'all';
    function renderResources() {
        const query = $('#resourceSearch').value.trim().toLowerCase();
        const shown = resources.filter(r => (area === 'all' || r.area === area) && `${r.title} ${r.text} ${r.topics.join(' ')}`.toLowerCase().includes(query));
        $('#resourceGrid').replaceChildren(...shown.map(r => el('article', { class: `card card-body lift guide ${r.area}` },
            el('p', { class: 'tag' }, r.area === 'islamic' ? 'Islamic studies' : 'General studies'),
            el('h3', {}, r.title),
            el('p', {}, r.text),
            el('details', {}, el('summary', {}, 'Topics'), el('ul', {}, ...r.topics.map(t => el('li', {}, t)))))));
        $('#noResources').hidden = shown.length > 0;
    }

    function chips(container, onPick) {
        container.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button) return;
            $$('button', container).forEach(b => b.setAttribute('aria-pressed', String(b === button)));
            onPick(button.dataset.value);
        });
    }
    chips($('#levelChips'), value => { level = value; renderCourses(); });
    chips($('#areaChips'), value => { area = value; renderResources(); });
    $('#courseSearch').addEventListener('input', renderCourses);
    $('#resourceSearch').addEventListener('input', renderResources);

    // ---------- Pricing ----------
    $('#planGrid').replaceChildren(...plans.map(p => el('article', { class: `card card-body plan${p.featured ? ' featured' : ''}` },
        el('h3', {}, p.name),
        el('p', { class: 'price' }, `$${p.price}`, el('small', {}, ' per course')),
        el('ul', {}, ...p.features.map(f => el('li', {}, f))),
        el('a', { class: 'btn', href: '#/courses' }, 'Choose a course'))));

    // Comparison rows come from the plan data: each plan includes everything in the one before it.
    const included = [];
    plans.forEach((plan, level) => plan.features.forEach(feature => {
        if (!feature.startsWith('Everything')) included.push([feature, level]);
    }));
    $('#planTable').replaceChildren(...included
        .filter(([feature]) => !/access$/.test(feature))
        .map(([feature, level]) => el('tr', {}, el('th', { scope: 'row' }, feature),
            ...plans.map((p, i) => el('td', { 'aria-label': i >= level ? 'Included' : 'Not included' }, i >= level ? '✓' : '—')))),
        el('tr', {}, el('th', { scope: 'row' }, 'Access'), el('td', {}, '6 months'), el('td', {}, 'Lifetime'), el('td', {}, 'Lifetime')));

    // ---------- Dashboard and learning ----------
    async function cancel(id) {
        try { await backend.cancel(id); } catch (error) { toast(error.message, 'error'); }
        lms.dashboard();
    }

    // ---------- Test payments (Razorpay) ----------
    async function pay(row, course) {
        try {
            if (!window.Razorpay) {
                await new Promise((resolve, reject) => {
                    document.head.appendChild(el('script', {
                        src: 'https://checkout.razorpay.com/v1/checkout.js',
                        onload: resolve,
                        onerror: () => reject(new Error('Could not load the payment window.'))
                    }));
                });
            }
            const order = await backend.checkout({ action: 'create', enrollmentId: row.id });
            new window.Razorpay({
                key: order.keyId,
                order_id: order.orderId,
                amount: order.amount,
                currency: order.currency,
                name: 'C-Tech Solutions',
                description: course?.title,
                prefill: { email: user.email, name: user.name },
                handler: async response => {
                    try {
                        await backend.checkout({ action: 'verify', enrollmentId: row.id, paymentId: response.razorpay_payment_id, signature: response.razorpay_signature });
                        toast('Test payment confirmed.');
                    } catch (error) {
                        toast(error.message, 'error');
                    }
                    lms.dashboard();
                }
            }).open();
        } catch (error) {
            toast(error.message, 'error');
        }
    }

    // ---------- Forms ----------
    function authMessage(text, type = 'error') {
        const box = $('#authMsg');
        box.textContent = text;
        box.className = `notice ${type}`;
        box.hidden = !text;
    }
    // Plain-language versions of common Supabase errors.
    function friendly(error) {
        const text = error.message || '';
        if (/rate limit/i.test(text)) return 'Too many emails have been sent. Please wait about an hour, then try again.';
        if (/not confirmed/i.test(text)) return 'Please confirm your email first. Open the link we emailed you (check spam too), then log in.';
        if (/invalid login/i.test(text)) return 'Wrong email or password.';
        if (/already registered/i.test(text)) return 'This email already has an account. Please log in.';
        return text || 'Something went wrong. Please try again.';
    }
    const authError = error => authMessage(friendly(error));
    function showAuth(mode) {
        $('#loginForm').hidden = mode !== 'login';
        $('#signupForm').hidden = mode !== 'signup';
        $('#authTitle').textContent = mode === 'login' ? 'Welcome back' : 'Create your account';
        $$('#authTabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === mode)));
        authMessage('');
    }
    chips($('#authTabs'), showAuth);
    $$('.show-password').forEach(box => box.addEventListener('change', () => {
        $('[name=password]', box.closest('form')).type = box.checked ? 'text' : 'password';
    }));

    function onSubmit(form, handler, onError = error => toast(error.message, 'error')) {
        form.addEventListener('submit', async event => {
            event.preventDefault();
            const button = $('button[type=submit]', form);
            button.disabled = true;
            try {
                if (form.closest('.auth')) authMessage('');
                await handler(Object.fromEntries(new FormData(form)), form);
            } catch (error) {
                onError(error);
            }
            button.disabled = false;
        });
    }

    function finishAuth(result, form) {
        form.reset();
        if (result.confirm) {
            showAuth('login');
            return authMessage('Account created. Open the link we emailed you to confirm it, then log in.', 'success');
        }
        user = result.user;
        updateNav();
        location.hash = '#/dashboard';
    }
    onSubmit($('#loginForm'), async (values, form) => finishAuth(await backend.signIn(values), form), authError);
    onSubmit($('#signupForm'), async (values, form) => finishAuth(await backend.signUp(values), form), authError);
    onSubmit($('#contactForm'), async (values, form) => {
        await backend.sendMessage(values);
        form.reset();
        toast(backend.demo ? 'Messaging is not connected yet, so your message was not sent.' : 'Message sent.');
    });

    $('#logout').addEventListener('click', async () => {
        try { await backend.signOut(); } catch (error) { return toast(error.message, 'error'); }
        user = null;
        updateNav();
        location.hash = '#/home';
    });

    // ---------- Navigation and routing ----------
    function updateNav() {
        $$('[data-auth]').forEach(node => { node.hidden = (node.dataset.auth === 'in') !== Boolean(user); });
    }

    const menu = $('#menu');
    const toggle = $('#menuToggle');
    function setMenu(open) {
        menu.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', event => { if (event.target.closest('a, button')) setMenu(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });

    // A message belongs to the page it appeared on, so close it when the user follows a link.
    document.addEventListener('click', event => {
        if (event.target.closest('a[href^="#/"]')) $('#toast').classList.remove('show');
    });

    function route() {
        if (!location.hash.startsWith('#/') && location.hash) return; // in-page anchors
        const [page, courseId, lessonId] = location.hash.slice(2).split('/');
        let name = page || 'home';
        if (!$(`[data-page="${CSS.escape(name)}"]`)) name = 'home';
        if ((name === 'dashboard' || name === 'learn') && !user) return location.replace('#/login');
        if (name === 'login' && user) return location.replace('#/dashboard');
        $$('[data-page]').forEach(page => { page.hidden = page.dataset.page !== name; });
        $$('#menu a').forEach(link => {
            if (link.getAttribute('href') === `#/${name === 'learn' ? 'dashboard' : name === 'course' ? 'courses' : name}`) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        document.title = `${$(`[data-page="${name}"]`).dataset.title} | C-Tech Solutions`;
        setMenu(false);
        window.scrollTo(0, 0);
        if (name === 'dashboard') lms.dashboard();
        if (name === 'learn') lms.learn(courseId, lessonId);
        if (name === 'course') renderSyllabus(courseId);
    }

    const counts = { courses: courses.length, resources: resources.length, plans: plans.length };
    $$('[data-count]').forEach(node => { node.textContent = counts[node.dataset.count]; });
    $('#featuredGrid').replaceChildren(...['full-stack', 'data-science', 'python'].map(id => courseCard(courses.find(c => c.id === id))));

    updateNav();
    renderCourses();
    renderResources();
    window.addEventListener('hashchange', route);
    route();
})();
