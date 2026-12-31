# Review of ep2 "They Laughed At My 1 cm Power" (31 Dec 2026, critics only; the video was not public yet)
The critics looked at frames and measured the sound. They could not hear the acting, music or laughs, and could not feel timing or smoothness.

| | hook | story | visuals | sound | ending |
|---|---|---|---|---|---|
| Bored viewer | 4 | 8 | 8 | 6 | 7 |
| Master director | 5 | 8 | 7 | 5 | 7 |

Would swipe at: second 2 (empty hall, looks like a game intro). Next risk: 31-36 s.
Serious faults: none.

## Keep
- "Only half of it", then the top half slides off (86-92 s): both twist and joke.
- The ruler gag (19, 51, 105 s) and the bored hero face against everyone else's big faces.

## TOP 3 FIXES FOR THE NEXT VIDEO (strongest first)
1. HOOK. Second 0 must SHOW the title joke with no sound: the tiny power, everybody laughing, the hero's flat face, all inside 2 s. The world rule comes after that, in under 4 s. (Both critics.) File: epN/script.json + shots.js.
2. BIG HITS NEED WEIGHT. The block landed at about -16 dB and the voice peaks at -10. Use the sound `slam` (loud, deep, not pushed under the voice), 0.3 s without music before it, no word on top of it. Give the main action 1.2 s, a low close camera, and show the throw leaving the hands. File: sound.py (`slam`), shots.js; fx2.js: angular stone chips instead of round pale blobs, magic circles never over a face.
3. DON'T LEAK THE TWIST, CUT THE MIDDLE. 31-64 s was 33 s of bullying and practice, and "the wall was not harder than the cup" gave the ending away 30 s early. Max 15 s between the shame and the public test; show that something is strange, never explain it.

## Smaller
- Last line needed decoding (longer nights = moved the moon). The last picture must say it alone, bigger (moon move was only 8% of the width).
- Captions: "F" and names were lowercase. Fixed for new episodes, see `capWord` in util.js.
- Too many front-on, centred medium shots: one extreme low or over-shoulder angle per scene. Arms are stiff planks (an elbow in cast2.js).

## My weighing
No viewer numbers exist yet, so these are opinions. Fix 1 is the safest: two critics found it on their own. Compare with the real drop at 0-3 s and 31-64 s once RESULTS.md has 48 h of numbers (from 2 Jan 22:00). One critic wanted the science of the moon line changed; I would keep a line people argue about.
