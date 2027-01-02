# NOW (2 Jan 2027, 04:30)
ep6 = "The Coldest Girl In College Lives Next Door" PT 2: https://youtube.com/shorts/J56UAW7kJRM, SCHEDULED 2 Jan 2027 22:00 Dubai. Reviewed and repaired before the upload (reviews/ep6.md). No REVIEW PENDING. Weakest part: 0:10-0:22 (two quiet scenes after each other).
ep5 = PT 1: https://youtube.com/shorts/k39KCCk946s, public since 1 Jan 22:00.
NEXT, night of 3 Jan 03:00-07:00: ep7 = PT 3, public 3 Jan 22:00 (PT 2 promises "PART 3 TOMORROW": never skip it). Script ep7/script.json is written, BOTH VOICES ARE ALREADY RECORDED:
 curl -o t.tar https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-ep7/ep67_takes.mp4 (tar: n7.ogg narrator, g7.wav girl; all lines in script order). Steps that worked for ep6:
 1. n7.ogg -> wav, silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.24, tempo 1.12 in takes.json; gaps.json; python tts/assemble.py ep7 ; python3 tts/align.py ep7 (exact word times, new). If assemble.py crashes (the word finder loses itself), change the tempo a little or cut the take in two; cutting words out is best done in the finished voice.wav.
 2. shots.js: copy ep6/shots.js (head with young Theo and Ivy, mittens wear(), phone, note, suitcase, station, hug()); sets6.js: station() with train(x), bare(). The train windows are hidden behind the bench: look at it first. Sitting or standing people must be at z >= 4 in room(), the table fills z -1.3 to 3.3.
 3. Facts: ep6/NOTES.md. Last line of PT 3: "You're late." Apply the top 3 fixes of reviews/ep6.md.
Time it really took: setup to first picture 20 minutes, render of 64 s 20 minutes with two workers, critics 3 minutes, second render 20 minutes, upload 10 minutes.
Upload: 82 MB final.mp4 goes up without making it smaller. In the details page set title, description and schedule with focus() + document.execCommand('insertText') in javascript (clicks miss, the page is zoomed); time first, then date, read both again.
VOICES APPROVED by the owner: Google AI Studio, Enzo + Kira (VOICE.md). Nothing else. Several ElevenLabs accounts: declined, never.
He wants: the quality of ep2, no mistakes, people who look really different (cast3.js), girls speak with a girl's voice, 3 parts per story, storylines in the spirit of famous anime with our own people, scenes and twist.
After PT 3: new series with other people (not Theo/Ivy, not a "weak boy is strong" story). ep3 (Level 0) and ep4 (chicken) can be recorded with Enzo.
Numbers of ep2 (48 hours: from 2 Jan 22:00) and ep5 (from 3 Jan 22:00) belong in RESULTS.md.

# OWNER'S DECISIONS (1 Jan 2027, 09:45, written by him in chat) - these replace the voice part below
1. Voice 1, 2 and 3 are ALL REJECTED ("every voice is shit"). He wants only the ep2 narrator: ElevenLabs Liam (TX3LPaxmHKxFdv7VOQHJ). Do not design more VoxCPM2 voices, do not send more samples, do not upload wip-ep3-final (it has Voice 1). Never clone Liam with a free tool.
2. Stories come in 3 PARTS (PT1, PT2, PT3) like CahBoo: every part ends on a cliffhanger so people watch the next one; PT3 closes the story. Start with ep5 (point 5).
3. STORIES AND PEOPLE MUST DIFFER. ep2, ep3 and ep4 use the same two bodies and faces (hero, kael) with other colours, and ep2/ep3 have the same plot. He noticed. His idea: build a pool of 6-7 really different characters and places once, then mix them for every story. Put it in cast3.js: other face drawing (eyes, brows, mouth), body size, hair, clothes; men and women; at least one couple for romance. Never the same lead or villain in two series running, never two "weak boy is secretly strong" series in a row.
4. Genres rotate: fantasy, romance, mystery, comedy. OWNER (1 Jan, second message): build series on the storylines of famous anime, everything else ours. Do it like this: take the premise and the big arc, then our own characters, names, world, scenes, dialogue and a twist of our own. Never the original names, title, designs, lines or scenes one by one. People in romances are 19 or older, clean.
5. NEXT SERIES (3 parts): ep5 "The Coldest Girl In College Lives Next Door" (arc: cold perfect neighbour slowly takes care of a messy boy; our twist: his name is in her recipe book, dated two years before they met). PT1 script, cues, voice, timing are made (ep5/). To do: cast3.js people, shots, render; PT2 and PT3 scripts. "1 cm Power" PT2/PT3 are CANCELLED by the owner (not viral enough, weak ending). Endings must be strong.
6. Several free ElevenLabs accounts: declined, never do it (against their rules, and still no commercial licence).
VOICE STILL BLOCKED until he chooses how to get it: ElevenLabs free plan has 626 credits until 22 Jan and no commercial licence (a later upgrade does not cover older audio). Options told to him: Starter plan, recording his own voice, or Google Cloud voices (1M characters a month free, needs a card on file).
New free candidates A, B, C were sent 1 Jan (top of VOICE.md). Once he picks one, that is the voice and everything can go on.
Until then at night: build cast3.js (point 3), then the ep5 PT1 shots, then PT2 and PT3 scripts. Render and upload only after he approved the voice "B deep" (VOICE.md).
Connector: the working one is "Elevenlabs MCP"; the second one, "ElevenLabs", answers "requires additional permissions". Do not ask him to reconnect while the first one works.

