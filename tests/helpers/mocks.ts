// All mock items as the server would hand them to a person who owns every mock test.
import { readFileSync } from 'node:fs';

export function allMocks(exam: 'toefl' | 'ielts'): Record<string, any[]> {
  const data = JSON.parse(readFileSync(`functions/_content/${exam}.json`, 'utf8')) as { mocks: Record<string, Record<string, any[]>> };
  const out: Record<string, any[]> = {};
  for (const per of Object.values(data.mocks)) for (const [t, items] of Object.entries(per)) (out[t] ||= []).push(...items);
  return out;
}
