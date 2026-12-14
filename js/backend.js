// One interface, two implementations: Supabase when configured, otherwise a local demo.
window.createBackend = async function (config) {
    if (config.supabaseUrl && config.supabaseKey) return supabaseBackend(config);
    return demoBackend();

    function demoBackend() {
        const KEY = 'ctech-demo';
        let memory = { user: null, accounts: {}, enrollments: {} };
        try { memory = JSON.parse(localStorage.getItem(KEY)) || memory; } catch (e) { /* storage unavailable */ }
        const save = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) { /* keep in memory */ } };
        const mine = () => (memory.enrollments[memory.user.email] ||= []);
        return {
            demo: true,
            async getUser() { return memory.user; },
            // Demo mode never stores passwords.
            async signUp({ name, email }) {
                memory.accounts[email] = name;
                memory.user = { email, name };
                save();
                return { user: memory.user };
            },
            async signIn({ email }) {
                memory.user = { email, name: memory.accounts[email] || email.split('@')[0] };
                save();
                return { user: memory.user };
            },
            async signOut() { memory.user = null; save(); },
            async listEnrollments() { return mine().slice(); },
            async enroll(courseId, planId) {
                if (mine().some(e => e.course_id === courseId)) throw new Error('You are already enrolled in this course.');
                mine().push({ id: courseId, course_id: courseId, plan_id: planId, status: 'pending' });
                save();
            },
            async cancel(id) { memory.enrollments[memory.user.email] = mine().filter(e => e.id !== id); save(); },
            async listProgress() { return ((memory.progress ||= {})[memory.user.email] ||= []).slice(); },
            async setLesson(course_id, lesson_id, done) {
                const all = (memory.progress ||= {});
                all[memory.user.email] = (all[memory.user.email] || []).filter(p => !(p.course_id === course_id && p.lesson_id === lesson_id));
                if (done) all[memory.user.email].push({ course_id, lesson_id });
                save();
            },
            async listScores() { return ((memory.scores ||= {})[memory.user.email] ||= []).slice(); },
            async saveScore(course_id, score, total) {
                const all = (memory.scores ||= {});
                all[memory.user.email] = (all[memory.user.email] || []).filter(s => s.course_id !== course_id).concat({ course_id, score, total });
                save();
            },
            async sendMessage() { /* nothing is sent in demo mode */ }
        };
    }

    async function supabaseBackend({ supabaseUrl, supabaseKey }) {
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Could not load the Supabase library.'));
            document.head.appendChild(script);
        });
        // PKCE keeps sign-in tokens out of the URL hash, which the page router uses.
        const db = window.supabase.createClient(supabaseUrl, supabaseKey, { auth: { flowType: 'pkce' } });
        const check = ({ data, error }) => { if (error) throw error; return data; };
        const toUser = u => u && { email: u.email, name: u.user_metadata.full_name || u.email.split('@')[0] };

        return {
            demo: false,
            async getUser() { return toUser(check(await db.auth.getSession()).session?.user); },
            async signUp({ name, email, password }) {
                const data = check(await db.auth.signUp({
                    email, password,
                    options: { data: { full_name: name }, emailRedirectTo: location.origin + location.pathname }
                }));
                // No session means Supabase is waiting for email confirmation.
                return data.session ? { user: toUser(data.user) } : { confirm: true };
            },
            async signIn({ email, password }) {
                return { user: toUser(check(await db.auth.signInWithPassword({ email, password })).user) };
            },
            async signOut() { check(await db.auth.signOut()); },
            async listEnrollments() {
                return check(await db.from('enrollments').select('id, course_id, plan_id, status').order('created_at'));
            },
            async enroll(courseId, planId) {
                const { error } = await db.from('enrollments').insert({ course_id: courseId, plan_id: planId });
                if (error) throw new Error(error.code === '23505' ? 'You are already enrolled in this course.' : error.message);
            },
            async cancel(id) { check(await db.from('enrollments').delete().eq('id', id)); },
            async listProgress() { return check(await db.from('lesson_progress').select('course_id, lesson_id')); },
            async setLesson(course_id, lesson_id, done) {
                const table = db.from('lesson_progress');
                check(done
                    ? await table.upsert({ course_id, lesson_id }, { onConflict: 'user_id,course_id,lesson_id', ignoreDuplicates: true })
                    : await table.delete().eq('course_id', course_id).eq('lesson_id', lesson_id));
            },
            async listScores() { return check(await db.from('quiz_scores').select('course_id, score, total')); },
            async saveScore(course_id, score, total) {
                check(await db.from('quiz_scores').upsert({ course_id, score, total }, { onConflict: 'user_id,course_id' }));
            },
            async sendMessage(message) { check(await db.from('messages').insert(message)); },
            async checkout(body) {
                const { data, error } = await db.functions.invoke('checkout', { body });
                if (error) throw new Error('Payment service error. Please try again.');
                return data;
            }
        };
    }
};
