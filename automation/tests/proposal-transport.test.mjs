import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { pack, unpack } from '../proposal-transport.mjs';
test('multi-part proposal round trips without artifact storage',()=>{
 const bytes=Buffer.from(JSON.stringify({edits:randomBytes(43000).toString('hex')}));
 const data=pack(bytes);
 assert.ok(data.part1);
 assert.ok(data.part0.length<=16000);
 assert.deepEqual(unpack(data),bytes);
});
test('missing or altered payload fails closed',()=>{
 const data=pack(Buffer.from('important proposal'));
 assert.throws(()=>unpack({...data,digest:'0'.repeat(64)}));
 assert.throws(()=>unpack({...data,part0:''}));
 assert.throws(()=>pack(Buffer.alloc(250001)));
});
