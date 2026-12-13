// Records a video of a game playing itself, for sending to the creator.
// Usage: node scripts/record-game.mjs <slug> [base-url]
//   e.g. node scripts/record-game.mjs demo-katsia https://vixenmail.xyz
// Needs: npm i -D playwright && npx playwright install chromium, and ffmpeg for the .mp4.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync, readdirSync } from 'node:fs';

const [slug, base = 'https://vixenmail.xyz'] = process.argv.slice(2);
if (!slug) { console.error('usage: node scripts/record-game.mjs <slug> [base-url]'); process.exit(1); }
const dir = `videos/${slug}`; mkdirSync(dir, { recursive: true });
const size = { width: 432, height: 936 }; // phone portrait; recorded at 2x below
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, recordVideo: { dir, size: { width: size.width * 2, height: size.height * 2 } } });
const page = await ctx.newPage();
await page.goto(`${base}/play/${slug}?auto=1`);
await page.waitForFunction(() => /YOU WIN|You found|Game Over/i.test(document.body.innerText), null, { timeout: 180000 }).catch(() => {});
await page.waitForTimeout(4000); // hold on the reveal
await ctx.close(); await browser.close();
const webm = readdirSync(dir).filter((f) => f.endsWith('.webm')).map((f) => `${dir}/${f}`).pop();
const mp4 = `${dir}/${slug}.mp4`;
try {
  execFileSync('ffmpeg', ['-y', '-i', webm, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], { stdio: 'ignore' });
  console.log('video:', mp4);
} catch { renameSync(webm, `${dir}/${slug}.webm`); console.log('video (no ffmpeg found, kept webm):', `${dir}/${slug}.webm`); }
