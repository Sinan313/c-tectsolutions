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
        toast('The server is unreachable, so the site is running in demo mode.', 'error');
        backend = await window.createBackend({});
    }
    $('#demoBanner').hidden = !backend.demo;
    if (backend.demo) $('#authNote').textContent = 'Demo mode: any email works and your password is not stored.';

    // ---------- Courses ----------
    let level = 'all';
    function renderCourses() {
        const query = $('#courseSearch').value.trim().toLowerCase();
        const shown = courses.filter(c => (level === 'all' || c.level === level) && `${c.title} ${c.text}`.toLowerCase().includes(query));
        $('#courseGrid').replaceChildren(...shown.map(course => {
            const select = el('select', { 'aria-label': `Plan for ${course.title}` },
                ...plans.map(p => el('option', { value: p.id, selected: p.id === 'premium' }, `${p.name}: $${p.price}`)));
            return el('article', { class: 'card' },
                el('div', { class: `cover ${course.level}`, 'aria-hidden': 'true' }, course.title[0]),
                el('div', { class: 'card-body' },
                    el('p', { class: 'tag' }, `${course.level} · ${course.weeks} weeks`),
                    el('h3', {}, course.title),
                    el('p', {}, course.text),
                    el('div', { class: 'row' }, select,
                        el('button', { class: 'btn', onclick: () => enroll(course, select.value) }, 'Enroll'))));
        }));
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
        $('#resourceGrid').replaceChildren(...shown.map(r => el('article', { class: 'card card-body' },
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

    // ---------- Dashboard ----------
    async function renderDashboard() {
        $('#welcome').textContent = `Welcome, ${user.name}`;
        $('#accountEmail').textContent = user.email;
        const list = $('#enrollments');
        list.replaceChildren(el('p', {}, 'Loading…'));
        try {
            const rows = await backend.listEnrollments();
            list.replaceChildren(...rows.map(row => {
                const course = courses.find(c => c.id === row.course_id);
                const plan = plans.find(p => p.id === row.plan_id);
                const paid = row.status === 'paid';
                return el('div', { class: 'card card-body row between' },
                    el('div', {}, el('h3', {}, course?.title || row.course_id),
                        el('p', {}, `${plan?.name} plan · $${plan?.price} · ${paid ? 'Paid' : 'Payment pending'}`)),
                    paid ? null : el('div', { class: 'row' },
                        config.payments && !backend.demo ? el('button', { class: 'btn', onclick: () => pay(row, course) }, 'Pay (test)') : null,
                        el('button', { class: 'btn ghost', onclick: () => cancel(row.id) }, 'Cancel')));
            }));
            if (!rows.length) list.replaceChildren(el('p', {}, 'No courses yet. ', el('a', { href: '#/courses' }, 'Browse courses'), '.'));
        } catch (error) {
            list.replaceChildren(el('p', {}, 'Could not load your courses.'));
            toast(error.message, 'error');
        }
    }

    async function cancel(id) {
        try { await backend.cancel(id); } catch (error) { toast(error.message, 'error'); }
        renderDashboard();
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
                    renderDashboard();
                }
            }).open();
        } catch (error) {
            toast(error.message, 'error');
        }
    }

    // ---------- Forms ----------
    function onSubmit(form, handler) {
        form.addEventListener('submit', async event => {
            event.preventDefault();
            const button = $('button[type=submit]', form);
            button.disabled = true;
            try {
                await handler(Object.fromEntries(new FormData(form)), form);
            } catch (error) {
                toast(error.message, 'error');
            }
            button.disabled = false;
        });
    }

    function finishAuth(result, form) {
        form.reset();
        if (result.confirm) return toast('Check your email to confirm your account, then log in.');
        user = result.user;
        updateNav();
        location.hash = '#/dashboard';
    }
    onSubmit($('#loginForm'), async (values, form) => finishAuth(await backend.signIn(values), form));
    onSubmit($('#signupForm'), async (values, form) => finishAuth(await backend.signUp(values), form));
    onSubmit($('#contactForm'), async (values, form) => {
        await backend.sendMessage(values);
        form.reset();
        toast(backend.demo ? 'Demo mode: your message was not sent.' : 'Message sent.');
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

    function route() {
        if (!location.hash.startsWith('#/') && location.hash) return; // in-page anchors
        let name = location.hash.slice(2) || 'home';
        if (!$(`[data-page="${CSS.escape(name)}"]`)) name = 'home';
        if (name === 'dashboard' && !user) return location.replace('#/login');
        if (name === 'login' && user) return location.replace('#/dashboard');
        $$('[data-page]').forEach(page => { page.hidden = page.dataset.page !== name; });
        $$('#menu a').forEach(link => {
            if (link.getAttribute('href') === `#/${name}`) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        document.title = `${$(`[data-page="${name}"]`).dataset.title} | C-Tech Solutions`;
        setMenu(false);
        window.scrollTo(0, 0);
        if (name === 'dashboard') renderDashboard();
    }

    updateNav();
    renderCourses();
    renderResources();
    window.addEventListener('hashchange', route);
    route();
})();
