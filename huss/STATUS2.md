# OWNER REJECTED THE FREE VOICE (31 Dec): "crisp, with enthusiasm" is what he wants, like the big story channels
Do NOT render or upload ep3 with wip-ep3/ep3_voice.mp4 (VoxCPM2). Script, shots and cues stay. ep3 needs a new voice take first, then voice.py, a new mix and a quick picture check, then the render steps below.
WAITING FOR THE OWNER: he was told (31 Dec, 11:15) that ElevenLabs free-plan audio is non-commercial for ever and needs "elevenlabs.io" in the video title; Starter (about $6 a month) has the commercial licence. Do not generate ep3's voice on the free plan; about 1,660 free credits left. ep3 is 1,248 characters. Demo sent: Liam, eleven_v4, tags [excited, fast storyteller], pauses cut, tempo 1.12, EQ + compressor.

# NOW (31 Dec, 05:50): READY TO RENDER ep3 - do this first tonight (1 Jan, 03:00)
"They Laughed Because My Level Was 0" (81 s, 2,432 frames, about 60 minutes). Everything is made and checked with the real voice timing. Only if the owner wrote here that he dislikes the new voice: stop and design another one (VOICE.md) first.
1. bash huss/setup.sh ; cd huss ; curl -sSfL -o ep3/raw.mp3 https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-ep3/ep3_voice.mp4
2. python3 voice.py ep3 ep3/script.json ep3/raw.mp3 auto   (must print END about 81.06)
3. sound mix (DAILY.md step 5, about -14 LUFS)
4. render: render.sh ep3 AND render_back.sh ep3 at the same time (two workers, twice as fast), until ep3/out/final.mp4 exists
5. final check, shrink to under 90 MB for the hand-off (2-pass x264, see DAILY.md step 8), upload, schedule 1 Jan 2027 22:00 (first free day), title "They Laughed Because My Level Was 0 😑", then the two critics (part D). ep3/NOTES.md says which 3 fixes and which one experiment (seamless loop) to judge.
Weakest part of ep3: Voss hides the giant's face for a moment around 42-44 s.
After that: make ep4 from IDEAS2.md with the free voice.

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
