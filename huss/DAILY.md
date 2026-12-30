# DAILY: one new Short in the owner's favourite style (CahBoo style). Be economical: no subagents (only exception: the two critics after the upload), at most about 8 contact sheets, no long web research.
## Time window: work only between 03:00 and 06:00 Dubai time (the owner needs his usage limit in the day)
Check the clock (`TZ=Asia/Dubai date`) at the start, before rendering and before every render.sh call.
- A 100 s film needs about 90-110 minutes of rendering, so aim for 70-95 s films and start rendering by 03:50.
- If the render cannot be done by 05:35, do not start it: push script, shots, cues and voice timing, write "READY TO RENDER epN" in STATUS2.md and stop. The next night starts with that render straight away.
- Rendered pieces are lost when the session ends. If a render is running late, push the finished pieces to the `uploads` branch with tools/handoff_file.sh, note their links in STATUS2.md, and fetch them the next night. The voice file may be stored there the same way.
- At 05:50 save, push and stop, whatever is unfinished.
0. `bash huss/setup.sh`. Read this file, the "STYLE 2" part of README.md, VOICE.md if it exists, STATUS2.md, and ep2/shots.js (the model for every new episode). CONTRACT2.md only if you build new figures or places.
1. Pick the first idea not done in IDEAS2.md. Write epN/script.json ([{id,say}], 330-400 words, 40-50 lines). Rules: line 1 = the world rule; simple past tense, tiny words, every line causes the next; humiliation -> secret -> public test -> NOTHING happens -> reveal -> silence -> attack -> one chilling last line that makes people want part 2. No forced jokes, no real people or brands, no copying CahBoo's stories. Read it as a bored viewer and rewrite weak lines before anything else.
2. Voice: see VOICE.md. `cd huss; python3 voice.py epN epN/script.json RAW.mp3 auto` (prints END; aim for 95-130 s). Without audio: EST instead of RAW.mp3 for tests.
3. epN/shots.js: copy ep2/shots.js and rewrite the shots (keep the helper part). Every shot new, a cut every 1-2 s. Reuse cast2/sets2/fx2; add new hair, clothes, creatures or a new place when the story needs it (new file, never break the old ones).
4. Look: `python3 film.py epN sheet t0,t1,.. /tmp/x.jpg 9 217 .35` at the start, middle and end of every shot. Fix: heads cut off, things hiding faces, characters off screen, floating or clipping parts, odd eyes, blown-out glow. Look again.
5. Sound: epN/cues.json (format at the top of sound.py), then in huss: `python3 -c "import json;from sound import make;L=lambda f:json.load(open(f'epN/{f}.json'));make(L('times'),L('words'),L('end')['end'],'epN/mix.wav','epN/voice.wav',cues=L('cues'))"`
6. `bash render.sh epN` again and again in the FOREGROUND (600000 ms timeout) until final.mp4 exists. Nothing keeps running after your reply ends, so do not stop before it is done.
7. Final check of final.mp4: frames every 2 s in a contact sheet, first 3 seconds closely, loudness about -14 LUFS, captions equal the words. If it is not as good as ep2, fix it or do not upload.
8. Upload, YouTube Studio in the built-in browser on the owner's PC:
 - `bash tools/handoff_file.sh huss/epN/out/final.mp4 NAME.mp4` (repo root) puts the file on the uploads branch and prints a raw URL. Then https://studio.youtube.com/channel/UCFCbsF8oa34Pp-pwIlAXPmQ/videos/upload?d=ud ; `#entity-name` must be Imredguy.
 - Put it in the picker with the page's own file input: `window.__r='';(async()=>{const b=await(await fetch(URL)).blob();const f=new File([b],'X.mp4',{type:'video/mp4'});const d=new DataTransfer();d.items.add(f);const i=document.querySelector('ytcp-uploads-file-picker input[type=file]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));__r='sent '+b.size})()`; wait 40 s.
 - The pane is hidden: take a small screenshot (scale .15) between clicks, keep each batch under 40 s. Title: click it, ctrl+a, insertText. Description the same way (if it misses, click a little lower). Not made for kids; altered content No; paid promotion No; Next x3; Schedule; date; 22:00 Dubai; wait for "Checks complete. No issues found."; Schedule.
 - Title pattern: "They Laughed At My ___ 😑". Description: one line plus #shorts #animation #story.
 - Exactly one video per day at 22:00, first day without a video. If 5 or more days ahead are filled, stop at step 0 and do nothing.
9. STATUS2.md (what was done, weakest part, next), tick IDEAS2.md, commit, push to main. Never commit wav/mp4 to main.
Never: passwords, paid credits, deleting or editing other videos, settings, comments.
