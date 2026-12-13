import { withSupabase } from 'npm:@supabase/server@1';
import { handleCheckout } from './core.js';

export default {
    fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
        const admin = ctx.supabaseAdmin;
        const must = ({ data, error }: { data: any; error: unknown }) => { if (error) throw error; return data; };
        const db = {
            findEnrollment: async (id: string, userId: string) =>
                must(await admin.from('enrollments').select('*').eq('id', id).eq('user_id', userId).maybeSingle()),
            price: async (planId: string) =>
                must(await admin.from('plans').select('price_cents').eq('id', planId).single()).price_cents,
            update: async (id: string, values: Record<string, string>) =>
                must(await admin.from('enrollments').update(values).eq('id', id)),
        };
        const result = await handleCheckout(await req.json().catch(() => null), {
            userId: ctx.userClaims!.id,
            db,
            keyId: Deno.env.get('RAZORPAY_KEY_ID'),
            keySecret: Deno.env.get('RAZORPAY_KEY_SECRET'),
            currency: Deno.env.get('CURRENCY') || 'USD',
        });
        return Response.json(result.body, { status: result.status });
    }),
};
