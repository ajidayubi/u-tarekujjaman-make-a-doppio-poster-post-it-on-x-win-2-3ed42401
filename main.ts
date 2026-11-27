// Entry program for the make.fun bounty "Make a Doppio poster, post it on
// X, win $2" (u-tarekujjaman-make-a-doppio-poster-post-it-on-x-win-2-3ed42401).
// Node 22, standard library only, no network.
//
// The entry is the X post itself, not this code: one post from the public X
// account @hrtfxstc, carrying the poster image (doppio-poster.png) and the
// exact caption in POST-TEXT.txt, including the required phrase
// "AI note taker in 60+ languages. No bot joins. Try free:
// heydoppio.com/?ref=makefun @heydoppio" and this account's play code
// makefun-plum-field-coast. The post's address goes in POST.json at the
// repository root, and this program's only job is to copy that file to the
// output directory, where the house reads it and scores the post (1 point
// per like, repost and quote; the highest score wins the $2).
//
// POST.json as shipped holds a placeholder address: replace it with the real
// post address (Share -> Copy link on the X post) after posting, before
// submitting. The program scores nothing itself.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
