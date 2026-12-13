// Payment logic, kept free of platform code so it can be tested with Node.
import { createHmac, timingSafeEqual } from 'node:crypto';

export function validSignature(orderId, paymentId, signature, secret) {
    const expected = Buffer.from(createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex'));
    const given = Buffer.from(String(signature));
    return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function handleCheckout(body, { userId, db, keyId, keySecret, currency = 'USD', fetchFn = fetch }) {
    const fail = (status, error) => ({ status, body: { error } });
    if (!keyId?.startsWith('rzp_test_')) return fail(500, 'Only Razorpay test keys are allowed.');

    // Always filter by the signed-in user: db uses the secret key and skips row level security.
    const row = await db.findEnrollment(body?.enrollmentId, userId);
    if (!row) return fail(404, 'Enrollment not found.');
    if (row.status === 'paid') return fail(409, 'Already paid.');

    if (body.action === 'create') {
        const amount = await db.price(row.plan_id); // the price never comes from the browser
        let orderId = row.order_id;
        if (!orderId) {
            const response = await fetchFn('https://api.razorpay.com/v1/orders', {
                method: 'POST',
                headers: { Authorization: 'Basic ' + btoa(`${keyId}:${keySecret}`), 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount, currency, receipt: row.id })
            });
            if (!response.ok) return fail(502, 'Could not create the payment order.');
            orderId = (await response.json()).id;
            await db.update(row.id, { order_id: orderId });
        }
        return { status: 200, body: { keyId, orderId, amount, currency } };
    }

    if (body.action === 'verify') {
        if (!row.order_id || !validSignature(row.order_id, body.paymentId, body.signature, keySecret)) {
            return fail(400, 'Payment could not be verified.');
        }
        await db.update(row.id, { status: 'paid', payment_id: body.paymentId });
        return { status: 200, body: { ok: true } };
    }
    return fail(400, 'Unknown action.');
}
