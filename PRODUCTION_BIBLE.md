# Production bible v3 (28 Dec 2026): TRUE MONEY STORIES

## What we make
One Short a day, 45-49 s, 1080x1920, 30 fps: a TRUE story about money (rags to riches, frauds, blunders, lucky finds, refusals), told so simply that a person who watches once, with no sound, can retell it in one sentence.
The owner killed the animal cartoons on 28 Dec: "I didn't even understand the video". He wants money and motivation, a very good hook, "genuinely a good story", something people watch to the end. Quality bar: episodes/M01_mistakes (then M02_dirt, M03_president).
YouTube does not pay for videos that look made from a template: every episode has a new hero, new places, new opening picture, new tune and a new kind of story. Copy the TOOLS (story/kit.js), never the shots.
Never: investment tips, get-rich promises, an "expert" voice, brands or logos on screen, a real person's likeness, real private people shown badly, other studios' style names. Only free tools. Never spend money, never type or ask for a password.

## The story rules (these decide if people stay)
- 0-3 s: the strangest true thing WITH the money number, hero big in the picture, counter on screen from frame 0. Then one "But first..." line that opens a question.
- One hero, one goal, one problem, one turn, one payoff. "But" and "so", never "and then".
- 120-140 words, grade-5 words, sentences of 12 words or fewer. Each sentence must be something a cartoon can show literally. The payoff comes in the last 6 seconds. Last line loops into the first.
- Two good sources for every claim, links in facts.md. Doubtful details are left out.

## The order of work
1. `bash setup.sh` must print SETUP OK. Read log.md. If an episode says READY (finished, not uploaded), only upload that one today and stop. If one is IN PROGRESS and older than 5 hours, continue it. Otherwise claim the next unticked story in topics.md: add `| MNN | date | story | - | IN PROGRESS |` to log.md, push at once.
2. facts.md, then script.json (format in story/vo.py; copy M01's). `python3 story/vo.py EPISODE` (voice am_michael, free). Total 45-49 s.
3. Pictures (section below): 3 sheets (3:2: hero in 6 poses, other people in 6 poses, 6 objects) and 5-6 backgrounds (9:16).
4. `python3 story/upall.py EPISODE` in the background (about 2 min per sheet), sheets.json, `python3 story/cut.py EPISODE`, LOOK at check_sprites.jpg.
5. Follow BRIEF.md for film.js, score.py, sound.py, checks and the render.
6. **Cold-viewer test**: a fresh helper (Agent) that knows nothing gets ONLY a contact sheet of 24 stills (no captions explained, no script) and must retell the story in one sentence and name any confusing picture. If it is wrong, fix those shots before uploading.
7. Upload and schedule (below), log.md, tick topics.md, commit, push.
8. One SendUserMessage: title, link, date, weakest thing. Max 4 short plain lines.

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

- If a page says "unusual activity" or a limit is reached: STOP using that site for the day and use another one (Flow, ChatGPT and Gemini tabs are signed in). Never try to get around it. ChatGPT free gives about 3 pictures, then a pause of hours.
- Style sentence that worked for M01-M03: "bold clean black outlines, simple big shapes, flat bright colours with one soft shadow, uncluttered".
- The browser pane is hidden, so pages only repaint when a screenshot is taken: take a small screenshot between steps before every click.

## Eyes (the owner's number one complaint)
- cut.py removes the painted whites and stores their exact shape; engine.js draws every eye with story/eye.js. Never leave a blank white eye, never paint a pupil by hand.
- Both eyes look the same way (one `look` for the character). Look at what the scene is about: the falling leaf, the other character, or straight at us for a joke.
- Blinks are 0.17 s and full; `bl(t,...times)` puts them exactly on a look change. Lids held between .27 and .45 mean tired or unimpressed. Never hold .5-.95. `wide` only for real fear, with a small pupil (.34-.42).
- `low` (bottom lid) only on eyes without a painted outline (faces drawn by code).
- Crop EVERY face at full size at least once, both at the start and end of its shot.

## Making it feel animated by hand
Something in every shot moves with weight: breathing (pn), anticipation before a jump, squash on landing (sqz), follow-through (wob), a hit shakes the camera for 0.2 s. Cameras drift slowly and pop in ('o' easing) on a punchline. Hold still for a deadpan. A shot lasts 1.2-3.5 s. Light the actor to match the place (amb: colour, amount, rim colour). Shadow under everybody. Weather in front of the lens. Same character = same size logic between shots.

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
5. Title and description: CLICK the box with the mouse (screenshot first), press ctrl+a in the title, then in the page `document.activeElement.id==='textbox'&&document.execCommand('insertText',false,TEXT)`. Never use execCommand('selectAll') without that click: it grabs the whole page and writes nothing. Read both boxes back. Title: under 60 letters, the strange thing in plain words + one or two emoji. Description: 2-3 human sentences, the main sources by name, 3 hashtags (#shorts #money #truestory).
6. Radios by name: VIDEO_MADE_FOR_KIDS_NOT_MFK. Click `#toggle-button` (Show more): VIDEO_HAS_ALTERED_CONTENT_NO (a cartoon, nothing realistic) and VIDEO_PAID_PRODUCT_PLACEMENT_NO.
7. Read back which radios are checked (they can reset while the file is still uploading). `#next-button` three times (1.8 s apart). `#second-container-expand-button` opens Schedule. Click the date field and click the day in the calendar. Then click the time field, and in the page click the list item whose text is 22:00: `[...document.querySelectorAll('tp-yt-paper-item,[role=option]')].find(e=>e.innerText.trim()==='22:00').click()`.
8. Wait for "Checks complete. No issues found." Read date and time back. `#done-button` must say Schedule; click it; the dialog says "Video scheduled" and shows the link. If a copyright issue shows, do not schedule: report it.
On YouTube do nothing else: no deleting, no editing other videos, no settings, no comments.

## If something breaks
Flow down or out of quota: ChatGPT or Gemini pictures in the same browser. Browser unreachable: finish the film as far as possible, push, mark PENDING_UPLOAD, tell the owner in one line that the PC or the Claude app on it seems to be off. Running out of time or usage: commit and push what exists with a short NEXT.md in the episode folder so the next run continues it instead of starting over.
If a browser call answers that the session could not be verified, read the page's state first, then repeat only what did not happen.
