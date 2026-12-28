# How to build one money story (read fully, then do it)
Repo /home/claude/shorts-studio. Your folder: episodes/<EP>. Script, voice, captions (script.json, times.json, caps.json, art/vo.wav), pictures (src/) and sheets.json are DONE. Do not change words or voice.
The model to copy in method and quality is episodes/M01_mistakes/film.js (read it all; also story/kit.js, story/engine.js, story/render.js, story/lib.js). Never reuse its shots.

## Who watches
People scrolling on a phone, sound often off. The owner killed the last videos because he "didn't even understand" them. So every picture must show EXACTLY what the sentence says, at the moment the word is spoken. One idea per shot. No metaphors, no clever side jokes, no symbols that need thinking. A joke is fine only if the story is still clear.

## Rules for pictures
- Frame 0 must make sense with no sound: hero BIG and centred + the money + at most one more thing.
- Hero's head takes about a quarter of the screen height. Faces and key objects live between screen y 400 and 1130. Captions sit at 1290, the money counter at 268 (F.MONEY; set amount null to hide it when it is not needed). Nothing important below 1500 (YouTube buttons) or in the right 120 px below y 900.
- Base camera: view(...,594,1056,1.1) means 1 plate unit = 1 screen pixel, screen = plate - (54,96). Plates are 1188x2112 units: src pixels x 1.517.
- 18-26 shots. Each shot 1.2-3.5 s with something changing in it (pop, slide in, reaction, camera punch on the key word). Characters behind a table/counter: draw actor, then front(c,plate,polygon).
- Every number that is spoken appears on screen when it is spoken.
- Eyes: always look at what matters, or at us. No blank or half-closed eyes by accident. Sprites whose eyes are painted closed (no eyes in sheets.json) need nothing.
- Same light for actor and room (amb). Shadow under everyone. No limbs cut in an ugly way, no faces cut by the frame edge, no letters flying over faces, no object floating.
- Consistent story objects: the same bag/book/box looks the same everywhere.

## Steps
1. Sprites: `python3 story/upall.py` is already running for all episodes in the background (log /tmp/up.log); do NOT start it again. art/shA.png, shB.png, shC.png appear when ready. Until then write film.js. When they exist: `python3 story/cut.py episodes/<EP>`, then Read episodes/<EP>/check_sprites.jpg: eye outlines must sit on the whites; fix sheets.json seeds (src pixels) if a "!!" line shows.
2. film.js: exports {S,CUTS,END,LABEL,MONEY} like M01. Cut on the first word of a sentence, about .06 s early (word times are in caps.json).
3. Look: `node story/render.js episodes/<EP> sheet t1,t2,... /tmp/<EP>_a.jpg 8 250` (all shots: start, middle, end), Read it, fix. Then bigger (`... 5 400`). At least THREE full passes. Also check single full frames (`still 0,5.2 /tmp/dir`) of every face.
4. score.py: new music for this story (story/score.py class Score; see episodes/M01_mistakes/score.py if it exists, else S002_frog/score.py). Modern, driving, simple: a steady pulse (pizz, bass, light drums) from second 0, tension in the sad part, a real stop (silence) before the turn, big lift when the money comes. Writes art/score.wav the same way S002 does.
5. sound.py: from story.sfx import *; sounds on every cut and hit (whoosh, pop, boom, tink, "cash" from tink pairs), never louder than the voice; end with finish(...) like S002_frog/sound.py.
6. Full render (about 5 min): `flock /tmp/render.lock bash story/make.sh episodes/<EP> <END>` detached with setsid nohup, then poll. Only when the pictures are final. Check out/final.mp4: ffprobe length, 30 stills (ffmpeg) in a contact sheet, loudness near -14 LUFS.
7. Write facts.md (sources are given to you), notes of anything weak.
Only 2 CPU cores, shared with other builders: never render the full film more than once or twice, keep contact sheets small. Do not use any browser, WebFetch, git, scheduling or upload tool. Do not touch other episodes or files in story/ (if kit.js misses something, define it in your film.js).
Reply at the end with: path of final.mp4, length, the shot you are least happy with, and any doubt about facts. Be honest.
