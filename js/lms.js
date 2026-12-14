// Dashboard, lesson player and quiz.
window.createLms = function ({ $, el, toast, backend, config, getUser, actions }) {
    const { plans, courses } = window.CTECH_DATA;
    const content = window.CTECH_LESSONS;
    const paymentsOn = () => config.payments && !backend.demo;
    const canStudy = row => row.status === 'paid' || !paymentsOn();

    async function load() {
        const [enrollments, done, scores] = await Promise.all([backend.listEnrollments(), backend.listProgress(), backend.listScores()]);
        return { enrollments, done, scores };
    }

    function stateOf(courseId, data) {
        const { lessons, quiz } = content[courseId];
        const finished = new Set(data.done.filter(d => d.course_id === courseId).map(d => d.lesson_id));
        const count = lessons.filter(l => finished.has(l.id)).length;
        const score = data.scores.find(s => s.course_id === courseId);
        return {
            lessons, quiz, finished, count, score,
            percent: Math.round(count / lessons.length * 100),
            next: lessons.find(l => !finished.has(l.id)),
            passed: Boolean(score) && score.score / score.total >= 0.6
        };
    }

    const bar = (percent, label) => el('div', { class: 'progress', role: 'progressbar', 'aria-label': label, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(percent) },
        el('span', { style: `width:${percent}%` }));
    const stat = (value, label) => el('div', { class: 'card card-body stat' }, el('strong', {}, String(value)), el('span', { class: 'muted' }, label));
    const nextLink = (courseId, state) => `#/learn/${courseId}/${state.next ? state.next.id : 'quiz'}`;

    async function dashboard() {
        const user = getUser();
        $('#welcome').textContent = `Welcome, ${user.name}`;
        $('#accountEmail').textContent = user.email;
        const list = $('#enrollments');
        list.replaceChildren(el('p', {}, 'Loading…'));
        $('#stats').replaceChildren();
        $('#resume').replaceChildren();
        try {
            const data = await load();
            const rows = data.enrollments.filter(r => content[r.course_id]);
            const states = rows.map(row => ({ row, course: courses.find(c => c.id === row.course_id), ...stateOf(row.course_id, data) }));
            const total = states.reduce((n, s) => n + s.lessons.length, 0);
            const finished = states.reduce((n, s) => n + s.count, 0);
            $('#stats').replaceChildren(
                stat(states.length, 'Courses enrolled'),
                stat(`${finished}/${total}`, 'Lessons completed'),
                stat(`${total ? Math.round(finished / total * 100) : 0}%`, 'Overall progress'),
                stat(states.filter(s => s.passed).length, 'Quizzes passed'));

            const current = states.find(s => canStudy(s.row) && s.percent < 100) || states.find(s => canStudy(s.row) && !s.passed);
            if (current) {
                $('#resume').replaceChildren(el('div', { class: 'resume' },
                    el('div', {}, el('p', { class: 'eyebrow' }, 'Continue learning'), el('h2', {}, current.course.title),
                        el('p', {}, current.next ? `Next lesson: ${current.next.title}` : 'All lessons done. Take the quiz.')),
                    el('a', { class: 'btn gold', href: nextLink(current.course.id, current) }, current.count ? 'Resume' : 'Start')));
            }

            list.replaceChildren(...states.map(s => {
                const plan = plans.find(p => p.id === s.row.plan_id);
                const paid = s.row.status === 'paid';
                return el('article', { class: 'card card-body' },
                    el('p', { class: 'tag' }, `${plan?.name} plan · $${plan?.price} · ${paid ? 'Paid' : 'Payment pending'}`),
                    el('h3', {}, s.course.title),
                    bar(s.percent, `${s.course.title} progress`),
                    el('p', { class: 'muted' }, `${s.count} of ${s.lessons.length} lessons · ${s.score ? `Quiz ${s.score.score}/${s.score.total}` : 'Quiz not taken'}`),
                    s.percent === 100 && s.passed ? el('p', { class: 'done' }, '✓ Course completed') : null,
                    el('div', { class: 'row' },
                        canStudy(s.row) ? el('a', { class: 'btn', href: nextLink(s.course.id, s) }, 'Open course') : null,
                        !paid && paymentsOn() ? el('button', { class: 'btn', onclick: () => actions.pay(s.row, s.course) }, 'Pay (test)') : null,
                        !paid ? el('button', { class: 'btn ghost', onclick: () => actions.cancel(s.row.id) }, 'Cancel') : null));
            }));
            if (!rows.length) list.replaceChildren(el('p', {}, 'No courses yet. ', el('a', { href: '#/courses' }, 'Browse courses'), '.'));
        } catch (error) {
            console.error(error);
            list.replaceChildren(el('p', {}, 'Could not load your dashboard.'));
            toast(error.message, 'error');
        }
    }

    let request = 0;
    async function learn(courseId, lessonId) {
        const ticket = ++request;
        const box = $('#player');
        const course = courses.find(c => c.id === courseId);
        box.replaceChildren(el('p', {}, 'Loading…'));
        try {
            const data = await load();
            if (ticket !== request) return; // the user has already moved on
            const row = data.enrollments.find(r => r.course_id === courseId);
            if (!course || !row || !canStudy(row)) {
                toast(row ? 'Complete payment to open this course.' : 'Enroll to open this course.', 'error');
                location.replace(row ? '#/dashboard' : '#/courses');
                return;
            }
            const state = stateOf(courseId, data);
            const id = lessonId === 'quiz' || state.lessons.some(l => l.id === lessonId) ? lessonId : (state.next?.id || 'quiz');
            const link = (target, text, done) => el('a', { href: `#/learn/${courseId}/${target}`, 'aria-current': target === id ? 'page' : false, class: done ? 'finished' : '' },
                el('span', { class: 'mark', 'aria-hidden': 'true' }, done ? '✓' : ''), text);
            box.replaceChildren(
                el('a', { href: '#/dashboard' }, '← Dashboard'),
                el('h1', {}, course.title),
                bar(state.percent, 'Course progress'),
                el('p', { class: 'muted' }, `${state.percent}% complete`),
                el('div', { class: 'learn' },
                    el('nav', { class: 'card lesson-list', 'aria-label': 'Lessons' },
                        ...state.lessons.map(l => link(l.id, l.title, state.finished.has(l.id))),
                        link('quiz', 'Course quiz', state.passed)),
                    id === 'quiz' ? quizView(courseId, state) : lessonView(courseId, state, id)));
        } catch (error) {
            console.error(error);
            box.replaceChildren(el('p', {}, 'Could not load this course.'));
            toast(error.message, 'error');
        }
    }

    function lessonView(courseId, state, id) {
        const index = state.lessons.findIndex(l => l.id === id);
        const lesson = state.lessons[index];
        const done = state.finished.has(id);
        const next = state.lessons[index + 1]?.id || 'quiz';
        const button = el('button', { class: done ? 'btn ghost' : 'btn', onclick: async () => {
            button.disabled = true;
            try {
                await backend.setLesson(courseId, id, !done);
                if (done) learn(courseId, id);
                else location.hash = `#/learn/${courseId}/${next}`;
            } catch (error) {
                button.disabled = false;
                toast(error.message, 'error');
            }
        } }, done ? 'Mark as not done' : 'Complete and continue');
        return el('article', { class: 'card card-body lesson' },
            el('p', { class: 'tag' }, `Lesson ${index + 1} of ${state.lessons.length} · ${lesson.minutes} min`),
            el('h2', {}, lesson.title),
            ...lesson.body.map(text => el('p', {}, text)),
            lesson.code ? el('pre', {}, el('code', {}, lesson.code)) : null,
            el('div', { class: 'task' }, el('strong', {}, 'Try it'), el('p', {}, lesson.task)),
            el('div', { class: 'row between' }, button, el('a', { href: `#/learn/${courseId}/${next}` }, 'Skip →')));
    }

    function quizView(courseId, state) {
        const result = el('p', { class: 'result', role: 'status' }, state.score ? `Last score: ${state.score.score}/${state.score.total}` : 'Score 60% or more to pass.');
        const form = el('form', { class: 'card card-body lesson' },
            el('h2', {}, 'Course quiz'),
            ...state.quiz.map((item, i) => el('fieldset', {}, el('legend', {}, `${i + 1}. ${item.q}`),
                ...item.options.map((option, j) => el('label', { class: 'option' }, el('input', { type: 'radio', name: `q${i}`, value: String(j), required: true }), option)))),
            el('button', { class: 'btn', type: 'submit' }, 'Check answers'),
            result);
        form.addEventListener('submit', async event => {
            event.preventDefault();
            const values = new FormData(form);
            let score = 0;
            state.quiz.forEach((item, i) => {
                const right = Number(values.get(`q${i}`)) === item.answer;
                if (right) score++;
                const set = form.querySelectorAll('fieldset')[i];
                set.classList.toggle('right', right);
                set.classList.toggle('wrong', !right);
            });
            const passed = score / state.quiz.length >= 0.6;
            result.textContent = `You scored ${score}/${state.quiz.length}. ${passed ? 'Passed!' : 'Review the lessons and try again.'}`;
            try { await backend.saveScore(courseId, score, state.quiz.length); } catch (error) { toast(error.message, 'error'); }
        });
        return form;
    }

    return { dashboard, learn };
};
