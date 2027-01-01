# VOICES IN USE (approved by the owner 1 Jan 2027, 14:40: "we will use this"): Google AI Studio, free
- Narrator: Enzo. Girl (Ivy): Kira ("cool and confident"). He wants a girl's voice for girls' lines. Other girls: Cleo, Veda, Zuri, Leda; other men: Mako, Riko, Ludo.
- Helper script for the page: tts/aistudio.js (paste it, then voice(), fill(), Run, grab()). It opens with a real click on "Create new dialog" (computer tool, about 413,430).
- One run per speaker, all lines of that speaker in script order. Short lines: an empty line between them and every line twice, then cut the better half with ffmpeg.
- Enzo style: "Young American guy, early twenties, hyped storyteller of viral short videos, telling his best friend the craziest thing that ever happened to him. Fast and energetic from the very first word, crisp deep voice, punches the key words, big natural ups and downs, real surprise, a small laugh in the voice at the funny parts, then quieter and more mysterious from ... to the end. Completely natural, never sounds like reading, no long pauses."
- Kira style: "Twenty year old American college girl, beautiful, ice cold, bored and short with everyone, but secretly shy and caring. Natural film acting, close to the microphone. Separate single lines, each from a different scene, with a full second of silence between them." + how to play the special lines.
- Then fetch (tts/opus_in.py), EP/takes.json, EP/gaps.json, script lines with "who": python tts/assemble.py EP (venv: pip install faster-whisper librosa soundfile). It prints CHECK when a word was heard differently. Narrator tempo 1.1.
- If the limit of Gemini 3.8 Flash TTS is reached: in "Run settings" choose Gemini 3.8 Flash-Lite TTS or 3.1 Flash TTS (own limits, same voices); else wait for the next day. Record PT 2 and PT 3 together when possible, so there is a reserve. Never several accounts, never a paid key.

# GOOGLE VOICE "ENZO" (1 Jan 2027): the owner chose the Google route; the sample was sent, WAIT FOR HIS YES before uploading
Google AI Studio, model Gemini 3.8 Flash TTS, voice Enzo ("crisp and eager, low pitch"), free tier, no key, no card, no cost. The built-in browser on his PC is signed in. The daily limit is not published; one whole film is ONE run. Never link a key or a card, never accept terms for him.
Measured: words 100%, pitch 128 Hz, movement 18 semitones, quality 3.44 (Liam 119, 10.9, 3.42). ep5 PT1 raw take: wip-ep5/ep5_enzo_ogg.mp4 (it is an ogg).
How:
1. https://aistudio.google.com/generate-speech -> "Create new dialog" -> speaker button -> Enzo -> close the panel.
2. Typing with the keyboard tool does not work. With javascript: native value setter on textarea[aria-label="Speech block text"] + input event = whole script in one block. Style button -> textarea in .cdk-overlay-container the same way. Do NOT press Enter there (it picks "Whisper"); click an empty part of the page to close.
   Style: "Young American guy, early twenties, telling his best friend the craziest thing that happened to him. Very enthusiastic, fast, natural and human, real surprise, half laughing at times, low crisp voice. Short pauses only before the twist. Never sounds like reading."
3. Run, wait about 40 s (it plays aloud on his PC; press Pause). Do NOT press Download: it opens a save window on his PC.
4. Hook HTMLMediaElement.prototype.play to keep the element, click the button "Play" then "Pause": its src is data:audio/wav;base64 (24 kHz mono). In the page: AudioEncoder opus 80 kbit, 20 ms packets, join as [u16 little endian length + packet], btoa -> window.__b64. Return slices of 340,000 characters with the javascript tool: each is saved to a tool-result file.
5. python3 tts/opus_in.py OUT.ogg FILE1 FILE2 FILE3 ; polish: silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-42dB:stop_silence=0.42,highpass=f=60,atempo=1.08,equalizer=f=3800:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=8:release=110:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9 ; then voice.py epN ... 1.0

# "B DEEP" ALSO REJECTED BY THE OWNER (1 Jan 2027, third message). Make no more free AI voice samples unless he asks. Open options told to him: ElevenLabs Starter on his one account (Liam), or he records the script himself. Several free accounts: declined.

# VOICE "B DEEP" (1 Jan 2027, sent to the owner with and without music; use it once he says yes)
Chatterbox (MIT), its built-in voice, no cloning of a person. The deeper tone comes from ref.wav: the engine's own voice pitched down. liam.wav is only for measuring, never use it as a reference.
Files: curl -o v.tar https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-voices/ep5_voice_tar.mp4 (tar: ref.wav liam.wav best.wav = the finished ep5 PT1 narration)
What made it natural: record PARAGRAPHS of 2-3 lines, never single lines (the voice jumped from line to line); 4-5 takes of each with different settings; score every take (whisper words, DNSMOS quality, pitch); join takes whose pitch is 125-150 Hz. Scripts in tts/best: c6.py (takes), pick2.py (scores), join.py (join, tone), paths inside point to /home/claude/q3. Setup: see tts/say_cb.py; for pick2: pip qwen-tts is not needed, only faster-whisper speechmos onnxruntime librosa.
Time: 60 s of film = about 45 minutes of work for 4 takes, run alone (memory). Write lines the way people talk: exclamation marks, short reactions ("And oh my god"), questions.
Measured: quality 3.3-3.5 (Liam 3.42), words 100%, pitch about 133 (Liam 119).

