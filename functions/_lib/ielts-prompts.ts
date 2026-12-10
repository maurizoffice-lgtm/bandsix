// IELTS grading prompts (moved here from public/ielts/ielts-app.js so only the server builds them).
/* eslint-disable */
// @ts-nocheck
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
export function wPrompt(u, it, text){
  const t1 = u.type==='it1';
  return `You are an experienced IELTS Academic Writing examiner. Assess this Writing ${t1?'Task 1':'Task 2'} response using the four public IELTS criteria (${t1?'Task Achievement':'Task Response'}, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), each as a band 0-9 in whole numbers. Apply the descriptors strictly: ${t1?'without a clear overview of the main trends Task Achievement cannot exceed 5; listing every number mechanically is not an overview':'an unclear or inconsistent position or parts of the question not addressed limit Task Response to 5 or 6'}; responses under ${t1?150:250} words lose marks on the first criterion; memorised template language is penalised; text copied from the prompt does not count. When torn between two bands, give the lower one.
Task: ${it.prompt}
${t1 && it.chart ? 'Chart data (JSON): '+JSON.stringify(it.chart) : ''}
Candidate response (${words(text)} words):
"""${text}"""
Write all feedback in German, addressing the candidate as "du". Reply with only JSON like {"ta":6,"cc":6,"lr":6,"gra":6,"summary":"...","strengths":["..."],"improvements":["..."],"corrections":[{"original":"...","better":"..."}],"model":"an improved English version of the weakest paragraph (max 120 words)"}. At most 3 strengths, 4 improvements, 5 corrections.`;
}
export function sPrompt(u, it, r){
  const qs = u.type==='isp2' ? [it.card+' ('+it.bullets.join('; ')+'; '+it.last+')'] : it.qs;
  return `You are an experienced IELTS Speaking examiner. Below are speech-to-text transcripts of a candidate's answers in Speaking ${u.type==='isp1'?'Part 1':u.type==='isp2'?'Part 2 (long turn, up to 2 minutes)':'Part 3'}. Ignore punctuation and small recognition errors. Assess Fluency and Coherence, Lexical Resource and Grammatical Range and Accuracy, each band 0-9 in whole numbers. Pronunciation cannot be judged from text: do not score it. Very short answers limit Fluency and Coherence (Part 1 answers should be 2-3 sentences, Part 2 should fill close to 2 minutes, Part 3 answers should be developed with reasons and examples). Speech recognition removes hesitation and fixes some errors, so be strict. When torn, give the lower band.
${qs.map((q,i)=>`Q${i+1}: ${q}\nA${i+1}: """${(r.tx||[])[i]||''}"""${r.fl&&r.fl[i]? ` (spoke for ${Math.round(r.fl[i].secs)} s, ${r.fl[i].words} words)`:''}`).join('\n')}
Write all feedback in German, addressing the candidate as "du". Reply with only JSON like {"fc":6,"lr":6,"gra":6,"summary":"...","strengths":["..."],"improvements":["..."],"corrections":[{"original":"...","better":"..."}],"model":"an improved English example answer for the weakest question (max 90 words)"}.`;
}
