# How to make one HUSS story
Owner's taste: like instagram goon.shorts (smooth 3D, blurred background, big faces, CAPITAL captions) and cahyawihardja "They Thought My Magic Was Weak" (underdog, hidden power, glowing effects). He hates: AI-sounding voices, flat cartoons, confusing stories. Clean jokes only.
1. Script: huss/STORIES.md (ranked, ready) or a new one with its rules: one mad rule in the first line, "except me", chant within 5 s, short flat sentences, a real twist. Save as huss/epN/script.json [{id,say}]; chant ids are h1,h2,...
2. Voice: ElevenLabs, voice Adam (pNInz6obpgDQGcFmaJgB), eleven_v4, one take, tag [deadpan, fast]; free plan only (10,000 credits a month, about 1,500 per story). Chant is a separate take: "Huss, huss, huss! Huss, huss, huss!" with no tags. Needs elevenlabsusercontent.com to be allowed for downloads.
   python3 voice.py epN script.json RAW.mp3 1.35 HUSS.mp3  (EST instead of RAW.mp3 gives estimated times for tests)
   Chant rhythm measured on the original: onsets 0 .215 .415 1.0 1.21 1.41 s, each .19 s, breathy, no pitch.
3. Shots: epN/shots.js, one function per line id (see ep1). Parts: cast.js, sets.js, props.js, fx.js, core.js (light, blur, captions). Contract in CONTRACT.md.
4. Look: python3 -m http.server 8123 in the repo root; python3 film.py epN sheet t0,t1,.. OUT.jpg cols width scale. Look at the start and end of every shot, fix, look again.
5. Sound: from sound import make; make(times, words, end, 'mix.wav', voice_wav='epN/voice.wav')
6. Render: python3 film.py epN part f0 f1 OUT.mp4 (about 1.3-1.8 s a frame, do it in pieces under 9 minutes), join with ffmpeg concat -c copy, add mix.wav.
