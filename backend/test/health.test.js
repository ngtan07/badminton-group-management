import assert from 'node:assert/strict';
import test from 'node:test';
import { app } from '../src/app.js';

test('GET /api/health returns the foundation health contract', async () => {
    const server = app.listen(0);

    try {
        await new Promise((resolve) => server.once('listening', resolve));
        const { port } = server.address();
        const response = await fetch(`http://127.0.0.1:${port}/api/health`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.message, 'Bamatong API is healthy');
        assert.equal(body.data.service, 'bamatong-api');
        assert.match(body.data.timestamp, /^\d{4}-\d{2}-\d{2}T/);
    } finally {
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
});
