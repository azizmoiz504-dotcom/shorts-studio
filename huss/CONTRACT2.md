# STYLE 2 "real block people" - contract for ep2 and later (replaces the toy look of cast.js / sets.js)
Owner's target (he loves it): cinematic fantasy story videos made in a block-world engine. What they look like:
- Classic square block body: torso 2 wide x 2 high x 1 deep, arms 1x2x1, legs 1x2x1, all plain sharp-ish blocks with tiny bevel (.04), arms touch the torso, no necks, hands are simply the end of the arm in skin colour. Head: small rounded cylinder-block about 1.2 wide x 1.2 high x 1.2 deep sitting on the torso. Total height about 5.3. NO elbows and knees visible (single-piece limbs, pivot at shoulder / hip).
- Clothes are painted textures on the blocks (canvas textures 512+ per body part, high detail): folds, seams, stitches, leather straps, embroidered trims, belts, buttons, shading in the corners, fabric noise. Dark, realistic, rich, not candy coloured, not shiny (roughness .75-.95). Extra 3D parts only as accessories: hair, cloaks, collars, shoulder pads, belts, swords.
- Hair is the star: messy layered anime hair made of 40-90 pointed curved strands in 2-3 tones, fringe over the forehead, volume.
- Faces are SIMPLE flat drawings straight on the head: small black oval or half-lidded eyes, thin brows, small mouth. Reaction faces are comic: white round eyes with tiny dots, open mouth, sweat drop, big grin with teeth, > < eyes, smirk.
- World: semi-realistic stylised: painterly leafy trees, textured ground with grass blades, stone, wood beams, glowing windows, volumetric light, warm candle light indoors, blue moonlight outdoors, mist, floating particles. Never pastel, never toy plastic.
Original designs only: no logos, no brand names, no copies of the reference characters.
Story: ep2/script.json.
## Rules
Same as CONTRACT.md: three.js in software rendering, no GPU. util.js helpers. Visible scene < 250 meshes, < 150k triangles. MeshStandardMaterial only. No lights inside modules (core.js owns them); flames/windows emissive. Everything a pure function of t.