# NOW (1 Jan 2027, 06:30): PENDING_VOICE_CHOICE. ep3 is finished but NOT uploaded; nothing is scheduled.
The owner rejected the old free voice on 31 Dec. Three new designed voices were sent to him on 1 Jan (VOICE.md: Voice 1, 2, 3) together with the whole ep3 in Voice 1. ElevenLabs is still on the free plan (626 credits left); free-plan audio is non-commercial, so do not use it.
Wait for his word. Do not upload ep3 before he approved a voice (here, in CLAUDE.md or in VOICE.md).
- "Voice 1" approved: ep3 is READY TO UPLOAD. https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-ep3-final/ep3_final_voice1.mp4 (under 90 MB). Upload with DAILY.md step 8, title "They Laughed Because My Level Was 0 😑", first free day 22:00. Review is already done (reviews/ep3.md), no critics again.
- "Voice 2": ep3 is recorded too (full_d.wav in voices.tar, see VOICE.md): python3 voice.py ep3 ep3/script.json full_d.wav auto, mix, picture check, render (about 55 minutes).
- "Voice 3": record ep3 with it first (about 40 minutes), then the same.
- None: 3 new designs (VOICE.md), ask again. Do not render another full film for a voice test.
- No answer: do NOT make more samples. Work on ep4 instead (below), then stop.
ep3 shots, cues and times in the repo fit Voice 1.

ep4 "They Laughed At My Chicken" (63 s with estimated times): script, shots, cues, chick, dragons and mountain (sets4.js), sounds cheep and giant are made and looked at once. Still to do: the voice in the approved design (about 40 minutes, run alone), voice.py, mix, look at every shot again with the real times and reviews/ep3.md fixes, render, upload, critics.
Weakest in ep4: 23 s (boy leaving, hero cut off at the right edge), 29 s (dragon's head out of the frame).

ElevenLabs note for the owner: the ep2 narrator (Liam) was also made on the free plan.

ep2 is DONE: "They Laughed At My 1 cm Power", https://youtube.com/shorts/GnNc7b7tW_E, scheduled 31 Dec 2026 22:00 Dubai, no issues found by YouTube, reviewed (reviews/ep2.md). Read its numbers from 2 Jan 22:00 on.

# HISTORY
29 Dec 2026: ep2 is ready except voice, render, upload. All older videos are private on the channel; nothing is scheduled. Daily tasks for money/animals/what-if are off for good.
ElevenLabs take for ep2 (paid already, voice Liam): connector tool creative_get_generations, flow_id Dd7U56K4PCV5vNsXgUHn, generation_id d5xGSh59Vd5Sl5jJ7aIJ -> full_res_url (host elevenlabsusercontent.com). About 1,870 free credits left until late January.

## 29 Dec 2026, 17:40 run: STOPPED, PENDING_VOICE (nothing rendered, nothing uploaded, nothing scheduled)
- setup.sh works. The ElevenLabs take still exists (status completed, fresh link given), but the download was refused: the session's network settings do not allow elevenlabsusercontent.com.
- Free voice could not be set up: huggingface.co (VoxCPM2 model files) is refused too. Also refused: modelscope.cn, download.pytorch.org. pypi.org works. github.com/debpalash/VoiceStudio is not attached to the scheduled run (its web/API page is refused, although git ls-remote answered). VOICE.md does not exist yet, the VoxCPM2 license was not checked.
- Owner must do: claude.ai > Settings > Capabilities > allowed domains: elevenlabsusercontent.com, huggingface.co and *.hf.co (big model files usually come from there; not tested).
- Next, once allowed: curl the full_res_url to huss/ep2/raw.mp3 (do NOT generate again), then DAILY.md from step 2, upload "They Laughed At My 1 cm Power 😑", scheduled at 22:00 Dubai on the first free day. Then the VoiceStudio step.

## 30 Dec 2026, 02:57 run: STOPPED again, still PENDING_VOICE (nothing made, uploaded or scheduled)
- Same block: elevenlabsusercontent.com, huggingface.co and the hf.co download hosts tested are refused by the session's network settings. The owner step above is still open.
- Checked: owner's PC is online, built-in browser is signed in to YouTube Studio on the Imredguy channel address, no scheduled Shorts among the newest ones. Upload was not tried.

## 30 Dec 2026 access test (scheduled run, nothing generated or rendered)
- elevenlabsusercontent.com: OK. ep2 voice downloaded, real mp3, 137.95 s, 2,224,829 bytes.
- huggingface.co: reachable, not blocked by our settings. Its file list and the model.safetensors redirect answered, but the config.json download got 429 (Hugging Face rate limits this shared IP; it asks for an account / HF_TOKEN). Tried once, not retried.
- us.aws.cdn.hf.co (where VoxCPM2 model.safetensors redirects): OK, a 100-byte test read answered 206. Full download not tested.
- ep2 voice link: https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/uploads/ep2_voice.mp3.mp4 (it is an mp3; the hand-off script adds .mp4. The uploads branch is overwritten by the next hand-off, so save it as huss/ep2/raw.mp3 first.)
