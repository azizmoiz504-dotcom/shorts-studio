# Production bible v2 (27 Dec 2026)

## What we make
One Short a day, 55-59 s, 1080x1920, 30 fps: a TRUE animal story played by little cartoon characters, for ADULTS (dry jokes, real stakes, never baby talk), about 25-30 shots.
Owner's words: "make it really, really human-made"; "I want every shot to be new"; "make no mistakes"; the eyes in an early video were "not proper"; he judges the phone monster (S001) as the good level and the narrated dinosaur video as "not that good". The difference: a CHARACTER who wants something, jokes in the pictures, comic timing, and silence. Not a lecture with pictures.
YouTube will not pay for videos that look made from a template. So every episode: new animal, new cast, new places, new kind of opening shot, new palette, new tune, new structure. Copy the TOOLS from S002_frog, never its shots, props or jokes. No other studio's name, logo, mascot or character, ever (no ducks-as-birds, no "in a nutshell"). No real people's likeness, no gore, nothing cruel for fun, no brands.
Only free tools. Never spend money, never buy credits, never type or ask for a password.

## The order of work
1. `bash setup.sh` must print SETUP OK. Read log.md. If an episode is marked PENDING_UPLOAD, upload that one first and count it as today's.
   Then CLAIM your episode so two runs never make the same one: git pull, add a line `| SNNN | date | story | - | IN PROGRESS |` to log.md, push at once. An IN PROGRESS line older than 5 hours is a dead run: continue it from its NEXT.md or restart it under the same number.
   Use your own new browser tabs (note their tabId) and pass tabId on every call; leave other tabs alone and close yours at the end.