# NEW FREE CANDIDATES SENT 1 Jan 2027: "Free voice A / B / C" (owner has not chosen yet; use none before he does)
A and B: Chatterbox (MIT), built-in voice, tts/say_cb.py. C: Qwen3-TTS 1.7B CustomVoice (Apache-2.0), speaker Aiden, pip qwen-tts, 5 s of work per second of voice, instruct "Hyped viral video narrator. Speak quickly with high energy, sharp clear words, big emphasis on the surprising words.", seed 11.
Same lines, measured: Liam 120 Hz, pitch movement 10.7 semitones, clarity -10.6 dB | A 144, 14.2, -9.4 | B 128, 14.5, -9.1 (closest, most words recognised) | C 154, 15.0, -13.1. Nobody here can hear.
Polish (ffmpeg -af): silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-38dB:stop_silence=0.22,highpass=f=70,atempo=T,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=4,highshelf=f=7000:g=3,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=7     T = 1.0 (A), 1.06 (B), 1.14 (C)

# ALL THREE NEW VOICES REJECTED BY THE OWNER (1 Jan 2027). He wants only Liam, the ep2 narrator. See the top of STATUS2.md. Everything below is history.

# THREE NEW VOICES, WAITING FOR THE OWNER'S CHOICE (1 Jan 2027). Do not upload a video before he picked one.
The old calm voice ("seed 7, calm confident low-mid") was REJECTED by the owner on 31 Dec 2026: not crisp, no enthusiasm. Never use it again.
All new ones are designed from text with VoxCPM2 (Apache-2.0), nobody is copied. Files: curl -o voices.tar https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/wip-voices/voices_tar.mp4 ; tar xf voices.tar
| name for the owner | reference file | description used | seed | measured (pitch, speed, clarity 2-8 kHz against all) |
|---|---|---|---|---|
| Voice 1 | s_b.wav | An American male narrator in his twenties, high energy, hyped and dramatic, crisp articulation, smiling voice, fast and lively, clean professional studio recording | 8 | 186 Hz, 4.0 words/s, -9.5 dB |
| Voice 2 | s_d.wav | Energetic male movie trailer style storyteller, American, about 28, warm but bright voice, intense, urgent, fast, sharp crisp diction, studio quality | 10 | 198 Hz, 3.9 words/s, -7.0 dB |
| Voice 3 | s_e.wav | Cheerful confident American guy, 24, viral video narrator, enthusiastic and playful, strong emphasis on key words, quick rhythm, crisp bright sound | 11 | 215 Hz, 4.2 words/s, -13.8 dB |
Rejected one for comparison: 132 Hz, 3.4 words/s, -17.0 dB. ep2 narrator (Liam): 120 Hz, -10.6 dB. These are measurements, nobody has listened.
ref_text of all three: "My level was zero. Everyone laughed at me! In this world, everyone has a number over their head. The higher your number, the stronger you are. Then a monster came out, and it ran straight at me!"
Polish after joining the pieces (ffmpeg -af), then voice.py ... auto:
silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-38dB:stop_silence=0.4,highpass=f=75,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1:g=3.5,highshelf=f=8500:g=3,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=3,alimiter=limit=0.9
Voice 2 is already bright: use the 3600 Hz and 8500 Hz boosts at half strength for it.
Check a take: python3 tts/check_voice.py FILE.wav (pitch, speed, clarity; set T to the spoken text for the word check).
ep3 is completely recorded with Voice 1 (full_b.wav) and Voice 2 (full_d.wav), polished and joined, in voices.tar. Raw speed of the work: 33 s per second of voice.
In the commands below use the chosen s_X.wav as ref and the ref_text above (the old voice_ref.mp4 is the rejected voice).

# VOICE: the free narrator (since 31 Dec 2026)
Model VoxCPM2 (openbmb, Apache-2.0: commercial use allowed, checked on its Hugging Face page). The narrator was DESIGNED from a text description, he is not a copy of any person:
"(A young American man, about 22, natural storyteller, calm confident low-mid voice, slightly fast, dry humor, close microphone)", seed 7. Never clone a real person, another channel or ElevenLabs.
The owner has not judged this voice yet (sample sent 31 Dec). If he writes that he dislikes it, design a new one: change the description, 3 versions, let him choose.

## Every night (from the repo root; fresh machine). D = a scratch folder
1. Install and download (about 8 minutes, 5 GB, can run next to other work):
   python3 -m venv $D/venv && $D/venv/bin/pip install -q voxcpm soundfile
   mkdir -p $D/hf; for f in config.json special_tokens_map.json tokenization_voxcpm2.py tokenizer.json tokenizer_config.json audiovae.pth model.safetensors; do curl -sSL -C - --retry 3 --retry-delay 20 -o $D/hf/$f https://huggingface.co/openbmb/VoxCPM2/resolve/main/$f; done
   curl -sSfL -o $D/ref.wav https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/voice-ref/voice_ref.mp4      (it is a wav)
2. Jobs file: 4-6 pieces of 40-60 words, cut at a change of scene: [{"out":"$D/v0.wav","text":"...","ref":"$D/ref.wav","ref_text":"In this world, everyone gets one power on their eighteenth birthday. Then it was my turn.","seed":7}, ...]
3. $D/venv/bin/python huss/tts/say.py $D/hf jobs.json     (nohup in the background and look every few minutes)
   About 28 seconds of work per second of voice: 240 words = 35-40 minutes. Finished pieces are skipped when it is started again.
   RUN IT ALONE. It needs about 5 of the 8 GB. Chrome (film.py) or sound.py next to it got it killed three times. Write script, cues and shots meanwhile, look at pictures afterwards.
4. Join: ffmpeg -i v0.wav -i v1.wav ... -filter_complex "[0][1]...concat=n=N:v=0:a=1" epN/raw.wav0 ; then cd huss; python3 voice.py epN epN/script.json RAW auto
   Silence after each line: epN/gaps.json {"line id": seconds, "_end": seconds after the last line}.
5. Check: every word recognised, no word cut, pitch about 135 Hz. A bad piece: other seed, only that piece.
