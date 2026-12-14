import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const window = {};
for (const file of ['js/data.js', 'js/lessons.js']) new Function('window', readFileSync(file, 'utf8'))(window);

test('every course has lessons and a valid quiz', () => {
    for (const course of window.CTECH_DATA.courses) {
        const { lessons, quiz } = window.CTECH_LESSONS[course.id];
        assert.ok(lessons.length, course.id);
        assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
        assert.ok(!lessons.some(l => l.id === 'quiz'));
        for (const item of quiz) assert.ok(item.options[item.answer], `${course.id}: ${item.q}`);
    }
});
