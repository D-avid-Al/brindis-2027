// A small, consent-aware queue for the assistant's periodic generative review.
// No identities, contacts or full database export. Requires the existing scoped Wrangler login.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { catalog, fold, privateOnly } from '../lib/afinidad.ts';

const database='brindis-2027';
function query(sql){
  const r=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','execute',database,'--remote','--command',sql,'--json'],{encoding:'utf8',env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
  if(r.status!==0)throw new Error('D1 review request failed');
  const result=JSON.parse(r.stdout);
  if(!Array.isArray(result)||result.some(x=>!x.success))throw new Error('D1 review query failed');
  return result;
}
const quote=s=>"'"+String(s).replaceAll("'","''")+"'";
const eligible='ai_opt_in=1 AND ai_reviewed_at IS NULL AND preference IS NULL';
const listTopics=()=>query('SELECT id,name,why FROM ai_topics ORDER BY name')[0].results;
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
const labelOk=s=>typeof s==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} +/\-]{1,44}$/u.test(s)&&!privateOnly(s);

if(process.argv[2]==='queue'){
  const pending=query('SELECT id,body FROM wishes WHERE '+eligible+' ORDER BY created LIMIT 40')[0].results;
  const safe=pending.filter(x=>validId(x.id)&&typeof x.body==='string'&&!privateOnly(x.body));
  const excluded=pending.filter(x=>!safe.includes(x));
  // Do not display excluded or potentially sensitive phrases to the reviewer.
  for(const x of excluded)if(validId(x.id)) query(`UPDATE wishes SET ai_opt_in=0,ai_reviewed_at=${Date.now()} WHERE id=${quote(x.id)} AND ${eligible}`);
  console.log(JSON.stringify({topics:[...catalog,...listTopics()],pending:safe},null,2));
}else if(process.argv[2]==='apply'){
  const decisions=JSON.parse(readFileSync(0,'utf8'));
  if(!Array.isArray(decisions)||decisions.length>40)throw new Error('Invalid review batch');
  const existing=new Map([...catalog,...listTopics()].map(t=>[t.id,t]));
  const changes=[];
  for(const d of decisions){
    if(!validId(d.id))throw new Error('Invalid wish id');
    const ref=quote(d.id); let topic=d.topicId;
    if(d.name){
      const name=d.name.trim(); if(!labelOk(name))throw new Error('Invalid topic label');
      const same=[...existing.values()].find(t=>fold(t.name)===fold(name));
      topic=same?.id??('ai-'+createHash('sha256').update(fold(name)).digest('hex').slice(0,16));
      if(!same){
        query(`INSERT OR IGNORE INTO ai_topics(id,name,why) SELECT ${quote(topic)},${quote(name)},${quote('aprender o avanzar en este tema')} WHERE EXISTS (SELECT 1 FROM wishes WHERE id=${ref} AND ${eligible})`);
        existing.set(topic,{id:topic,name});
      }
    }
    if(topic!==null&&!existing.has(topic))throw new Error('Unknown topic');
    const confirmed=topic===null?'NULL':quote(topic);
    const paused=topic===null?'0':`EXISTS(SELECT 1 FROM settings WHERE subject=${quote('t:'+topic)} AND paused=1)`;
    const result=query(`UPDATE wishes SET ai_topic=${confirmed}, shared_topic=CASE WHEN ${paused} THEN NULL ELSE ${confirmed} END, ai_reviewed_at=${Date.now()} WHERE id=${ref} AND ${eligible}`);
    changes.push({id:d.id,updated:Number(result[0].meta?.changes??0)});
  }
  console.log(JSON.stringify({reviewed:changes.filter(x=>x.updated>0).length}));
}else throw new Error('Use queue or apply');
