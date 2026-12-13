import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { handleCheckout } from '../supabase/functions/checkout/core.js';

function setup(row = { id: 'e1', user_id: 'u1', plan_id: 'basic', status: 'pending', order_id: null }) {
    const calls = [];
    const deps = {
        userId: 'u1', keyId: 'rzp_test_x', keySecret: 'secret',
        db: {
            findEnrollment: async (id, userId) => (id === row.id && userId === row.user_id ? { ...row } : null),
            price: async () => 19900,
            update: async (id, values) => Object.assign(row, values)
        },
        fetchFn: async (url, options) => { calls.push(JSON.parse(options.body)); return { ok: true, json: async () => ({ id: 'order_1' }) }; }
    };
    return { row, deps, calls };
}
const sign = (order, payment) => createHmac('sha256', 'secret').update(`${order}|${payment}`).digest('hex');

test('creates an order at the database price and reuses it', async () => {
    const { deps, calls } = setup();
    const first = await handleCheckout({ action: 'create', enrollmentId: 'e1', amount: 1 }, deps);
    await handleCheckout({ action: 'create', enrollmentId: 'e1' }, deps);
    assert.equal(first.body.amount, 19900);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].amount, 19900);
});

test('marks paid only with a valid signature', async () => {
    const { row, deps } = setup();
    await handleCheckout({ action: 'create', enrollmentId: 'e1' }, deps);
    const bad = await handleCheckout({ action: 'verify', enrollmentId: 'e1', paymentId: 'pay_1', signature: 'nope' }, deps);
    assert.equal(bad.status, 400);
    assert.equal(row.status, 'pending');
    const good = await handleCheckout({ action: 'verify', enrollmentId: 'e1', paymentId: 'pay_1', signature: sign('order_1', 'pay_1') }, deps);
    assert.equal(good.status, 200);
    assert.equal(row.status, 'paid');
});

test("refuses another user's enrollment and live keys", async () => {
    const { deps } = setup();
    assert.equal((await handleCheckout({ action: 'create', enrollmentId: 'e1' }, { ...deps, userId: 'u2' })).status, 404);
    assert.equal((await handleCheckout({ action: 'create', enrollmentId: 'e1' }, { ...deps, keyId: 'rzp_live_x' })).status, 500);
});
