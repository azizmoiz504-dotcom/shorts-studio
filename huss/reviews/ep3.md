# Review of ep3 "They Laughed Because My Level Was 0" (1 Jan 2027, critics only, BEFORE upload; voice "Voice 1" not yet approved by the owner)
The critics looked at frames and measured the sound. They could not hear the voice, music or hits, and could not feel timing or smoothness.

| | hook | story | visuals | sound (measured) | ending |
|---|---|---|---|---|---|
| Bored viewer | 8 (ep2: 4) | 7 (8) | 8 (8) | 7 (6) | 9 (7) |
| Master director | 8 (ep2: 5) | 8 (8) | 7 (7) | 7 (5) | 6 (7) |

Would swipe at: 47 s ("I was standing there alone" repeats the shot before). Serious faults: none.
These scores are for the first version. Repaired afterwards, in the version on branch wip-ep3-final: the loop (the laughing crowd of frame 0 comes back with the last 000, digits no longer cut off), the sword now breaks exactly on "broke" in front of the fist, the punch is seen from the side.

## Keep
- Frame 0: flat face, giant 000, laughing crowd; clear without sound. And 999 -> 000, the twist without words.
- 59 s: silent high shot, tiny hero, giant bowed in front of him.

## TOP 3 FIXES FOR THE NEXT VIDEO (strongest first)
1. ONE CLEAR PICTURE PER BIG ACTION, ON THE EXACT WORD. Contact point in empty space, nobody's back in front of it, both characters whole in the frame (kneel at 55-57 s: the hero was cropped and covered). File: epN/shots.js; look at frames -0.1, 0 and +0.2 s around every hit.
2. NO REPEATED BEAT. Cut a line if the picture before it already said it (46.7-50.5 s), and never use the same reaction gag twice (eyes pop + sweat drop at 21 s and 51 s). File: script.json.
3. SHOW THE PERSON WHO EXPLAINS THE TWIST EARLY (the keeper appeared 11 s before the end). File: script.json + shots.js.
## Smaller
- Dark creatures melt into the dark gate: warm rim light and more fill (core.js light(): rim, fill). Captions cover mouths at 21, 51 and 70 s. Big hits are only 3-4 dB over the voice. Total silence may seem like a dropout on a phone: very quiet wind under it (sound.py, mood silence).

## Did the last 3 fixes work?
Hook: yes for both critics (4/5 -> 8/8). Big hits: partly (still only 3-4 dB over the voice, pictures unclear). No leak and short middle: yes. No viewer numbers yet.
The experiment (seamless loop): judge it by average percentage viewed once public.
## Already in ep4
Fix 3 is half done (the keeper stands by the egg at 11 s). To do in ep4 before rendering: check every hit against fix 1, dragons against the dark gate, and the line "And I had to fight Brann" against fix 2.
