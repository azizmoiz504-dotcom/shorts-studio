# NOW (30 Dec, 21:55): READY TO RENDER ep2 - do this first tonight
Websites work now (elevenlabsusercontent.com, huggingface.co, cdn.hf.co). Voice is aligned, times/words/end are the real ones (123.6 s), all shots checked with the real timing, owner approved the look. Do not re-check everything, go straight to:
1. bash huss/setup.sh ; cd huss ; curl -sSfL -o ep2/raw.mp3 https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-ep2/ep2_voice.mp4
2. python3 voice.py ep2 ep2/script.json ep2/raw.mp3 auto   (must print END 123.59)
3. sound mix (DAILY.md step 5, prints about -14 LUFS), then render.sh ep2 until final.mp4 (about 3,700 frames, about 105 minutes: start by 03:25)
4. final check, upload, schedule 22:00 on the first free day (31 Dec if done in time), title "They Laughed At My 1 cm Power 😑", then the two critics.
After that, next night: VOICE.md. Hugging Face may answer 429 (busy shared address): wait and retry politely a few times, no accounts or tokens.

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
