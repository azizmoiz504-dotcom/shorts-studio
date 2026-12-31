# REJECTED BY THE OWNER on 31 Dec 2026 (not crisp, no enthusiasm). Do not use this voice for a video.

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
