# HUSS stories - shared contract (read fully before writing code)
Format: vertical 1080x1920, 30 fps YouTube Short, ~65 s, a new shot every 1-2 s. Real 3D blocky toy people (three.js in headless Chrome, software rendering, NO GPU).
Look target: the TOP "In this town / huss huss huss" videos, but better: smooth rounded blocks, soft toy-plastic shine, movie lighting, bold cheerful colour, big readable faces.
Original designs only: never a Roblox logo, name, exact avatar or any existing character.
Story: script_part1.json (hero = palace door guard knight, narrator deadpan first person).

## Units and axes
y up, ground y=0, characters face +z (toward camera). A grown character is ~5 units tall (legs 1.6, torso 1.8, head 1.5). 1 unit ~ 35 cm.

## Performance (hard rule)
Software rendering: whole visible scene < 350 meshes and < 120k triangles. Merge static geometry (BufferGeometryUtils.mergeGeometries) per material. Use MeshStandardMaterial (no Physical, no transmission). No extra lights in sets/props: use emissive materials for flames/windows; lights are owned by core.js. Crowds/repeats: InstancedMesh or merged.

## Modules (ES modules, importmap gives 'three' and 'three/addons/')
All in huss/. Each exports plain functions; no globals, no Math.random without a seeded rng, NO time-dependent state: animation is always a pure function of t passed in.
util.js (exists): rb(w,h,d,r=.12,seg=3) rounded box geometry; mat(color,{rough,metal,emissive,ei,map}) cached MeshStandardMaterial; mesh(geo,material,x,y,z,parent) with cast+receive shadow; canvasTex(w,h,draw,repeatX,repeatY); rng(seed); clamp,lerp,ease,spring.
cast.js: export function makeCast() -> {knight,princess,prince,king,baker,neighbor,wife,grandpa,guy,towns:[8 varied]}; each is an object:
  {root:Group, hips, torso, head, armL, armR, foreL, foreR, handL, handR, legL, legR, shinL, shinR, face, reset()}
  arms pivot at shoulder, hang straight down at rotation 0; rotation.x negative = swings forward/up; foreL/R pivot at elbow; legs pivot at hip, shins at knee. handL/R are empty Groups at the palm for attaching props. armL is at x>0 side (character's own left), armR at x<0.
  reset() puts every joint, position, scale, visibility back to the standing rest pose.
  face.set({mouth:0..1 open, smile:-1..1, blink:0..1, gazeX:-1..1, gazeY:-1..1, brow:-1 (angry)..0..1 (sad/raised), tears:0..1, blush:0..1, eyes:'normal'|'wide'|'happy'|'closed'|'flat'}) redraws a canvas texture ONLY when values changed.
  Eyes: big, clean, cute, perfectly symmetric, both looking the same way, with a highlight; must look right from every angle. Deadpan is the knight's default.
  knight extra: visor (Group that rotates: visor.rotation.x=0 closed over the face with an eye slit, about -1.9 = open on top of the helmet), setTear(0..1) = a shiny tear running out of the closed visor slit.
sets.js: export function makeSets() -> {door, town, yard, arena, hall, sky(kind)}; each {root:Group, ...named anchors as Vector3/Groups}
  door: night palace corridor/porch, stone wall, torches, red carpet, one big arched wooden door; door.leaf = Group of the removable door leaf (origin at its centre, with handle and a gold heart sign that says PRINCESS) so the knight can carry it; doorway shows warm pink room light behind.
  town: cosy medieval village street, day, castle on hill behind. yard: castle courtyard with grass + cobble, open space for lifting things, castle wall behind (works day and night). arena: festival ground, wooden stage at origin (top y=0.6), bunting, crowd stands, throne at side, castle behind. hall: wedding hall, tall stained windows, aisle carpet along z, flower arch at the far end (z=-8), benches.
  sky(kind) -> big gradient dome/plane Mesh for 'day','sunset','night' (stars, big moon).
props.js: export function makeProps() -> each a Group with origin at its bottom centre: bread, bigBarbell (origin centre), cow, cowHouse, bathroom (little stone tower-room with bathtub, open front so the king is visible inside, `seat` anchor), whiteHorse, cake, cakeSlice (with `note` Group inside), note (paper, setText(str)), crown, bed, bouquet, ringBox, throne, cup, castleMini (whole castle, ~14 units wide, on a chunk of ground, liftable). Animals have `legs`,`head` groups for animation.
