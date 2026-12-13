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
            async sendMessage(message) { check(await db.from('messages').insert(message)); },
            async checkout(body) {
                const { data, error } = await db.functions.invoke('checkout', { body });
                if (error) throw new Error('Payment service error. Please try again.');
                return data;
            }
        };
    }
};
