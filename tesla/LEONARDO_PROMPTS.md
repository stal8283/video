# Nikola Tesla short: voiceover settings + Leonardo prompts

## 1. Voiceover (ElevenLabs website)

| Setting | Value |
|---|---|
| Voice | **Liam** (Energetic, Social Media Creator) |
| Model | **Eleven Multilingual v2** |
| Speed | **1.20** |
| Stability | **35%** |
| Similarity | **80%** |
| Style exaggeration | **45%** |
| Speaker boost | **On** |

Paste the script exactly as written, line breaks included. Re-roll a take if "Tesla", "Edison" or "thirty-three twenty-seven" sounds off. I'll speed it up and time everything to it.

```
Ten weird things you didn't know about Nikola Tesla.
Number ten. Legend says he was born at exactly midnight, during a lightning storm.
Number nine. He was obsessed with the number three. He would walk around a building three times before going inside.
Number eight. At dinner, he demanded exactly eighteen napkins, and polished every fork and plate himself.
Number seven. He claimed he only slept two hours a night.
Number six. He hated pearls so much, he refused to talk to women who wore them.
But it gets even weirder.
Number five. Edison promised him fifty thousand dollars to fix his machines. When Tesla did it, Edison said it was just a joke.
Number four. He claimed a tiny machine he built almost shook his whole building apart, like an earthquake.
Number three. He believed he was getting radio signals from Mars.
Number two. He tore up a contract worth millions, and died broke in hotel room thirty-three twenty-seven.
But the weirdest part of all?
Number one. He fell in love with a pigeon, and said he loved her the way a man loves a woman.
```

---

## 2. Leonardo settings

- **Model and format:** Lucid Realism (or Phoenix), Cinematic / None style, ratio **9:16**, 1 image per prompt, Ultra/Alchemy off.
- **Naming:** name files by code (`T1`, `S2a`, `B4`…) or keep this order.
- **Characters and props:** full body in frame, plain bright green background, no green clothing.

### The hero rule (most important)

This video follows the Picasso / Van Gogh format: **Tesla is in almost every shot.** For him to look like the same man in every pose, **start every T prompt with exactly this description**:

> `full body photo of Nikola Tesla in the 1890s, a very tall thin man, black hair parted in the middle and slicked back, thin black moustache, black three-piece suit, white high wing collar shirt, black bow tie, polished black shoes,`

Then add the pose text below. End **every character and prop prompt** with:

> `, entire body visible from head to feet, isolated on a plain solid bright green background, even studio lighting, photorealistic, sharp focus`

## Tesla poses (T1–T17)

Poses marked **side view** or **back view** matter: they get the new profile and back-of-head cartoon faces.

| Code | Pose (add after the hero description) |
|---|---|
| **T1** | standing straight facing the camera, arms relaxed at his sides |
| **T2** | walking toward the camera mid-stride, facing the camera |
| **T3** | **back view**, standing with his back to the camera, facing away |
| **T4** | **side view in profile facing right**, standing straight |
| **T5** | **side view in profile facing right**, walking mid-stride |
| **T6** | sitting on a chair facing the camera, polishing a silver fork with a white napkin |
| **T7** | lying asleep on his back on a bed, seen from directly above, hands folded on his chest *(use a plain green floor for the background)* |
| **T8** | standing facing the camera with both hands on his head, shocked |
| **T9** | standing facing the camera with arms crossed, annoyed |
| **T10** | standing facing the camera, pointing straight at the camera with one finger |
| **T11** | standing facing the camera, holding a small brass mechanical device with both hands |
| **T12** | standing facing the camera, holding an old fashioned headphone against one ear, listening intently |
| **T13** | standing facing the camera, tearing a paper document in half with both hands |
| **T14** | standing facing the camera, holding up one hand in a stop gesture, turning his head away |
| **T15** | falling backwards with arms flailing, off balance |
| **T16** | **old Tesla aged 80**, white hair parted in the middle, thin white moustache, same black suit, sitting on a wooden bench facing the camera |
| **T17** | **old Tesla aged 80**, white hair parted in the middle, thin white moustache, same black suit, standing facing the camera gently holding a white pigeon against his chest with both hands, smiling |