2. **Story.** Next unticked line in topics.md (skip one that feels like yesterday's). Research it; every claim in the voice needs TWO good sources (journals, universities, museums, park services, Audubon, Smithsonian, NatGeo). Write them in episodes/SNNN_name/facts.md with links. If a famous detail is doubtful, leave it out or say "seems to".
3. **Script** -> script.json (format at the top of story/vo.py; copy the frog's). 125-150 spoken words. Rules:
   - First sentence: 3-7 plain words, the strangest true thing, on screen at 0.0 s with the character big in frame. Never a greeting, never "did you know".
   - One hero, one want, one problem, one turn, one payoff. Escalate every 5-8 s. "But" and "so", not "and then".
   - Short sentences a friend would say. No lists of facts. No "delve", "fascinating", "nature is amazing". At least three jokes that are told by the PICTURE, not the voice.
   - One moment of real silence (0.8-1.5 s) before or after the biggest beat.
   - The last line leads back into the first so the loop feels meant. No "like and subscribe".
4. **Voice**: `python3 story/vo.py EPISODE` -> art/vo.wav, times.json, caps.json. Total must be 55-59.3 s; tune gaps, speed (.85-1.05) and wording. Captions: one idea, max 2 lines, max ~24 letters a line. The ElevenLabs free plan has no commercial licence, so do not use its voices or music. Kokoro's af_heart is the channel's voice.
5. **Shot list** in episodes/SNNN/shots.md: one line per shot: place, character pose, what MOVES, the joke, the sound. No two neighbouring shots with the same framing. At least 8 different places or angles.
6. **Pictures in Google Flow** (section below): 7-10 backgrounds (9:16) and 3-4 pose sheets (3:2).
7. `python3 story/upall.py EPISODE` (sheets take ~2 min each: run it in the background and wait), write sheets.json, `python3 story/cut.py EPISODE`, then LOOK at check_sprites.jpg.
8. **film.js**: scenes as functions S.name(c,t,start,end) and CUTS built from times.json, like the frog's. Copy its small helpers (snow, frost, drip, hearts, puff) only if the story needs them; draw new props.
9. **Check pictures** with contact sheets, fix, check again (section Quality).
10. **score.py** (new tune, new instruments, follows every beat of THIS story) and **sound.py** (every visible action has a sound). Voice must sit 7-20 dB over the bed, LUFS -14.
11. `bash story/make.sh EPISODE SECONDS` -> out/final.mp4 (run it detached with setsid nohup and poll; ~5 min). Final review of the finished file: 40+ stills from the mp4, first frame, last frame, sound levels, length under 59.9 s, under 60 MB.
12. **Upload and schedule** (section below), then log.md, topics.md tick, commit (src pictures, code, json; art/ and out/ are ignored) and push to main.
13. One SendUserMessage to the owner: title, link, date it goes public, weakest thing you noticed. Max 5 short plain lines.

## Pictures in Google Flow
Built-in browser on the owner's PC (tools mcp__remote-devices__Claude_Browser__*), https://flow.google.com, already signed in. Use the IMAGE model Nano Banana: 0 credits. Never generate video or anything that shows a credit cost. Start a NEW project for each episode. ChatGPT and Gemini tabs are signed in too, as a backup for pictures.
- Click the prompt box, type, then click the round ARROW button (Return does not always send). Look that the box is empty before the next prompt, otherwise two prompts merge. Max ~4 jobs at once. Ratio button: 9:16 for backgrounds, 3:2 for sheets; x2 gives a choice.
- Decide ONE look for the episode and paste the same style sentence in every prompt, for example "2D cartoon for an animated film, bold dark outlines, soft painterly shading, <palette>". Change the look and palette from the last episodes.
- Backgrounds: "no characters, no text, no letters", big quiet area where the actors will stand, floor line around 75 % of the height (captions sit at 82 %).
- Pose sheets: "character sheet, the SAME <character> in 6 poses, 3 columns x 2 rows, wide gaps, flat pure magenta #FF00FF background (or pure green #00FF00 when the character is pink/red/purple), no shadows on the ground, no text", list the 6 poses, and ALWAYS: "eyes are plain empty white ovals with NO pupils". Mouths and brows are painted, eyes never.
- Bringing a picture here at full size, without downloading to the PC. On the project page (nothing opened) run in the page:
```
window.__U=[...document.images].filter(i=>i.alt.startsWith('Tile')).map(i=>i.src.replace(/=s\d+.*$/,'')+'=s0');window.__s=async k=>{let d=document.getElementById('__ov');if(!d){d=document.createElement('div');d.id='__ov';d.style='position:fixed;inset:0;z-index:2147483647;background:#000;overflow:hidden';const i=new Image();i.style='position:absolute;left:0;top:0;max-width:none;max-height:none';d.append(i);document.documentElement.append(d)}const i=d.firstChild;i.src=__U[k];await i.decode();i.style.width=i.naturalWidth+'px';i.style.height=i.naturalHeight+'px';return [k,i.naturalWidth,i.naturalHeight,__U.length]};await __s(0)
```
  resize_window to 1248x832 for sheets or 768x1376 for backgrounds, then browser_batch: `await __s(k)`, wait 1, screenshot. Each screenshot result names a file under /tmp/claude-tool-results/: copy it to episodes/SNNN/src/NAME.jpg (sheets must be named sh*.jpg). Black borders are cut off automatically. Afterwards remove #__ov and resize_window preset "desktop".
- Coordinates in sheets.json are pixels of src/sh*.jpg: "at" any point on the body, "eyes" any point on each white.

## Eyes (the owner's number one complaint)
- cut.py removes the painted whites and stores their exact shape; engine.js draws every eye with story/eye.js. Never leave a blank white eye, never paint a pupil by hand.
- Both eyes look the same way (one `look` for the character). Look at what the scene is about: the falling leaf, the other character, or straight at us for a joke.
- Blinks are 0.17 s and full; `bl(t,...times)` puts them exactly on a look change. Lids held between .27 and .45 mean tired or unimpressed. Never hold .5-.95. `wide` only for real fear, with a small pupil (.34-.42).
- `low` (bottom lid) only on eyes without a painted outline (faces drawn by code).
- Crop EVERY face at full size at least once, both at the start and end of its shot.

## Making it feel animated by hand
Something in every shot moves with weight: breathing (pn), anticipation before a jump, squash on landing (sqz), follow-through (wob), a hit shakes the camera for 0.2 s. Cameras drift slowly and pop in ('o' easing) on a punchline. Hold still for a deadpan. Change the shot every 1.2-3 s. Light the actor to match the place (amb: colour, amount, rim colour). Shadow under everybody. Weather in front of the lens. Same character = same size logic between shots.

## Quality (nobody checks after you)
Make contact sheets with `node story/render.js EPISODE sheet t1,t2,... out.jpg 7 270` for every shot (start, middle, end) and `... 4 620` for close looks. At least two full passes. Fail and fix if any of these:
- an eye that is blank, crossed, half-closed by accident, looking at nothing, or sticking out of the head
- captions over a face, over another caption, wrong words, or not matching the voice
- feet floating, a limb cut by the frame for no reason, a prop with a visible cut end, coloured fringe around a character
- two shots in a row that look alike, a shot where nothing moves, a joke that needs explaining
- a frame that could be from an earlier episode
- a fact on screen or in the voice that is not in facts.md
Score every shot out of 10; anything under 8 gets redone or replaced with a simpler idea. If the film as a whole is not good enough, do not upload: mark it in log.md and tell the owner why.

## Upload and schedule (YouTube Studio in the same browser)
Everything goes to the channel Imredguy, id UCFCbsF8oa34Pp-pwIlAXPmQ. If Studio shows another channel or a sign-in page: do not sign in, mark PENDING_UPLOAD in log.md, push, tell the owner.
1. **Which day**: open https://studio.youtube.com/channel/UCFCbsF8oa34Pp-pwIlAXPmQ/videos/short and read which dates are Scheduled. Use the first day from today on that has no video, at 22:00 (Dubai; 1 pm New York). If today's 22:00 is less than 40 minutes away, start from tomorrow. Exactly one video a day.
2. `bash tools/handoff_file.sh EPISODE/out/final.mp4 SNNN` prints a raw URL.
3. Open https://studio.youtube.com/channel/UCFCbsF8oa34Pp-pwIlAXPmQ/videos/upload?d=ud . Check `document.querySelector('#entity-name').innerText` is Imredguy.
4. In the page: `window.__r='';(async()=>{const b=await(await fetch(URL)).blob();const f=new File([b],'SNNN.mp4',{type:'video/mp4'});const d=new DataTransfer();d.items.add(f);const i=document.querySelector('ytcp-uploads-file-picker input[type=file]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));__r='sent '+b.size})()` then wait and read `__r` (a call may last 45 s at most, so do not await it).
5. Title and description: CLICK the box with the mouse (screenshot first), press ctrl+a in the title, then in the page `document.activeElement.id==='textbox'&&document.execCommand('insertText',false,TEXT)`. Never use execCommand('selectAll') without that click: it grabs the whole page and writes nothing. Read both boxes back. Title: under 60 letters, the strange thing in plain words + one or two emoji. Description: 2-3 human sentences, the main sources by name, 3 hashtags (#shorts #animals #animation).
6. Radios by name: VIDEO_MADE_FOR_KIDS_NOT_MFK. Click `#toggle-button` (Show more): VIDEO_HAS_ALTERED_CONTENT_NO (a cartoon, nothing realistic) and VIDEO_PAID_PRODUCT_PLACEMENT_NO.
7. Read back which radios are checked (they can reset while the file is still uploading). `#next-button` three times (1.8 s apart). `#second-container-expand-button` opens Schedule. Click the date field and click the day in the calendar. Then click the time field, and in the page click the list item whose text is 22:00: `[...document.querySelectorAll('tp-yt-paper-item,[role=option]')].find(e=>e.innerText.trim()==='22:00').click()`.
8. Wait for "Checks complete. No issues found." Read date and time back. `#done-button` must say Schedule; click it; the dialog says "Video scheduled" and shows the link. If a copyright issue shows, do not schedule: report it.
On YouTube do nothing else: no deleting, no editing other videos, no settings, no comments.

## If something breaks
Flow down or out of quota: ChatGPT or Gemini pictures in the same browser. Browser unreachable: finish the film as far as possible, push, mark PENDING_UPLOAD, tell the owner in one line that the PC or the Claude app on it seems to be off. Running out of time or usage: commit and push what exists with a short NEXT.md in the episode folder so the next run continues it instead of starting over.
If a browser call answers that the session could not be verified, read the page's state first, then repeat only what did not happen.
