import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHUNKS = 8, WIDTH = 16000, MAX = 250000;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export function pack(bytes) {
  if (!bytes.length || bytes.length > MAX) throw new Error('Proposal exceeds the bounded transport size.');
  const encoded = gzipSync(bytes).toString('base64');
  if (encoded.length > CHUNKS * WIDTH) throw new Error('Compressed proposal exceeds transport size; split the issue.');
  const fields = { digest: hash(bytes) };
  for (let i=0;i<CHUNKS;i++) fields['part'+i] = encoded.slice(i*WIDTH,(i+1)*WIDTH);
  return fields;
}
export function unpack(fields) {
  if (!/^[0-9a-f]{64}$/.test(fields.digest || '')) throw new Error('Missing proposal digest.');
  let encoded='', ended=false;
  for (let i=0;i<CHUNKS;i++) {
    const part=fields['part'+i] || '';
    if (part.length>WIDTH || !/^[A-Za-z0-9+/=]*$/.test(part) || (ended && part)) throw new Error('Invalid proposal fragment.');
    if (part.length<WIDTH) ended=true;
    encoded+=part;
  }
  if (!encoded) throw new Error('Missing proposal fragments.');
  const bytes=gunzipSync(Buffer.from(encoded,'base64'),{maxOutputLength:MAX});
  if(hash(bytes)!==fields.digest) throw new Error('Proposal checksum mismatch.');
  return bytes;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode,file]=process.argv.slice(2);
  if(mode==='pack') appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(pack(readFileSync(file))).map(([k,v])=>k+'='+v+'\n').join(''));
  else if(mode==='unpack') {
    const fields={digest:process.env.PROPOSAL_DIGEST};
    for(let i=0;i<CHUNKS;i++) fields['part'+i]=process.env['PROPOSAL_PART'+i];
    const bytes=unpack(fields);
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,bytes);
  } else throw new Error('Use pack or unpack.');
}