## Side characters

**S1: the "Like & Subscribe" man** (appears in the background of many shots)
> full body photo of a short bald old man with a round belly, brown tweed coat, holding up a blank wooden sign with both hands in front of his chest, facing the camera

**S2a: Thomas Edison, smug**
> full body photo of Thomas Edison in the 1880s, middle-aged man, short grey-white hair, dark suit with waistcoat and bow tie, standing facing the camera with hands on his hips, smug

**S2b: Thomas Edison, laughing**
> full body photo of Thomas Edison in the 1880s, middle-aged man, short grey-white hair, dark suit with waistcoat and bow tie, laughing hard and pointing forward, facing the camera

**S3: woman wearing pearls**
> full body photo of an elegant woman in the 1890s, dark hair in an updo, long cream satin evening dress, a long pearl necklace, standing facing the camera

**S4: waiter with napkins**
> full body photo of a waiter in the 1890s, black waistcoat, white shirt, black bow tie, white apron, carrying a tall stack of white folded napkins, facing the camera

**S5: midwife holding a newborn**
> full body photo of a village midwife in the 1850s, plain long brown dress and white headscarf, holding a newborn wrapped in a white blanket in her arms, facing the camera

**S6: George Westinghouse**
> full body photo of George Westinghouse in the 1890s, heavy-set man, big grey walrus moustache, dark suit, holding a paper contract, facing the camera

## Props (on green)

| Code | Prompt |
|---|---|
| **P1** | a white pigeon flying with wings spread, side view |
| **P2** | a white pigeon standing, side view |
| **P3** | a tall stack of white folded cloth napkins |
| **P4** | a long pearl necklace laid out |
| **P5** | an 1890s brass radio receiver with dials and wires |

## First-person shots

**I1** (dinner table background, not green):
> first person point of view looking down at two hands polishing a silver fork with a white napkin over an elegant 1890s dinner table with plates and silverware, photorealistic, cinematic

## Backgrounds

Add to the end of **every background prompt**:
> `, no people, empty scene, photorealistic, cinematic, 35mm film, high detail`

| Code | Prompt |
|---|---|
| **B1** | Tesla's 1890s laboratory with a giant Tesla coil shooting purple electric sparks, brick walls, wooden floor |
| **B2** | a small 1850s stone village house at midnight during a violent thunderstorm, lightning bolts in the sky, rain |
| **B3** | a busy 1890s New York street in front of the entrance of a grand stone building, eye level, daytime |
| **B4** | an elegant 1890s hotel restaurant dining room with white tablecloths, crystal chandeliers, silverware |
| **B5** | a dark 1890s bedroom at night, single bed, moonlight through the window, clock on the wall |
| **B6** | an elegant 1890s ballroom party with chandeliers, gold decorations, champagne glasses on tables |
| **B7** | Thomas Edison's 1880s workshop with dynamos, light bulbs, workbenches and machines |
| **B8** | the inside of an 1890s New York laboratory room with cracked walls and falling plaster, dust in the air, damaged |
| **B9** | an 1899 wooden laboratory tower in Colorado Springs at night under a starry sky with a bright red planet Mars visible |
| **B10** | an elegant 1890s office with a big wooden desk and papers |
| **B11** | a small dim 1940s hotel room in New York, single bed, window with a view of skyscrapers at night |
| **B12** | Bryant Park in New York in the 1930s, park benches, trees, pigeons on the ground, daytime |
| **B13** | a 1940s hotel corridor with a wooden door with a blank brass number plate |

---

**Minimum if tokens run out:**
- **Tesla:** T1, T2, T3, T4, T6, T8, T10, T11, T12, T13, T17
- **Others:** S1, S2b, S3, P1
- **Backgrounds:** B1, B2, B3, B4, B6, B9, B11, B12
