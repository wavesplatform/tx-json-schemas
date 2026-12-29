const assert = require('node:assert/strict');
const test = require('node:test');
const { TRANSACTION_TYPE } = require('@waves/ts-types');
const { schemas, validators, schemaTypeMap } = require('..');

test('every published schema has a validator and matches its JSON file', () => {
    assert.deepEqual(Object.keys(validators), Object.keys(schemas));
    for (const [name, schema] of Object.entries(schemas)) {
        assert.equal(typeof validators[name], 'function');
        assert.deepEqual(schema, require(`../schemas/${name}.json`));
    }
});

test('transfer parameters require a recipient and a numeric amount', () => {
    const { paramsValidator } = schemaTypeMap[TRANSACTION_TYPE.TRANSFER];
    assert.equal(paramsValidator, validators.ITransferParams);
    assert.equal(paramsValidator({ recipient: 'alias:T:alice', amount: 1 }), true);
    assert.equal(paramsValidator({ amount: 1 }), false);
    assert.equal(paramsValidator({ recipient: 'alias:T:alice', amount: 'one' }), false);
});

test('commit to generation accepts an optional boolean senderBound', () => {
    const { paramsValidator } = schemaTypeMap[TRANSACTION_TYPE.COMMIT_TO_GENERATION];
    const params = { generationPeriodStart: 10 };
    assert.equal(paramsValidator(params), true);
    assert.equal(paramsValidator({ ...params, senderBound: true }), true);
    assert.equal(paramsValidator({ ...params, senderBound: false }), true);
    assert.equal(paramsValidator({ ...params, senderBound: 'false' }), false);
});

test('the IDE can validate a single signed transaction or a batch', () => {
    const { transfer, libs } = require('@waves/waves-transactions');
    const seed = 'offline test fixture';
    const recipient = libs.crypto.address(seed, 'T');
    const tx = transfer({ recipient, amount: 1, chainId: 'T' }, seed);
    assert.equal(validators.TTxOrTxArray(tx), true);
    assert.equal(validators.TTxOrTxArray([tx, tx]), true);
    assert.equal(validators.TTxOrTxArray([tx, {}]), false);
});

test('node request options require an API base URL', () => {
    assert.equal(validators.INodeRequestOptions({ apiBase: 'http://localhost:6869' }), true);
    assert.equal(validators.INodeRequestOptions({ timeout: 1000 }), false);
});
