// Downloads the SDK type definitions from your ProctorSafe host into types/proctor.d.ts,
// so `npm run typecheck` checks the exam page against the SDK that is live today.
import 'dotenv/config';
import { writeFile } from 'node:fs/promises';

const baseUrl = (process.env.PROCTORSAFE_BASE_URL || 'https://www.proctorsafe.eu').replace(/\/+$/, '');
const url = `${baseUrl}/sdk/index.d.ts`;

const response = await fetch(url);
if (!response.ok) {
  console.error(`Could not download ${url}: ${response.status}`);
  process.exit(1);
}
await writeFile(new URL('../types/proctor.d.ts', import.meta.url), await response.text());
console.log(`Saved ${url} to types/proctor.d.ts`);
