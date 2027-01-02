export type PromptCategory =
  | 'All'
  | 'Video & Reels'
  | 'Long-Form Video'
  | 'Image Prompts'
  | 'Commercials & Ads'
  | '3D & Animation';

export interface PromptItem {
  id: string;
  title: string;
  category: Exclude<PromptCategory, 'All'>;
  modelTag: string;
  aspectRatio?: string;
  previewImage: string;
  videoUrl?: string;
  shortSummary: string;
  promptText: string;
  proTip: string;
  relatedLinkLabel?: string;
  relatedLinkHref?: string;
  featured?: boolean;
}

export const PROMPT_ITEMS: PromptItem[] = [
  {
    id: 'slide-to-answer-inside-bag-london-pov-portrait',
    title: 'Slide to Answer — 3:4 Inside-the-Bag London Street POV Portrait',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '3:4 · iOS Incoming Call POV',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img20.jpg',
    shortSummary:
      'Viral 3:4 point-of-view portrait looking up from inside a grey fleece-lined zippered bag as the subject reaches down toward the camera with chunky silver rings, overlaid with a crisp frosted-glass iOS "slide to answer" incoming call interface against a sunlit London townhouse.',
    featured: true,
    proTip:
      'Attach your own portrait as a face reference and swap the London townhouse background for a Mumbai cafe, Paris balcony, or Tokyo crosswalk while keeping "fleece-lined bag framing every edge, foreshortened fingers, frosted-glass iOS slide to answer UI" for instant scroll-stopping realism.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `Use my uploaded photo as the face reference. 3:4 vertical. Point-of-view shot from inside a grey fleece-lined bag looking up. The soft fuzzy lining frames every edge of the image. The person in reference, keeping her exact face, hairstyle and identity, reaches down into the bag toward the camera, her fingers foreshortened in the foreground and stacked with chunky silver rings. She wears a black ribbed beanie, black oval sunglasses, a navy blazer and a blue-and-white striped shirt: a white London townhouse with a dark grey-green front door numbered 27, black iron railings and a small olive tree. Overlaid iOS incoming call interface in white system font: a "Message" button on the left and a "Voicemail" button on the right as frosted round icons, and at the bottom a frosted glass pill slider reading "slide to answer" with a white circle holding a green phone icon. Natural daylight, candid street-style fashion photography, realistic skin texture.
Make it realistic
Improve its colour grading`,
  },
  {
    id: 'sunlit-park-candid-natural-smartphone-portrait',
    title: 'Sunlit Park Candid — 4:5 Natural Smartphone Lifestyle Portrait',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '4:5 · Natural Smartphone Candid',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img19.jpg',
    shortSummary:
      'Ultra-natural 4:5 sunny-afternoon urban park lifestyle portrait featuring warm tree-filtered sunlight, subtle corner lens flare, earthy olive-and-burgundy styling, authentic smartphone optics, and gentle vintage film grain.',
    featured: true,
    proTip:
      'Attach your own portrait as a face reference and keep "natural smartphone photography, wispy face-framing strands, gentle vintage film grain, muted earthy color palette" to avoid glossy studio-AI skin.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `A photorealistic candid outdoor portrait of a young woman standing in a peaceful urban park on a sunny afternoon. She has long dark-brown hair styled in a loose low ponytail, with wispy face-framing strands gently falling across her face. She gazes softly toward the side with a calm, thoughtful expression.
She wears an olive-green cardigan over a delicate white textured ruffle camisole, paired with a long dark-green skirt. A deep burgundy-red shoulder bag hangs naturally at her side. One hand rests gently near her neck while the other is relaxed in front of her.
She stands beside a paved walkway surrounded by green grass, mature leafy trees, and subtle urban buildings in the background. Strong sunlight filters through the trees, creating beautiful highlights in her hair, soft shadows, and a subtle lens flare in the upper corner.
Natural smartphone photography, candid lifestyle aesthetic, warm sunlight, realistic skin texture, detailed hair strands, authentic fabric textures, soft atmospheric contrast, gentle vintage film grain, muted earthy color palette, shallow depth of field, cinematic natural lighting, peaceful summer mood, highly photorealistic, vertical 4:5 composition.`,
  },
  {
    id: 'crimson-drapery-theatrical-fashion-editorial-portrait',
    title: 'Crimson Drapery — 85mm Theatrical Fashion Editorial Portrait',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '3:4 · 85mm Studio Editorial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img18.jpg',
    shortSummary:
      'High-fashion photorealistic 3:4 studio portrait in a sculptural translucent crimson draped garment against layered velvet theatrical curtains, sculpted with a warm 3200K upper front-left softbox key and shallow 85mm depth of field.',
    featured: true,
    proTip:
      'Attach your own portrait photo as a face reference and swap "crimson / scarlet" for emerald velvet, royal navy silk, or warm ivory organza while keeping the 3200K upper front-left softbox key and 85mm slightly low-angle framing.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `A poised woman in a sculptural translucent red draped garment grips a gathered curtain above her head while her other hand secures the fabric across her torso, creating an elegant diagonal composition. A warm directional key light from the upper front-left models her face, shoulders, and arms with soft chiaroscuro, revealing smooth skin, glossy red lipstick, and subtle specular highlights along the cheekbones. The satin-like crimson textile forms deep vertical folds and catches gradients of scarlet and near-black, merging with matching theatrical curtains in the background. Tight framing isolates her against the layered drapery, while shallow depth of field preserves facial detail and gently softens the peripheral folds.

* **Style:** Photorealistic fashion editorial portrait, cinematic
* **Key elements:** Woman, red drapery, satin folds, theatrical curtain, makeup
* **Lighting:** Warm softbox key from upper front-left, red ambient fill, approximately 3200K
* **Camera:** Tight medium portrait, 85mm lens, slightly low angle`,
  },
  {
    id: 'day-in-japan-handheld-pov-memory-film',
    title: 'A Day in Japan — 30s Ultra-Realistic Handheld POV Memory Film',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance / Kling',
    aspectRatio: '9:16 · 30s POV Short Film',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23.mp4',
    shortSummary:
      'Intimate 30-second 9:16 live-action POV memory film following one Japanese woman across a golden countryside train platform, ramen shop, cozy manga bookstore, Nara deer encounter, sunset run, and glowing Tokyo night streets with Japanese-indie scoring.',
    featured: true,
    proTip:
      'Lock a single reference portrait for the subject and specify "18–24mm handheld POV, 24fps motion blur, autofocus breathing, no beauty filter" to preserve natural skin texture and eliminate face drift across rapid location cuts.',
    relatedLinkLabel: 'Open 4K Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Create a 30s, 9:16 ultra-realistic live-action POV film following the same cute young Japanese woman through one unforgettable day in Japan. Keep her exact identity consistent throughout. Show quick, natural moments: meeting at a countryside train platform, her pulling the cameraman by the hand through golden fields, playful train/station moments, steaming ramen, browsing manga in a cozy bookstore, quietly reading, feeding a deer, running together at sunset, then exploring glowing Japanese streets at night before returning to a beautiful golden countryside finale.

Make it feel like real memories filmed by the person spending the day with her, not staged shots. Natural laughter, eye contact, windblown hair, imperfect handheld movement, realistic running and hand interactions, real pedestrians and environments. Use intimate 18–24mm POV shots mixed with natural close-ups, 24fps motion blur, subtle autofocus breathing and organic film grain. Dreamy Japanese-film grading: creamy natural skin, warm golden backlight, muted greens, soft highlights, slightly faded blacks and rich but restrained night colors. No beauty filter, plastic skin, face drift, warped hands, CGI or visible AI artifacts.

No narration. Use authentic train sounds, footsteps, wind, ramen-shop ambience, page turns, deer sounds and nighttime street ambience beneath an original nostalgic Japanese-indie score with soft guitar, piano and light percussion, building warmly toward the sunset ending.`,
  },
  {
    id: 'photo-to-illustration-cozy-reading-memory-card',
    title: 'Quiet Afternoon — 50/50 Real Photo + Storybook Illustration Memory Card',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '3:4 · Split Memory Card',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img17.jpg',
    shortSummary:
      'Collectible vertical 3:4 split memory card pairing a natural-light weekend reading photograph on top with a nostalgic hand-drawn pastel illustration on cream cotton paper below and vintage serif poetry.',
    featured: true,
    proTip:
      'Upload your own candid photo (coffee date, travel window, or cozy reading nook) as an image reference and swap the [Scene Setup] description to turn any personal moment into a matching Photo + Storybook Illustration postcard.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `[Scene Setup] Vertical 3:4 "Real-life Photo + Minimalist Illustration" memory card. Scene: A reading corner in a living room on a weekend afternoon. A person is curled up on a beige sofa, covered by a knitted blanket and reading a book. Beside them, a wooden side table holds a cup of hot tea, a pair of glasses, and a plate of small cookies. A floor lamp is illuminated, and outside the window, it is a soft, overcast day.

[Layout]
- Divided into two equal 50% horizontal sections.
- Top section: Realistic photographic quality, naturally cropped, preserving the soft indoor ambient light with subtle color grading.
- Bottom section: A cream-white handmade paper background. The illustration is centered horizontally, occupying 63–67% of the width, with generous negative space.

[Illustration Style]
- Whimsical, "creamy" editorial style: Rounded, soft geometric color blocks combined with delicate hand-drawn lines, possessing a charming, slightly imperfect, artisanal quality.
- The aesthetic is soft, clean, and tranquil—minimalist in approach, avoiding realistic rendering.
- Lines may have a slight, intentional wobble; the figure is defined by their silhouette, posture, the blanket, and their hairstyle, with facial features simplified.

[Color Palette]
- Creamy, candy-inspired tones: milky apricot, oatmeal beige, peach pink, misty gray-blue, and warm yellow—characterized by low saturation and high brightness.
- Flat color fills with soft, clear layering; no gradients, highlights, or 3D effects.

[Texture]
- Crayon and pastel-like textures: visible paper grain, fine speckling, uneven pigment application, and worn edges.
- Evokes a page from a warm, vintage children’s book—soft, nostalgic, and collectible.

[Typography]
- Two short lines of English text positioned directly below the illustration, reflecting themes of leisure, afternoon, or solitude. Set in a small, vintage-style serif font, left-aligned; if the text cannot be rendered clearly, leave the space blank. No other readable text.

[Negative Constraints]
Do not add or remove primary subjects; avoid realism, watercolor, anime, manga, vector clip art, oil painting, heavy impasto, 3D, logos, watermarks, black borders, UI elements, or extraneous decorations.`,
  },
  {
    id: 'skyline-sunglasses-low-angle-street-editorial',
    title: 'Skyline Forced-Perspective — Low-Angle Street-Fashion Editorial',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '2:3 · Wide-Angle Street Editorial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img16.jpg',
    shortSummary:
      'Ultra-realistic extreme low-angle street-fashion editorial photograph in a glass-skyscraper urban plaza—featuring a confident crouch, oversized forced-perspective foreground sunglasses reflecting the skyline, and crisp daylight street styling.',
    featured: true,
    proTip:
      'Attach your own portrait photo as a face reference and add "holding oversized black sunglasses right in front of the lens with skyscraper reflections in the lenses" to lock in the exact forced-perspective framing.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `Ultra-realistic street-fashion editorial photograph captured from an extreme low-angle perspective in a futuristic urban plaza surrounded by modern glass skyscrapers. A stylish young woman with naturally curly hair crouches confidently near the camera, creating a bold and dynamic composition.`,
  },
  {
    id: 'leave-a-blank-tactile-editorial-poster',
    title: 'Leave a Blank — Tactile Paper Cutout & Morning Light Editorial Poster',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '4:5 · Tactile Editorial Poster',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img15.png',
    shortSummary:
      'Agency-grade 4:5 physical flat-lay poster featuring a cream-paper schedule calendar laid over a pale lilac quilt, with one square physically cut out to reveal warm ivory stitching crossed by a diagonal shaft of morning light.',
    featured: true,
    proTip:
      'Keep the busy calendar marks explicitly "nonverbal" (abstract pencil strokes & tiny coral marks) so the typography ("LEAVE A BLANK" / "REST BELONGS IN YOUR DAY.") stays razor-clean and instantly legible even at thumbnail size.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `Create one vertical 4:5 English-language poster about making room for rest. Build the artwork as a physical flat lay. Use a large cream-paper calendar laid over a pale lilac quilt, with one square cut out to reveal the fabric underneath.

Photograph directly overhead. Give the calendar a simple, recognizable grid printed in fine graphite lines. Fill several cells with abstract pencil strokes, strike-throughs, and tiny coral marks that suggest a busy schedule. Keep those marks nonverbal. Place the cutout slightly below center. Give it an almost perfect square shape with one soft fiber sticking out along the lower edge.

Through the opening, show a single rounded ridge in the quilt and a short row of delicate ivory stitches. Let the closest edge of the calendar cast a soft shadow inside the square. Use one diagonal patch of morning light to cross the cutout and catch the cream paper grain. Keep the surrounding paper cool enough that the lilac fabric feels especially warm and inviting. Use pale linen, graphite, lilac, and small coral accents.

Place “LEAVE A BLANK” across the upper margin in a large, gently condensed charcoal serif. Give the lines plenty of breathing room near the crowded calendar. Set the second sentence below the grid in a smaller, quietly weighted sans serif.

Render only this exact copy:
LEAVE A BLANK
REST BELONGS IN YOUR DAY.

Present the finished poster edge to edge. At thumbnail size, make the one soft square immediately distinguishable from the printed calendar.`,
  },
  {
    id: 'midnight-muse-dark-studio-editorial-magazine-template',
    title: 'Midnight Muse — Customizable Luxury Dark Studio Magazine Cover Template',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '4:5 · 8K Editorial Template',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img14.jpg',
    shortSummary:
      'Reusable high-fashion editorial portrait master template featuring dramatic warm directional key lighting, rich velvet blacks, negative-space luxury magazine serif typography ("MIDNIGHT MUSE"), and modular [Bracket] variables for any gender, outfit, lens, or mood.',
    featured: true,
    proTip:
      'Replace the [Bracket] placeholders (or attach your own reference portrait and tell the model to auto-fill the facial variables while setting [Outfit] = off-shoulder black velvet gown, [Main Title] = MIDNIGHT MUSE, [Tagline] = Quiet confidence. Timeless elegance., [Lens] = 85mm f/1.4).',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `Create an ultra-realistic, high-fashion editorial portrait of a [Gender] in their [Age Range], photographed in a luxurious dark cinematic studio.
The subject has [Facial Style], [Skin Tone], expressive [Eye Color] eyes, and [Hair Style Color]. Keep the face natural, premium, realistic, and highly photogenic with visible skin texture, realistic pores, fine hair strands, and no plastic or over-retouched appearance.
Wardrobe: [Outfit] in [Color], styled in a sophisticated luxury-fashion aesthetic. The clothing should feature premium fabric texture such as [Fabric], elegant tailoring, subtle folds, and refined details. Add [Accessories] for a polished editorial look.
Pose the subject in a [Pose] position with effortless confidence. Their body is slightly angled away from the camera while the face turns toward [Camera Side Light Off-Camera]. Expression should feel [Expression], creating a strong fashion-campaign presence.
Use dramatic cinematic lighting with one warm directional key light coming from [Lighting Direction], illuminating only the face, shoulders, and selected fabric highlights. Add a very subtle [Cool Warm] rim light behind the subject for separation. Keep the background almost completely dark with deep shadows and a soft textured light gradient.
Composition should feel like a premium magazine cover. Place the model on the [Position] side of the frame and leave clean negative space on the opposite side for typography.
Add elegant minimal editorial text:
[Main Title]
[Tagline]
Use refined high-fashion serif typography in [Text Color], small and tasteful, aligned neatly within the negative space. Keep the text premium and minimal, never overpowering the subject.
Camera style: luxury editorial photography, [Lens] portrait lens, shallow depth of field, sharp focus on the eyes, natural facial details, cinematic contrast, rich blacks, controlled highlights, subtle film grain, high dynamic range, sophisticated color grading, photorealistic photography, 8K detail.
Mood: [Mood].
No extra props unless specified, no visible studio equipment, no watermark, no brand logos, no CGI look, no deformed hands, no distorted anatomy, no excessive skin smoothing, no cartoon effect.`,
  },
  {
    id: 'avant-garde-sculptural-mustard-teal-couture-portrait',
    title: 'Avant-Garde Sculptural Couture Gown — Mustard & Deep Teal Editorial Portrait',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '9:16 · 8K High-Fashion',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img13.jpg',
    shortSummary:
      'High-fashion 8K studio editorial portrait showcasing an avant-garde sculptural gown crafted from mustard-yellow pleated fabric with dark teal beaded trim and a dramatic spiraling fan collar against a moody deep-teal backdrop.',
    featured: true,
    proTip:
      'Attach your own portrait photo as a face reference to keep the exact sculptural mustard-and-teal pleated couture gown, graceful raised-arm pose, and warm cinematic studio rim lighting.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `High-fashion studio portrait of a woman wearing an avant-garde sculptural gown crafted from mustard-yellow pleated fabric with dark teal beaded textured trim. The dress features a fitted V-neck bodice extending into a dramatic, spiraling circular fan frame behind her like a giant ribbon floral sculpture. Her posture is graceful with one arm raised overhead and the other on her hip. Set against a moody, deep teal seamless studio background with warm cinematic lighting highlighting the fine ribbed fabric textures and deep shadows. Elegant, high-fashion editorial aesthetic, 8k resolution, ultra-detailed texture.`,
  },
  {
    id: 'bowers-wilkins-minimalist-luxury-headphone-poster',
    title: 'Bowers & Wilkins — Minimalist All-White Luxury Headphone Ad Poster',
    category: 'Image Prompts',
    modelTag: 'Nano Banana / Gemini',
    aspectRatio: '3:4 · Luxury Ad Poster',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img12.png',
    shortSummary:
      'High-key all-white luxury 3:4 advertising poster for Bowers & Wilkins wireless over-ear headphones—pairing soft diffused studio lighting, subtle concentric silver sound-wave rings, and razor-sharp editorial typography with a calm close-up portrait.',
    featured: true,
    proTip:
      'Attach your own reference portrait as [image1] to swap the model effortlessly while preserving the exact high-key white-on-white lighting separation, brushed-silver earcup detail, and exact poster typography.',
    relatedLinkLabel: 'Explore Image Studio',
    relatedLinkHref: '/image-studio',
    promptText: `Create a luxury vertical 3:4 advertising poster for Bowers & Wilkins wireless over-ear headphones, clean all-white minimalist concept.

BACKGROUND: Seamless pure white to soft ivory studio backdrop, lots of negative space, very subtle thin concentric sound-wave lines in pale silver around the headphones.

MODEL: Mizuki Tsukishiro [image1] , an original fictional 18-year-old Japanese woman: small symmetrical oval face, large dark-brown almond eyes with long curled lashes, slim high nose, full rose-pink lips, translucent porcelain skin with realistic pores, shoulder-length layered silky black-brown hair with wispy bangs, near-zero makeup, quiet dreamy aura.

SHOT & EXPRESSION: Extreme close-up, slight three-quarter angle. Eyes gently closed, enjoying the music, a soft warm smile, completely calm and peaceful. Fingertips lightly touching one earcup. A few fine strands of hair floating softly. White knit collar.

PRODUCT: Premium white over-ear headphones, soft leather cushions, brushed silver metal arms, elegant oval earcup. The near earcup is large, fully visible and razor sharp, with accurate proportions.

LIGHTING & STYLE: Soft high-key diffused light, gentle shadows that keep the white headphones clearly separated from the white background, warm natural skin tones, photorealistic, 85mm lens, airy, elegant, modern.

TEXT (spelled exactly, no other text):
- Top, large thin wide-spaced charcoal sans-serif: "HEAR EVERY DETAIL."
- Below it, small gray: "Pure sound. Pure calm."
- Bottom center, charcoal wordmark: "Bowers & Wilkins"
- Under it, small: "CRYSTAL CLEAR. MADE TO LAST."

AVOID: open eyes, wide grin, harsh shadows, overexposed skin, extra fingers, distorted headphones, clutter, misspelled text, watermark.`,
  },
  {
    id: 'bunnys-big-rescue-3d-animated-comedy-short',
    title: "The Bunny's Big Rescue — 28s Pixar-Style 3D Animated Comedy Short",
    category: '3D & Animation',
    modelTag: 'Tested on Kling',
    aspectRatio: '9:16 · 28s 3D Comedy',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip22.mp4',
    shortSummary:
      "Dialogue-free 28-second family-friendly 3D animated comedy short following Lulu the fluffy white bunny's chaotic leaf-boat rescue attempt of a golden duckling—who casually swims to shore by itself.",
    featured: true,
    proTip:
      'Tested on Kling. Explicitly specifying "No dialogue, no narration, no text on screen" + universal slapstick beats (0-4s hook, 4-9s puddle slip, 9-17s spinning leaf, 17-23s surprise, 23-28s funny ending) makes the Short globally viral across every language on YouTube Shorts and Reels.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `TITLE: THE BUNNY'S BIG RESCUE – A FUNNY SURPRISE

Create an EXACTLY 28-SECOND premium cinematic 3D animated comedy short for a children's YouTube Shorts channel.

FORMAT:
Vertical 9:16, 720p, one continuous 28-second video.

VISUAL STYLE:
Beautiful high-quality cinematic 3D cartoon animation, adorable expressive animal characters, realistic soft fur and feathers, bright magical forest, beautiful sunlight, detailed environments, natural water reflections, smooth realistic movements, vibrant colors, professional lighting, playful physical comedy, and polished family-friendly animation.

CHARACTERS:
Lulu is a tiny, adorable fluffy white bunny with big blue eyes, pink inner ears, round cheeks, and short paws.
The duckling is tiny and golden-yellow with orange feet, a small orange beak, and cute expressive eyes.
Keep both characters exactly identical throughout the entire video. Same appearance, proportions, colors, and environment.

STORYBOARD:

0–4 SECONDS — THE HOOK:
At a beautiful sparkling forest pond, a tiny yellow duckling happily floats toward the middle of the water. Lulu the white bunny notices the duckling and mistakenly thinks it needs rescuing. His eyes become enormous with exaggerated panic. He rushes toward the pond in a hilarious heroic pose.

4–9 SECONDS — FIRST FUNNY FAILURE:
Lulu quickly jumps across slippery stepping stones. Suddenly, his feet slip, and he lands bottom-first in a soft muddy puddle. Mud splashes around him like a silly crown. He freezes, blinks dramatically at the camera, and shakes himself.

9–17 SECONDS — THE CRAZY RESCUE:
Lulu discovers a giant floating green leaf. He proudly climbs aboard and starts paddling with a small twig. Suddenly, the leaf begins spinning uncontrollably in circles. Lulu's long ears fly outward. His eyes spin with dizziness. Fast playful music and hilarious cartoon sound effects.

17–23 SECONDS — THE BIG SURPRISE:
The spinning leaf finally reaches the duckling. Lulu stretches both paws forward in an exaggerated heroic rescue pose. Suddenly, the duckling casually swims past him and reaches the shore completely safely. Lulu freezes in total confusion.

23–28 SECONDS — HILARIOUS ENDING:
The duckling happily steps onto the shore. Lulu realizes the duckling never needed rescuing. His leaf spins one final time and gently throws him into soft reeds beside the duckling. The duckling pats Lulu's muddy head with one tiny wing. A little green leaf sticks to Lulu's nose. Lulu looks directly into the camera with a ridiculously embarrassed expression. Finish with a funny musical sting.

IMPORTANT ANIMATION RULES:
Create one coherent continuous story, not unrelated scenes.
Maintain perfect character consistency.
Use smooth cinematic camera movements, expressive close-ups, beautiful wide shots, and natural transitions.
Make the first 2 seconds extremely attention-grabbing.
Every few seconds must contain entertaining movement, visual comedy, or an amusing reaction.
Make the final surprise especially funny and memorable.

AUDIO:
No dialogue. No narration. No human voices. No spoken words. No singing. No subtitles. No text on screen.
Use only cheerful instrumental background music, natural forest ambience, and expressive cartoon sound effects.
Make the story universally understandable without language.
No violence, injuries, scary scenes, watermarks, distorted faces, extra limbs, character changes, or animation glitches.

FINAL OUTPUT:
The finished video must be EXACTLY 28 SECONDS LONG, in vertical 9:16 format, optimized for YouTube Shorts.
Deliver one complete, continuous 28-second animated story with a clear beginning, exciting middle, and hilarious ending.`,
  },
  {
    id: 'kuala-lumpur-web-swinging-golden-hour-action',
    title: 'Kuala Lumpur Web-Swinging Parkour — 15s Golden-Hour Action Sequence',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 15s Action Reel',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip21.mp4',
    shortSummary:
      '15-second continuous superhero web-swinging and wall-running sequence through Kuala Lumpur—skimming a Perodua Myvi on Petaling Street, banking 60° past Menara Maybank, sprinting through Jalan Raja Chulan traffic, and peaking in silhouette against Petronas Twin Towers & Merdeka 118 at sunset.',
    featured: true,
    proTip:
      'Using real hyper-local landmarks and vehicles (Jalan Sultan, Perodua Myvi, Menara Maybank, RapidKL buses, Petronas Twin Towers, Merdeka 118) paired with exact camera roll angles (40° bank, 60° roll) grounds superhero physics in unmistakable real-world cinema.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `0–1 sec

Black screen.

Then—

EXTREME CLOSE-UP.

White-gloved hand fills frame.

Fingers spread.

Wrist snaps.

A web shoots upward.

Camera instantly pulls backward revealing Kuala Lumpur.

1–4 sec

Wide shot.

She swings low through a lively Kuala Lumpur heritage street around Jalan Sultan and Petaling Street.

Old shophouses.

Five-foot walkways.

Colorful signboards.

Small cafés.

Street vendors.

Malaysian flags fluttering.

She swings only about 3 meters above the road.

Body perfectly streamlined.

At the lowest point of the swing her feet lightly skim the roof of a parked Perodua Myvi.

The contact is brief but physical.

Her feet bounce naturally.

She redirects her momentum.

Camera banks approximately 40 degrees while weaving between buildings.

4–7 sec

She releases the web.

Her body opens naturally.

Instead of firing another web immediately—

She lands onto the side wall of a heritage shophouse.

Runs vertically for 4–5 powerful steps.

Body leaning roughly 45 degrees toward the wall.

Feet strike concrete realistically.

Arms pump.

Hair flows sideways.

At the top—

She compresses both legs.

Explodes away from the wall.

Launches across a major intersection.

Shoots another web toward the upper structure of Menara Maybank.

Swing pulls her sharply sideways.

Camera rolls approximately 60 degrees.

7–10 sec

She swings low along Jalan Raja Chulan.

Traffic flows beneath her.

Grab cars.

Motorcycles.

RapidKL buses.

She releases the web.

Her feet land on the asphalt.

Immediately transitions into a powerful sprint.

Body leaning forward.

Three to four athletic running steps between moving traffic.

A Grab driver honks.

She laughs instinctively.

She plants one foot onto the side of a stationary taxi.

Pushes explosively from the roof.

Launches upward.

Fires another web toward a nearby skyscraper.

"WOOHOO!"

10–15 sec

Wide cinematic shot.

Drone rises with her toward rooftop level.

Not excessively high.

The skyline opens.

Petronas Twin Towers dominate one side.

Merdeka 118 rises in the distance.

Golden hour.

Warm orange sunlight.

Pink clouds.

Soft tropical haze.

She reaches the highest point.

Body naturally arches.

Arms gently open.

Eyes closed.

Head tilted slightly back.

She becomes a tiny silhouette centered against the enormous glowing Malaysian sunset sky.

The frame lingers.

One quiet breath.

Gravity begins pulling her downward.

Fade.`,
  },
  {
    id: 'shengjianbao-asian-street-food-asmr-commercial',
    title: 'Shengjianbao Soup Dumplings — 15s Hyper-Realistic Asian Street-Food ASMR Commercial',
    category: 'Commercials & Ads',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 15s Food ASMR',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip20.mp4',
    shortSummary:
      'Glossy 15-second commercial-grade food ASMR reel showcasing pan-fried shengjianbao torn open in slow motion with cascading golden broth, sizzling cast-iron steam clouds, crispy caramelized crusts, and a warm night-kitchen finish.',
    featured: true,
    proTip:
      'Layering tactile texture words ("thick golden broth", "sticky amber sauce stretching", "golden lace-like crusts", "dense white steam") with exact dishware cues (black iron pan, white ceramic spoon, blue-and-white plate) produces true commercial food-porn lighting.',
    relatedLinkLabel: 'Create Food Ads in ViO Studio',
    relatedLinkHref: '/vio-studio',
    promptText: `Create a hyper-realistic cinematic 15-second food video in the exact glossy ultra-detailed commercial style of premium Asian street-food ASMR films, with creamy soft lighting, slow-motion juice drips, rising steam and mouth-watering close-ups.
Wooden chopsticks slowly lift a plump white shengjianbao from a black iron pan, black sesame seeds and green onion on top, dough shining under warm light. The bao is torn open in dramatic slow motion as thick golden broth and juicy minced meat filling burst out, sticky amber sauce stretching and cascading downward in long glossy strands while dense white steam swirls upward. Extreme close-up of the savory meatball-like filling as golden liquid continuously drips into a white ceramic spoon, forming perfect heavy droplets. Wide shot of a cast-iron skillet packed with perfectly pleated raw baozi on a gas stove as clear water is poured in, instantly creating thick clouds of steam. Tight shots show the bottoms crisping into golden lace-like crusts while a metal spatula flips them, revealing caramelized crunchy edges. Finished baozi stacked on a blue-and-white plate, one bitten open to reveal steaming pinkish meat and sauce, chopsticks dipping it into dark soy-sesame dipping sauce. Final wide shot of the steaming plate under a warm hanging lamp on a wooden table in a cozy night kitchen, soft steam rising against a dark window with distant city lights.`,
  },
  {
    id: 'lock-person-first-lock-motion-second-transfer',
    title: 'Dual-Reference Motion Transfer — Lock Person First, Lock Motion Second',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance / Motion Swap',
    aspectRatio: '9:16 · 15s Motion Lock',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip19.mp4',
    shortSummary:
      'Ultra-minimal two-reference prompt formula that locks your subject identity from [image2] first and transfers exact motion/choreography from [image1] second — clean 15s vertical motion swap with zero identity drift.',
    featured: true,
    proTip:
      'Pass your target character/person photo as [image2] and your reference motion frame/video as [image1]. Keeping the prompt short and ordering identity lock before motion lock prevents face warping during fast movement.',
    relatedLinkLabel: 'Try Motion Swap Studio',
    relatedLinkHref: '/motion-swap',
    promptText: `[image2]lock the person first, lock the motion second[image1], then generate the video.`,
  },
  {
    id: 'tiny-2d-adventurer-industrial-workshop-chase',
    title: 'Tiny 2D Motorcycle Adventurer in a Giant Photorealistic Workshop (30s Action Short)',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 30s 2D/Live Hybrid',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip18.mp4',
    shortSummary:
      '30-second miniature-scale action blockbuster pairing a tiny hand-drawn 2D teenage adventurer on a red motorcycle with a gigantic photorealistic industrial workshop—complete with gear climbs, conveyor belt stunts, a slow-mo ventilation leap, and a comedic kitchen cat twist.',
    featured: true,
    proTip:
      'Tested on Seedance. Specifying exact beat timestamps (0-4s, 4-8s, 8-12s, 12-17s, 17-21s, 21-26s, 26-30s) paired with distinct camera language per beat keeps continuous chase momentum without random AI scene resets.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Create an extremely dynamic, visually spectacular 30-second animated action short featuring a tiny hand-drawn 2D adventurer racing through a gigantic photorealistic industrial workshop.

The film should feel like a miniature-scale action blockbuster, combining breathtaking stunts, near misses, physical comedy, intense chase sequences and seamless cinematic camera movements.

CHARACTER DESIGN

A tiny hand-drawn 2D teenage adventurer:

* Messy dark hair.
* Large expressive brown eyes.
* Orange bomber jacket.
* Black fingerless gloves.
* Dark cargo trousers.
* Red sneakers.
* Small utility backpack.

He rides a customized miniature red motorcycle with a glowing blue headlight.

Maintain identical character proportions, facial features, clothing and motorcycle design throughout.

The character must remain distinctly hand-drawn 2D. The environment must remain photorealistic.

ENVIRONMENT

A gigantic abandoned industrial workshop filled with enormous rotating gears, metal pipes, hanging chains, machinery, wooden crates, exposed electrical cables and giant ventilation fans.

Extreme scale differences are essential.

SCENE BREAKDOWN

0–4 SECONDS | THE CHASE BEGINS

An enormous industrial clock suddenly starts ringing.

The tiny adventurer jumps onto his red motorcycle, kicks the starter and accelerates across a massive wooden workbench.

Behind him, a gigantic mechanical security machine activates.

Its enormous metal arm slams onto the desk just inches behind his motorcycle.

He speeds away.

Camera: Extreme low-angle tracking shot, aggressive cinematic push-in.

4–8 SECONDS | THE FIRST JUMP

He races toward a massive gap between two wooden surfaces.

A giant ruler falls behind him, creating an improvised ramp.

He accelerates, launches into the air and flies over a deep gap.

Below him, rotating mechanical gears spin dangerously.

He lands sideways, skids, regains control and continues racing.

Camera: Slow-motion aerial shot transitioning into fast motorcycle tracking.

8–12 SECONDS | THE BULLET TRAIN

A gigantic metal conveyor belt suddenly activates.

The motorcycle gets pulled onto it.

He races between enormous moving objects, narrowly avoiding falling bolts, bouncing metal pieces and swinging chains.

A giant wrench crashes behind him.

He ducks at the last possible moment.

Camera: Fast side-tracking shot with dramatic perspective shifts.

12–17 SECONDS | THE VERTICAL CLIMB

He reaches a massive rotating gear mechanism.

Instead of stopping, he rides directly onto the moving gear.

The motorcycle climbs vertically as the gear rotates.

He launches from one gear to another, dodges a swinging metal chain and narrowly escapes being crushed between two enormous wheels.

Sparks fly around him.

Camera: Dynamic 360-degree orbit with continuous motion.

17–21 SECONDS | THE EXPLOSIVE ESCAPE

A giant industrial fan switches on.

The wind sends screws, paper and debris flying everywhere.

His motorcycle begins losing control.

He grabs a hanging cable, swings across the workshop and releases it at the perfect moment.

He lands on a moving metal platform.

A huge explosion of sparks erupts behind him.

Camera: Wide cinematic shot followed by a rapid close-up.

21–26 SECONDS | THE FINAL LEAP

He spots an open ventilation shaft across the room.

He accelerates toward it.

The platform begins collapsing behind him.

He rides up a falling metal panel, launches into the air and performs a spectacular midair motorcycle flip.

For a moment, everything slows down.

He passes through the ventilation opening just before the enormous metal panel crashes shut.

Camera: Dramatic slow-motion tracking shot with realistic motion blur.

26–30 SECONDS | THE UNEXPECTED ENDING

He lands safely inside a quiet, enormous kitchen.

The motorcycle slides across the smooth countertop and stops.

He removes his helmet, smiles and takes a relieved breath.

Suddenly, an enormous human hand enters the frame.

It picks up the motorcycle.

The adventurer freezes.

The camera pulls back.

He realizes he has been racing across a kitchen countertop the entire time.

A gigantic cat appears at the other end of the counter.

Its eyes lock onto him.

The boy slowly turns toward the camera.

The cat leaps.

CUT TO BLACK.

CINEMATOGRAPHY

* Extreme macro cinematography.
* Low-angle motorcycle tracking shots.
* Dynamic overhead perspectives.
* Smooth 360-degree camera rotations.
* Dramatic aerial slow motion.
* Fast whip pans.
* Realistic motion blur.
* Strong depth of field.
* Convincing miniature-scale environmental interactions.

LIGHTING AND VISUAL EFFECTS

Industrial golden lighting, dramatic shadows, glowing sparks, realistic metallic reflections, atmospheric dust, volumetric light rays and subtle smoke.

Every object must have believable weight and physical movement.

AUDIO

No dialogue and no narration.

Use an intense original cinematic orchestral soundtrack with powerful percussion, fast strings, deep bass and rising tension.

Add motorcycle engine revving, metallic crashes, gear grinding, chain rattling, wind, sparks, impacts and a perfectly timed cat roar at the ending.

STRICT REQUIREMENTS

* Exactly 30 seconds.
* Vertical 9:16.
* Maintain consistent character and motorcycle design.
* Character remains hand-drawn 2D.
* Environment remains photorealistic.
* Continuous physical storytelling.
* Every scene contains meaningful action.
* No random cuts or disconnected shots.
* No character morphing or flickering.
* No duplicated limbs or distorted anatomy.
* No subtitles, text, logos or watermarks.

CREATIVE DIRECTION

Make this feel like a miniature action movie directed with the intensity of a Hollywood chase sequence.

Avoid generic AI transitions, unnecessary visual effects and artificial-looking movements.

Prioritize stunts, suspense, precise timing, environmental interaction and spectacular near misses.

The audience should feel the danger despite the tiny scale of the character.

The final cat reveal should be unexpected, funny and perfectly timed.`,
  },
  {
    id: 'chubby-orange-cat-emotional-3d-short-film',
    title: 'Chubby Orange Cat & Owner — 40s Emotional Pixar-Style 3D Short Film',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 40s 3D Short',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip17.mp4',
    shortSummary:
      '40-second, 7-scene Pixar-inspired vertical 3D short following a chubby orange tabby cat in a light blue flower bandana and its owner through a morning goodbye, subway commute, and heartwarming reunion.',
    featured: true,
    proTip:
      'Tested on Seedance. Anchoring one signature accessory per character (light blue flower bandana on the cat, white fitted top + trousers on the owner) preserves emotional continuity across indoor, city skyline, and subway scenes.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Create a 40-second high-quality cinematic 3D animated short film with expressive characters, realistic lighting, detailed environments, and emotional storytelling.

Main Characters:

- A cute, chubby orange tabby cat with expressive green eyes, wearing a light blue bandana with a small flower.
- A beautiful young woman with long, wavy dark brown hair, wearing a white fitted top and white trousers.

Scene 1 (0–6 seconds):
Show the orange cat sitting inside a stylish makeup vanity area, looking grumpy and annoyed. Cut to the young woman getting ready in her bathroom, fixing her hair and preparing to leave.

Scene 2 (6–12 seconds):
The cat sits alone near the bedroom, looking up with sad eyes. The woman notices the cat but continues getting ready. Show her surprised and slightly worried expression.

Scene 3 (12–18 seconds):
Show a beautiful sunny city skyline with warm morning sunlight. Cut to the woman bending down and looking at something near her vanity, with a concerned expression.

Scene 4 (18–23 seconds):
Close-up shots of the woman's emotional face as she realizes her cat is upset. Show her gently reaching toward the cat and trying to comfort it.

Scene 5 (23–30 seconds):
The woman travels through a modern subway train, holding onto a metal handrail. Show cinematic close-ups of her thoughtful expression and the busy city moving outside.

Scene 6 (30–35 seconds):
Show a close-up of her hand holding a small white remote control device. Use dramatic cinematic lighting and shallow depth of field.

Scene 7 (35–40 seconds):
The woman returns home, opens the door, and sees her adorable orange cat. She smiles warmly, kneels down, and hugs the cat tightly. End with a beautiful emotional close-up of them together.

Visual Style:
Premium 3D animated movie quality, Pixar-inspired character design, expressive facial animations, realistic hair and fur details, cinematic camera movements, warm lighting, smooth transitions, emotional storytelling, beautiful composition, and consistent character appearance throughout.

Format: Vertical 9:16, 1080p, approximately 40 seconds. No subtitles, no text, no watermark.`,
  },
  {
    id: 'tiny-2d-weather-engineer-living-room-short',
    title: 'Tiny 2D Weather Engineer in a Giant Photorealistic Living Room (30s Hybrid Short)',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 30s 2D/Live Hybrid',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip16.mp4',
    shortSummary:
      '30-second mixed-reality vertical short combining a tiny hand-drawn 2D weather engineer with a giant photorealistic desk—cycling through rain, snow, tornado, flood, and a comedic cold-water glass twist.',
    featured: true,
    proTip:
      'Tested on Seedance. Explicitly locking "Character must remain hand-drawn 2D" while "Environment must remain photorealistic" creates an unmistakable Roger-Rabbit-style hybrid look that stops the scroll on Reels and Shorts.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Create a visually spectacular 30-second animated short featuring a tiny hand-drawn 2D weather engineer interacting with a gigantic photorealistic living room.

CHARACTER DESIGN AND CONSISTENCY

A tiny adorable 2D hand-drawn boy with messy dark hair, oversized expressive goggles, a bright yellow raincoat, red scarf, tiny green rubber boots and a miniature weather-control backpack. He carries a silver remote with colorful buttons.

Maintain exactly the same character design, proportions, clothing and facial features throughout the entire video.

VISUAL STYLE

Mixed-reality hybrid animation combining playful 2D hand-drawn character animation with an ultra-photorealistic environment. Whimsical stop-motion physics, expressive movements, realistic water simulations, volumetric clouds, cinematic lighting, exaggerated scale differences, shallow depth of field and charming visual comedy.

30-SECOND SCENE BREAKDOWN

0–4 SECONDS | THE SECRET INVENTION

A gigantic sunlit living room. On an enormous wooden desk sits a miniature weather station made from bottle caps, wires and tiny mechanical parts. The tiny engineer walks in, adjusts his goggles and proudly switches on his machine.

Macro close-up followed by a cinematic push-in.

4–8 SECONDS | THE CLOUD EXPERIMENT

He presses a blue button. A fluffy white cloud emerges and floats above him. He opens his miniature umbrella proudly. Suddenly, the cloud starts raining directly over him. He runs around desperately trying to escape the rain.

Low-angle tracking shot with realistic raindrops.

8–12 SECONDS | THE SNOW DISASTER

He turns another dial. The cloud transforms into a snow machine. Beautiful snowflakes cover the desk. He starts building a tiny snowman, but suddenly an enormous snowball rolls toward him. He jumps onto a giant pencil just in time.

Dynamic overhead camera transitioning into a fast tracking shot.

12–17 SECONDS | THE TORNADO

Panicking, he presses the red emergency button. A miniature tornado forms, sucking in papers, tissues and pencils. The tiny engineer grabs a giant paperclip and desperately holds on as his yellow raincoat flies in the wind.

Dramatic cinematic orbit around the tornado.

17–21 SECONDS | THE GREAT FLOOD

The tornado disappears, but a giant water droplet crashes onto the desk. More droplets follow, creating a miniature flood. The engineer jumps onto a floating pencil and paddles through the water using another pencil.

Water-level tracking shot with realistic reflections and splashes.

21–25 SECONDS | THE FINAL RESCUE

He spots an enormous emergency switch on top of a giant battery. He climbs a charging cable, reaches the switch and pulls it down with all his strength.

Everything suddenly stops. The clouds disappear, the snow stops and the water becomes still. He stands proudly on the battery, exhausted but victorious.

Dramatic cinematic push-in.

25–30 SECONDS | THE COMEDIC TWIST

A gigantic human hand enters the frame holding a glass of cold water and places it beside the tiny engineer.

He freezes and looks up in terror.

A condensation droplet slides down the glass and falls directly onto his weather-control backpack.

The machine suddenly activates again. A tiny cloud appears above his head.

He looks directly into the camera with a defeated expression.

One tiny raindrop falls onto his goggles.

Cut to black.

CAMERA AND CINEMATOGRAPHY

Professional macro cinematography, extreme close-ups, low-angle tracking shots, overhead perspectives, dynamic pans, cinematic push-ins, smooth camera movements, shallow depth of field and realistic environmental scale.

LIGHTING

Warm golden morning sunlight, realistic shadows, atmospheric particles, cinematic highlights and dramatic lightning illumination.

AUDIO

No dialogue and no narration. Use playful orchestral background music, tiny mechanical clicks, cloud formation sounds, rainfall, snow effects, whistling wind, cartoon impacts, thunder, water splashes and a perfectly timed comedic sound at the ending.

STRICT GENERATION REQUIREMENTS

* Total duration: EXACTLY 30 seconds.
* Aspect ratio: 9:16 vertical.
* Maintain identical character appearance throughout.
* Character must remain hand-drawn 2D.
* Environment must remain photorealistic.
* Realistic physical interactions and consistent object positioning.
* Smooth transitions and continuous visual storytelling.
* No character morphing, flickering, distorted anatomy or random objects.
* No subtitles, text overlays, logos or dialogue.

CREATIVE DIRECTION: Every second should contain an interesting visual action. Make it feel like a high-budget animated short film with expressive comedy, spectacular miniature-scale interactions and a memorable final twist.`,
  },
  {
    id: 'pixar-frog-vs-eagle-beach-chase-short',
    title: 'Pixar-Style 3D Animated Short: Frog vs. Eagle (14-Shot Beach Chase)',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '16:9 · 24s Pixar CGI',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip15.mp4',
    shortSummary:
      '24-second, 14-shot Pixar-style 3D animated short film following a tiny green tree frog escaping a bald eagle across a sunlit beach with strict screen direction, lens discipline, and character lock.',
    featured: true,
    proTip:
      'Tested on Seedance. Defining explicit character sheets (blue neckerchief, emerald skin), fixed LEFT-to-RIGHT screen direction, and exact lens focal lengths (24mm/35mm/50mm/85mm) prevents character morphing across all 14 cuts.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `A 24-second cinematic 3D animated short film in polished Pixar-style CGI, shot in 16:9 widescreen (2.39-style cinematic composition inside a 16:9 frame), anamorphic-look lenses, shallow depth of field, soft film grain, warm golden-hour sunlight, rich teal-and-gold color grade, smooth natural motion, detailed fur and feather rendering, expressive character acting.

The characters and story are completely original. A tiny green anthropomorphic tree frog named FROG escapes from a bald eagle named ZEKE on a sunny rocky beach.

No dialogue, no text, no logos, no music; only natural sound effects (waves, wind, footsteps on sand, wing flaps, squawks, splash, comedic impact sounds).

FROG: A small, adorable anthropomorphic tree frog with vibrant emerald-green skin, subtle natural bumps and realistic skin texture, a slightly lighter lime-green belly, a small rounded body, two short front arms, strong little hind legs, two large expressive golden-brown eyes with glossy black pupils and raised eye sockets, tiny nostrils and a wide expressive mouth. He has webbed fingers and toes and wears a tiny blue neckerchief tied in a small knot around his neck, his signature look. Innocent, curious and adventurous expressions. No clothes other than his blue neckerchief.

ZEKE: A large, powerful bald eagle with a distinctive pure white feathered head, rich dark chocolate-brown feathers covering his body and massive wings, sharp fierce golden-yellow eyes, a strong hooked bright orange-yellow beak with a darker tip, and powerful orange-yellow talons with long curved black claws. Highly detailed individually layered feathers, broad chest, muscular body, strong shoulders and an intimidating majestic appearance.

Horizontal widescreen composition, subjects placed on rule-of-thirds with lead room in the direction of movement. Screen direction is fixed: during the beach chase FROG always runs LEFT to RIGHT in side shots and TOWARD camera in front shots. ZEKE always enters from the RIGHT or from above. Only smooth, motivated camera moves (tracking, dolly, crane, push-in). Motion blur only on fast moves. No Dutch angles, no shaky cam, no random angle jumps.

Maintain exact character consistency in every shot: FROG always has emerald-green skin, golden-brown eyes, lime-green belly and blue neckerchief. ZEKE always has a white feathered head, dark brown body and wings, yellow eyes, orange-yellow hooked beak and orange-yellow talons with black claws.

SHOT 1 (0.0–2.0s): Low-angle tracking shot, camera 10 cm above the sand, 35mm lens, 3/4 front view. FROG sprints toward camera along the beach, positioned on the left third, looking up worriedly at the sky. His tiny webbed feet kick up sand behind him, blue neckerchief fluttering in the wind. Ocean horizon and blue sky fill the wide frame behind him. Camera dollies backward at FROG's speed.

SHOT 2 (2.0–3.5s): ZEKE's point-of-view, high-angle aerial shot, 24mm lens, flying forward over the rocky coastline and turquoise water, looking down at the beach. ZEKE's head and hooked beak sit centered at the bottom of the frame, wings spread wide across the full width, wing flaps rhythmic and powerful. The shot ends as a wing sweeps across the lens as a natural wipe.

SHOT 3 (3.5–5.0s): Medium side tracking shot at FROG's eye level, 50mm lens. FROG runs LEFT to RIGHT on the sand while the camera tracks alongside him. The camera smoothly cranes up and pulls back into a wide shot as ZEKE's enormous shadow slides across the sand over FROG. FROG glances up in panic and runs faster. Ocean and rocks fill the background.

SHOT 4 (5.0–6.0s): Low-angle wide shot looking slightly up, 28mm lens. ZEKE's powerful orange-yellow talons swoop in from the top right, snatch FROG off the sand in a burst of dust, and ZEKE lifts away steeply into the sky with FROG securely clutched in his claws. FROG's blue neckerchief flutters wildly.

SHOT 5 (6.0–8.5s): Tight close-up, 85mm lens, eye-level with FROG held securely in ZEKE's orange-yellow claw, ocean softly blurred behind. FROG trembles, his webbed fingers shaking, huge wet golden-brown eyes darting around, then looks up at ZEKE, then looks down at the claw. His expression turns determined; he opens his wide mouth and bites down hard on ZEKE's toe, cheeks tensed and eyes squeezed shut. The toe visibly twitches and the claw jerks.

SHOT 6 (8.5–9.5s): Medium-wide low-angle shot from below looking up, 35mm lens. ZEKE flies against the blue sky, screaming in pain with bulging yellow eyes and a wide-open hooked beak, shaking his foot wildly. His talons spring open and FROG drops out of the frame bottom.

SHOT 7 (9.5–12.0s): Camera follows the falling FROG from directly beside him, 24mm lens. FROG falls straight down under real gravity, starting slowly then accelerating, body tumbling, arms and legs flailing, blue neckerchief fluttering above him, mouth open in a scream. Clouds streak upward past the frame. The camera then rotates to a top-down view as the blue ocean rushes toward FROG. No floating, no gliding.

SHOT 8 (12.0–13.0s): Side view at the waterline, 50mm lens. FROG hits the water in a big splash; cut to a slow-motion underwater view, sunbeams slanting through the water, bubbles rising, FROG sinking with wide golden-brown eyes, centered in frame.

SHOT 9 (13.0–15.0s): Underwater medium shot looking slightly up, 35mm lens. FROG kicks and paddles upward toward the bright surface, then bursts out of the water in a spray, gasping, his blue neckerchief dripping wet. Cut to a wide beach shot at knee height, 28mm lens. FROG scrambles up the wet shoreline from the left and shakes off a spray of water droplets, then looks back over his shoulder toward the sky.

SHOT 10 (15.0–16.5s): Wide low-angle shot, 24mm lens. ZEKE, recovered and furious, dives back in from the upper right, low over the beach. FROG, on the left third, spots him, freezes for a beat, then bolts to the right, water still dripping off him.

SHOT 11 (16.5–18.5s): Low wide front-angle chase, 28mm lens, camera at sand level dollying backward. FROG sprints toward camera in the lower center of the frame with ZEKE flying low right behind him, wings spread across the full width, talons reaching out, sand whipping up. FROG veers sharply to the right toward a large rock formation.

SHOT 12 (18.5–19.5s): Side tracking shot, 35mm lens, left to right. FROG zips into a narrow cave opening between two boulders at the base of the rock formation, on the right third of the frame, and disappears into the darkness.

SHOT 13 (19.5–21.0s): Static wide-to-medium shot, 35mm lens, camera locked, the cave opening on the right third. ZEKE dives in from the left and slams into the cave entrance. The opening is too narrow, and ZEKE gets jammed: head and chest wedged inside, wings pinned flat against the rock, legs kicking in the air outside. Exaggerated comedic squash-and-stretch on impact, a puff of dust, small pebbles falling. ZEKE's cheeks puff and his eyes cross, stuck tight.

SHOT 14 (21.0–24.0s): Camera inside the dark cave looking out toward the bright entrance, 50mm lens. ZEKE's beak and angry yellow eyes are blurred in the foreground. The camera slowly pushes in to a close-up of FROG in the center of the frame, safe and smug, blue neckerchief visible. Both tiny webbed paws are raised beside his big golden-brown eyes, fingers wiggling, tongue sticking out, making a silly teasing face, head bobbing side to side. Hold on this funny teasing pose for the last second.

Negative constraints: existing cartoon characters, trademarked characters, cat-and-mouse cartoon series look, flat 2D animation, live-action look, blurry, low quality, distorted anatomy, extra limbs, extra legs, changing character design, inconsistent colors, changing neckerchief color, missing neckerchief, changing eagle feather colors, floating or slow fall, mixed screen directions, Dutch angle, shaky camera, random angle jumps, vertical framing, letterbox bars, text, subtitles, watermark, logo, gore, blood, flickering, morphing faces, inconsistent character proportions, duplicate characters.`,
  },
  {
    id: 'seoul-tower-sci-fi-launch',
    title: 'Seoul Tower Sci-Fi Rocket Launch (5-Scene Short)',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 Vertical',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip01.mp4',
    shortSummary:
      'Hyper-realistic 19s sci-fi short: a woman beneath N Seoul Tower activates a massive rocket launch tracked from street level to an airplane window.',
    featured: true,
    proTip:
      'Tested on Seedance. Add a 2-second hook text at 00:00 ("1 Prompt. Wait for it...") and +10% contrast for mobile Reels.',
    relatedLinkLabel: 'Apply: Social Media Video Editor',
    relatedLinkHref: '/job-center',
    promptText: `Create a hyper-realistic cinematic sci-fi short video featuring a beautiful young East Asian woman with shoulder-length black hair, wearing a white oversized shirt over a black outfit and elegant black trousers.

SCENE 1 (0–4 SEC): THE MYSTERIOUS WOMAN
Close-up of the woman sitting outdoors in a modern Korean city park. She looks directly into the camera with a calm, confident expression. Cut to a wide shot revealing her standing beneath a tall Seoul communication tower, surrounded by leafless trees and a clear blue sky.

SCENE 2 (4–8 SEC): THE ROCKET IGNITION
The woman slowly raises one hand toward the sky as if activating something with a magical gesture. Suddenly, a massive rocket positioned behind the communication tower ignites. Powerful orange flames burst from its engines, followed by thick white smoke. The rocket begins ascending rapidly into the sky.

SCENE 3 (8–12 SEC): CITYWIDE LAUNCH
Cut to a wide street-level view of a busy Korean residential neighborhood. The massive rocket rises into the sky behind buildings and electric power lines. Bright engine flames illuminate the surroundings while enormous clouds of smoke expand below. Cinematic camera movement captures the incredible scale of the launch.

SCENE 4 (12–19 SEC): THE JOURNEY THROUGH THE SKY
Transition inside a commercial airplane cabin. A passenger looks through the airplane window. Outside, the enormous rocket flies upward through the atmosphere, passing beautiful blue skies and distant mountain landscapes. The rocket's fiery exhaust creates a spectacular cinematic contrast against the peaceful sky.

SCENE 5 (19 SEC – END): EPIC ROCKET CLOSE-UP
The camera slowly tracks the rocket as it continues climbing higher into the atmosphere. Bright orange flames, realistic smoke trails, atmospheric haze, and breathtaking aerial views create an epic sci-fi ending.

VISUAL STYLE:
Ultra-photorealistic live-action cinematography, 4K resolution, vertical 9:16, realistic rocket propulsion, physically accurate smoke and fire simulations, natural daylight, detailed Korean urban architecture, cinematic camera transitions, realistic airplane window reflections, dramatic scale, professional Hollywood sci-fi visual effects.

CAMERA:
Handheld close-ups, wide establishing shots, low-angle rocket shots, dynamic tracking shots, and cinematic airplane POV footage.

AUDIO:
Natural outdoor ambience, subtle suspenseful cinematic music, deep rocket ignition rumble, powerful engine roar, rushing wind, and atmospheric sound effects.

CONSISTENCY RULES:
Maintain the same woman's facial features, hairstyle, and clothing. Keep the rocket design consistent across every scene. Ensure realistic rocket movement, continuous smoke trails, believable lighting, and seamless transitions. No cartoon effects, no distorted buildings, no extra limbs, no unwanted text, no logos, and no watermarks.`,
  },
  {
    id: 'gothic-coquette-studio-flash-editorial',
    title: 'Gothic Coquette Studio Flash Beauty Editorial',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '35mm · 9:16',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img01.jpg',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip10.mp4',
    shortSummary:
      'Dreamy 35mm fashion editorial portrait with neon blue/lavender lighting, subtle pearl choker gesture, and a sharp studio flash freeze.',
    proTip:
      'Tested on Seedance. Adding explicit camera physics ("static 35mm lens, shallow depth of field, harsh white flash overexposing highlights") creates authentic editorial fashion motion.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `A young East Asian woman in an elegant black gothic coquette dress with layered black tulle skirt and sheer polka-dot opera gloves stands against a blue and lavender gradient studio background, soft neon blue and purple light washing over her porcelain skin. She shifts her weight subtly, tilts her chin down slightly, raises one gloved hand to gently touch her pearl choker, then lifts her gaze directly into the camera with a calm melancholic expression — lips softly closed, lashes still — holding the perfect pose as the studio flash fires with a harsh white burst of light that briefly overexposes her highlights, freezing her in a dreamy cinematic beauty editorial moment. Camera is static, 35mm lens, shallow depth of field, soft focus edges.`,
  },
  {
    id: 'ya-hala-coffee-slow-motion-freeze-ad',
    title: 'Ya Hala Coffee Mid-Air Slow-Motion Freeze Commercial',
    category: 'Commercials & Ads',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 Commercial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img04.jpg',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip11.mp4',
    shortSummary:
      'High-octane golden-hour NYC sidewalk commercial: iced coffee, flyer, and phone freeze mid-air in slow-motion liquid splashes.',
    proTip:
      'Tested on Seedance. Swap "YA HALA COFFEE - FALL MENU" and the caller ID ("BOSS") for any café, beverage, or D2C product brand.',
    relatedLinkLabel: 'Apply: Creative Video Editor',
    relatedLinkHref: '/job-center',
    promptText: `A stylish young woman walking confidently down a busy New York city sidewalk during golden hour, wearing a dark fitted t-shirt, relaxed dark jeans, and sneakers, talking on her smartphone and holding an iced coffee and a cafe menu, with a golden retriever dog walking on a leash beside her; suddenly, she trips and drops her phone, iced coffee cup, and a "YA HALA COFFEE - FALL MENU" flyer mid-stride, causing the items to suspend mid-air in slow motion with magical liquid splashes and floating autumn leaves, transitioning to a macro close-up of the branded coffee cup and a smartphone displaying an incoming call from "BOSS" before everything drops back to the pavement in a dynamic, high-octane commercial cinematic style.`,
  },
  {
    id: 'wall-street-bullet-time-frozen-slip',
    title: 'Wall Street 360° Bullet-Time Frozen Coffee Splash',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '360° Bullet-Time',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip12.mp4',
    shortSummary:
      'Matrix-style 360° low-angle bullet-time orbit around a Wall Street businessman slipping on ice with coffee & droplets completely frozen mid-air.',
    proTip:
      'Tested on Seedance. Stating "only the camera moves while everything else remains perfectly still" locks in crisp bullet-time suspension.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Bullet time effect. A businessman in white shirt and black tie slipping and falling backwards on an icy wet street in Wall Street, New York. Coffee cup standing on ground, liquid exploding outward frozen in mid-air. Ice chunks, water droplets, and coffee splash all completely suspended time is frozen. Tall buildings on both sides creating a canyon effect. The camera smoothly orbits 360 degrees around the falling man at low ground level angle, only the camera moves while everything else remains perfectly still. Cinematic, overcast dramatic lighting, wide angle lens distortion.`,
  },
  {
    id: 'downtown-dusk-flying-whale-one-take',
    title: 'Downtown Dusk Giant Humpback Whale Overhead (30s One-Take)',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 30s POV',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip13.mp4',
    shortSummary:
      'Handheld shot-on-iPhone 30s one-take: wet neon downtown street at dusk as a massive photoreal humpback whale glides silently between skyscrapers.',
    proTip:
      'Tested on Seedance. Specifying natural phone-camera imperfections ("slight delay tilting up, mild auto-exposure shifts, puddle ripples") sells the viral found-footage realism.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `A single continuous 30-second one-take filmed on a smartphone, vertical 9:16, handheld with slight natural shake. A busy downtown street at dusk after light rain, wet asphalt reflecting neon signs and car headlights. The camera operator is a pedestrian standing on the sidewalk, filming casually.

0-6s: The camera pans across the street. People walk past, a delivery rider waits at a red light. Ambient city sound, distant sirens. Then a few people stop and look up. The camera tilts up with a slight delay, as a real person's would.

6-14s: A huge humpback whale glides slowly out from behind the glass towers, floating about 40 meters above the street. Photoreal skin texture, barnacles, water droplets falling off its fins and onto the road. Its shadow passes over cars and crowds. People gasp, raise phones, and one person grabs a friend's arm.

14-24s: The whale drifts overhead and lets out a deep, low call that vibrates through the street. Windows reflect its body, puddles ripple from the sound, and a flag and trees sway in the air it pushes. The camera shakes slightly and refocuses.

24-30s: It continues down the avenue, tail sweeping gently, and fades into low clouds between the buildings. The shot ends with the crowd still looking up and the camera lowering.

Realism: natural phone-camera behavior, mild auto-exposure shifts, slight lens flare from the neon, real-world scale and weight, no cartoon glow, no text or logos on screen. Ordinary, unposed pedestrians with natural reactions.
Audio: @Audio1 or synchronized ambient city sound, crowd murmurs, wind, and a deep whale call. No music, no narration.
Style: photorealistic, shot-on-iPhone look, natural color, light grain, realistic motion blur, sharp 4K.`,
  },
  {
    id: 'door-portal-fantasy-world-transition',
    title: 'Door Portal Into a Fantasy World (Video + Image Reference)',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · VFX Portal',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip14.mp4',
    shortSummary:
      'Seamless reality-to-fantasy door portal transition preserving real room geometry, sharp door-frame occlusion, natural breeze, and directional sunlight spill.',
    proTip:
      'Tested on Seedance. Upload your real door-opening clip + any fantasy landscape image—this prompt enforces strict door-frame occlusion so the world never bleeds onto your walls.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Use the uploaded video of a door opening as the primary reference for the action and the character, and use the uploaded image of a fantasy world as the reference for the environment on the other side of the door.

Retain everything from the original video that occurs before the door opens—including the character’s identity, facial features, hairstyle, clothing, and body proportions; the structure of the room, the door frame, and the walls; as well as the camera position, composition, lighting, and the specific motion of opening the door. Do not alter, replace, or redesign the character or the real-world environment as they appear in the original footage.

When the door is closed, the scene must be identical to the original video. The character should move naturally toward the door and open it, following the actions shown in the original footage. The fantasy world should only begin to emerge from behind the door once a gap actually appears. Do not reveal the fantasy environment prematurely, and ensure the real-world room does not undergo any sudden, overall transformation.

Once the door is open, replace the space behind it with the fantasy world from the reference image. Preserve the key landscape features, architecture, vegetation, sky, color palette, lighting, and spatial depth from the reference image, ensuring it appears as a tangible environment existing on the other side of the door, rather than a flat image pasted onto it.

The door frame, the door itself, and the real-world room must remain stable. The fantasy world should appear only within the confines of the door frame and must not spill over onto the walls, the character, or the rest of the real-world space. The edges of the door frame must remain sharp, with accurate occlusion and perspective that align with the camera angle of the original video.

As the door opens fully, a gentle breeze should blow from the fantasy world into the room, causing the character’s hair and clothing to sway slightly and naturally. Soft sunlight should stream in from beyond the door, casting light, shadows, and warm-toned reflections onto the character, the door frame, and the floor—all consistent with the direction of the light source. These lighting changes must be gradual and natural, avoiding any sudden flickering or excessive, unnatural glow.

As the character passes through the doorway, they must retain their original appearance, clothing, and body proportions—no distortion, duplication, or change in identity is permitted. The character’s footsteps, center of gravity, and speed of movement must adhere to the laws of physical reality. Ensure that the occlusion between the character and the door frame is handled accurately, making it appear as though the character is truly stepping from the real-world room into the fantasy world. After passing through the doorway, the character continues moving forward, naturally running through or exploring the fantasy environment. The camera must maintain the same motion style as the original video; abrupt perspective shifts, orbiting the character, or transitioning to a drone-style shot are not permitted. The spatial transition between the real world and the fantasy world must be seamless, stable, and convincing.

The fantasy environment may feature subtle, natural movement—such as swaying leaves, rippling grass, slowly drifting clouds, faint mist in the distance, or sunlight filtering through trees—but must exclude intense storms, explosions, magical flashes, or any elements unrelated to the reference image.

The overall aesthetic should be realistic, dreamlike, and cinematic, as if the character has genuinely opened a door into another world.

The following are strictly prohibited: changes to the character’s face or clothing, physical distortions, the appearance of additional characters or extra limbs, floating objects, warped door frames, melting walls, flickering environments, a "flattened" look (loss of depth), incorrect perspective, abrupt transitions, camera jitter, the premature appearance of the fantasy world, scenery from the fantasy world spilling outside the door frame, excessive glow, text, subtitles, logos, or watermarks.`,
  },
  {
    id: 'kitkat-luxury-storyboard',
    title: 'KitKat "The Art of the Snap" 10-Frame Commercial Board',
    category: 'Commercials & Ads',
    modelTag: 'Tested on Seedance',
    aspectRatio: '15s Commercial',
    previewImage: '/content-creation-cover.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip02.mp4',
    shortSummary:
      'Agency-grade 2×5 luxury chocolate commercial storyboard across 10 macro scenes—from cocoa dust reveal to molten chocolate silk pour.',
    proTip:
      'Tested on Seedance. Specifying lens glass (ARRI Alexa 35 + Cooke Anamorphic 50mm) locks in luxury commercial lighting.',
    relatedLinkLabel: 'Explore Video Courses',
    relatedLinkHref: '/learn',
    promptText: `Create one professional commercial storyboard presentation showing 10 cinematic frames arranged in a clean 2×5 grid on a white presentation board. Thin black borders separate each frame. Each panel contains a bold scene number (01–10), timestamp, and a short production caption underneath. The storyboard should look like a real advertising agency pre-production board for a luxury chocolate commercial.

TITLE: KITKAT "The Art of the Snap" Luxury Commercial Storyboard • 15 Seconds
STYLE: Inspired by the cinematic luxury aesthetic of premium chocolate commercials. Rich dark background, dramatic lighting, elegant slow motion, sensual textures, premium food photography, macro cinematography, high-end advertising, ultra photorealistic.

SCENE 01 (0.0–1.5s): Complete darkness. A single KitKat bar slowly emerges from shadow onto a polished dark stone pedestal. Tiny cocoa dust floats through warm golden light. Caption: The Reveal
SCENE 02 (1.5–3.0s): Extreme macro. Camera glides across the embossed KitKat logo. Chocolate surface reflects soft warm highlights. Every texture is perfectly visible. Caption: Luxury Detail
SCENE 03 (3.0–4.5s): Roasted cocoa beans. Madagascar vanilla pods. Fresh milk splash. Wafer layers. Chocolate curls. Everything slowly floats around the chocolate bar. Caption: Ingredients Rise
SCENE 04 (4.5–6.0s): The KitKat bar snaps perfectly in half. Time almost freezes. Chocolate shards, wafer crumbs, cocoa powder, and chocolate flakes explode outward in beautiful slow motion. Caption: The Perfect Snap
SCENE 05 (6.0–7.5s): Camera performs a slow cinematic orbit around the broken KitKat pieces. The creamy wafer layers are exposed. Chocolate dust dances through the light. Caption: Floating Luxury
SCENE 06 (7.5–9.0s): Extreme macro. Molten chocolate slowly pours over the broken wafer. The chocolate moves like silk. Tiny reflections shimmer. Caption: Chocolate Flow
SCENE 07 (9.0–10.5s): A cascade of liquid chocolate envelops the KitKat. Chocolate ribbons twist elegantly. Cocoa particles sparkle. Caption: Pure Indulgence
SCENE 08 (10.5–12.0s): Everything freezes. Chocolate droplets, wafer crumbs, chocolate curls, and cocoa powder all suspended perfectly around the product. Caption: Frozen Perfection
SCENE 09 (12.0–13.5s): Ultimate hero shot. Complete KitKat package standing beside the broken chocolate bar. Warm cinematic spotlight. Premium luxury composition. Caption: Hero Product
SCENE 10 (13.5–15.0s): Minimal luxury background. The KitKat logo appears. Elegant typography fades in. Tagline: "Have a Break. Enjoy Every Snap." Caption: Brand Signature

Presentation style: Professional Hollywood commercial storyboard, advertising agency pitch board, 10 cinematic storyboard frames, white presentation sheet, thin black borders, scene numbers, timestamps, production captions, ARRI Alexa 35, Cooke Anamorphic 50mm, HDR, soft volumetric lighting, ultra photorealistic, 8K.`,
  },
  {
    id: 'pixar-kitchen-flour-comedy',
    title: 'Pixar-Style 3D Kitchen Flour Comedy Short',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 15s',
    previewImage: '/blender-course-cover.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip03.mp4',
    shortSummary:
      'Heartwarming 15-second 3D animated comedy in a sunlit kitchen where a mischievous toddler spills an entire bag of flour.',
    proTip:
      'Tested on Seedance. Including particle physics keywords ("realistic flour particles") dramatically improves 3D animation realism.',
    relatedLinkLabel: 'Explore Celoris 3D & Animation',
    relatedLinkHref: '/learn',
    promptText: `Create a 15-second vertical 3D animated cinematic comedy video. A young mother is baking in a beautiful, sunlit kitchen when her adorable, mischievous toddler secretly grabs a large paper flour bag. The baby struggles to carry it across the wooden floor, accidentally tearing the bag and spilling white flour everywhere. The mother turns around in surprise, while the baby ends up sitting in a fluffy pile of flour, looking innocent before breaking into a cute smile. Warm golden sunlight, realistic flour particles, expressive cartoon faces, detailed kitchen environment, smooth camera movements, Pixar-style 3D animation, soft cinematic lighting, realistic textures, adorable storytelling, humorous ending, 9:16 aspect ratio, high-quality rendering.`,
  },
  {
    id: 'mediterranean-luxury-fragrance',
    title: 'Mediterranean Cliff Luxury Fragrance Commercial',
    category: 'Commercials & Ads',
    modelTag: 'Tested on Seedance',
    aspectRatio: '35mm Anamorphic',
    previewImage: '/photolite-studio-preview.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip04.mp4',
    shortSummary:
      'Ray-traced glass macro perfume commercial set on a sun-drenched Mediterranean coastal cliff with slow-motion mist & olive groves.',
    proTip:
      'Tested on Seedance. Describing ray-traced glass refraction and cap-pop physics creates authentic luxury ad motion.',
    relatedLinkLabel: 'Apply: Luxury Product Creator',
    relatedLinkHref: '/job-center',
    promptText: `A cinematic 3D product commercial for a luxury fragrance set against a sun-drenched Mediterranean coastal cliff overlooking vibrant turquoise water, hyper-realistic, 8k resolution, photorealistic lighting, ray-traced glass reflections, shot on 35mm anamorphic lens, 60fps smooth action: Extreme macro shot starting on the thick clear glass base of a square fragrance bottle with light refracting across stone, smooth tilt-up to reveal the pale green liquid inside, the silver metallic Medusa seal centered on the front, and the silver engraved cap. Small white jasmine blossoms and olive leaves frame the bottle on a rugged stone ledge. Dynamic cut to a close-up of green olives hanging from lush branches with glowing sunbeams piercing through against a deep blue sky. Rapid transition showing the silver bottle cap smoothly popping off into the sky, revealing the nozzle, followed by an ultra-macro shot of the nozzle spraying a fine mist of fragrance in slow motion as sunlight catches the microscopic droplets. Fast forward-zooming whip shot moving through a breezy Mediterranean olive grove, emerging out onto a high cliff ledge where the perfume sits above a shimmering ocean cove. A crystal-clear glass sphere expands and engulfs the scene with glowing green olive leaves swirling through the air around it. Final centered hero shot of the fragrance bottle sitting proudly on the sunlit stone ledge, subtle water reflections beneath it, olive branches framing the top, bright lens flare streaming from above, hyper-detailed commercial aesthetic.`,
  },
  {
    id: 'london-day-to-night-drone',
    title: 'London Thames Day-to-Night Aerial Travel Film',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 30s',
    previewImage: '/blog-video-editor-india-2026.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip05.mp4',
    shortSummary:
      '30-second ultra-photorealistic drone journey along the River Thames transitioning from bright daylight through golden hour to night.',
    proTip:
      'Tested on Seedance. Adding an explicit NEGATIVE PROMPT section prevents warped landmarks on Tower Bridge and Big Ben.',
    relatedLinkLabel: 'Read 2026 Video Economy Report',
    relatedLinkHref: '/blog/digital-media-video-production-trends-2026',
    promptText: `Create a 30-second ultra-photorealistic cinematic vertical travel film of LONDON, UNITED KINGDOM, designed in the exact visual style of a premium aerial city-reveal video.

FORMAT:
Vertical 9:16. Ultra-realistic live-action. Premium cinematic travel commercial. Continuous smooth aerial/drone-style camera movement with elegant transitions between landmarks.

0–4 SECONDS — THAMES OPENING:
Begin above the River Thames in bright daylight. A large sightseeing boat moves through the foreground while the camera smoothly glides forward over the water, revealing Tower Bridge in the distance. Introduce minimal centered title text: "LONDON / UNITED KINGDOM · EUROPE" with a small UK flag underneath.

4–7 SECONDS — TOWER BRIDGE:
Approach Tower Bridge at a slight diagonal angle showing stone towers, suspension cables, and boats below.

7–10 SECONDS — BRIDGE PASS:
Pass close beneath/alongside Tower Bridge to reveal the London skyline beyond.

10–14 SECONDS — WESTMINSTER:
Wide aerial view of the Houses of Parliament and Big Ben glowing in warm golden-hour sunlight.

11–16 SECONDS — LONDON SKYLINE:
Reveal The Shard prominently in the distance as lighting shifts from golden hour toward blue hour.

16–20 SECONDS — BLUE HOUR:
Camera rises higher as London lights up with illuminated bridges and boats leaving subtle light trails.

20–25 SECONDS — NIGHT CITY:
Spectacular nighttime aerial shot of Big Ben, Westminster, The Shard, and illuminated Thames reflections.

25–30 SECONDS — GRAND AERIAL REVEAL:
High-altitude pull-back revealing central London at night—River Thames, Tower Bridge, Big Ben, The Shard, and London Eye filling the frame.

AUDIO: Natural London river and city ambience. No narration, no dialogue.
NEGATIVE PROMPT: NO fantasy city, NO distorted landmarks, NO warped Tower Bridge or Big Ben, NO cartoon, NO CGI look, NO watermark.`,
  },
  {
    id: 'victorian-gothic-halloween-loop',
    title: 'Victorian Gothic Paper Collage Seamless Loop',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 30s Loop',
    previewImage: '/photolite-studio-preview.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip06.mp4',
    shortSummary:
      'Surreal 30s Victorian Gothic digital collage with continuous physical paper-tear, moth swarm, and balloon-pop transitions.',
    proTip:
      'Tested on Seedance. Matching the final 28–30s tear composition back to 00:00 creates an invisible infinite Reels loop.',
    relatedLinkLabel: 'Explore Creative Studios',
    relatedLinkHref: '/video-studio',
    promptText: `Create a visually breathtaking 30-second, 9:16 surreal Halloween film.
STYLE: Vintage Gothic Halloween × Victorian Fashion × Digital Collage Surrealism. Photorealistic antique illustrations, torn paper, velvet, lace, skulls, candles and aged textures. Dusty pink, dark teal, pumpkin orange, black and antique gold.

00:00–00:03: Ornate skull chandelier with black candles hanging against dusty-pink sky. Camera pushes forward as paper tears open, revealing a Victorian pumpkin-headed woman.
00:03–00:06: Woman in black velvet surrounded by ravens and roses. Her pumpkin head splits into paper fragments, revealing a white skull.
00:06–00:09: Skull on a silver pedestal; white moths emerge and swirl upward, filling the lens.
00:09–00:13: Pumpkin bride wearing black lace veil and pearls beneath a golden moon; pumpkin face cracks away to reveal a Victorian woman.
00:13–00:17: Enormous headpiece grows from pumpkins, keys, candles and ravens as black balloons rise behind her.
00:17–00:19: Glossy black balloons cover the lens before drifting apart.
00:19–00:21: Pale Pierrot woman with cream ruffled collar holds a black balloon that bursts into black paper fragments.
00:21–00:24: Fragments assemble into a skeleton ballerina transforming into a human ballerina via collage replacement.
00:24–00:28: Antique portrait reveals a witch with floating eyes, ravens and candles; portrait tears vertically exposing pink paper.
00:28–00:30: Camera passes through the tear, returning seamlessly to the original skull chandelier for an invisible loop.

TRANSITIONS: Smooth paper peeling, silhouette matching, moth swarms, foreground wipes. No hard cuts or CGI glitches.
AUDIO: Eerie vintage Halloween waltz with synchronized dry Foley (paper rips, wing flaps, ONE sharp balloon pop). No dialogue.`,
  },
  {
    id: 'lego-agents-garage-action',
    title: 'LEGO Agents vs. Aliens Underground Action Short',
    category: '3D & Animation',
    modelTag: 'Tested on Seedance',
    aspectRatio: '15s Action',
    previewImage: '/web-dev-bootcamp-feature.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip07.mp4',
    shortSummary:
      'High-energy 15s LEGO minifigure sci-fi shootout in a dark brick parking garage synced frame-for-frame to a hip-hop beat.',
    proTip:
      'Tested on Seedance. Defining distinct character rules (Agent J reactive vs. Agent K calm) keeps multi-character AI shots coherent.',
    relatedLinkLabel: 'Explore 3D Classrooms',
    relatedLinkHref: '/classrooms',
    promptText: `Cinematic LEGO short film clip, 15 seconds. Dark underground LEGO parking garage, chunky concrete LEGO pillars, blocky LEGO parked cars, dim flickering lights. Everything built from LEGO bricks.

AGENT J: Standard LEGO minifigure, dark brown cylindrical head, printed black wayfarer sunglasses, black suit, silver LEGO pistol. Energetic and reactive — rolls, ducks, dives, shoots on the move.
AGENT K: Standard LEGO minifigure, light skin tone head, black wraparound sunglasses, serious expression, black suit, oversized transparent blue alien blaster. Calm and precise.
ALIENS: Colorful LEGO alien creatures (green, purple, orange) with tentacles and extra eyes built from bricks.
AUDIO: High energy hip hop beat loud from frame one, every shot synced to the beat, loose LEGO bricks scattering with every explosion.

0:00–0:01 — Already mid-fight in the garage.
0:01–0:03 — Green LEGO alien bursts at J; J dives sideways and blasts it into loose green bricks.
0:03–0:05 — Two purple aliens charge K; K sidesteps one brick step and blasts both into purple bricks.
0:05–0:07 — Orange alien throws J onto a LEGO car hood; J fires from his back, exploding it into orange bricks.
0:07–0:09 — Both take cover behind a LEGO car, pop up together firing.
0:09–0:11 — Massive alien crashes through parked cars; K hands J the biggest blaster for an enormous brick explosion.
0:11–0:13 — Tiny alien scurries out; J stamps on it, popping into three pieces.
0:13–0:15 — Garage clear. Both raise claw hands and straighten printed sunglasses simultaneously. Hero moment.

STYLE: Stud details visible on all surfaces, plastic sheen, hard edge shadows, Unreal Engine quality, rapid action camera switching.`,
  },
  {
    id: 'wok-stir-fry-culinary-reel',
    title: 'Wok-Seared Chinese Greens Culinary Commercial',
    category: 'Commercials & Ads',
    modelTag: 'Tested on Seedance',
    aspectRatio: '9:16 · 17s',
    previewImage: '/videoediting.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip08.mp4',
    shortSummary:
      'Ultra-realistic 17-second food commercial: washing greens, precision knife chopping, blue-flame wok searing, and plated macro finish.',
    proTip:
      'Tested on Seedance. Negative constraints ("no plastic CGI appearance, no distorted hands") keep culinary textures authentic.',
    relatedLinkLabel: 'Apply: Short-Form Video Producer',
    relatedLinkHref: '/job-center',
    promptText: `Create a cinematic, ultra-realistic 17-second live-action food sequence showing the complete preparation of glossy stir-fried Chinese greens in a warm, rustic home kitchen. Begin with an overhead close-up of fresh leafy greens being washed thoroughly in a large ceramic bowl filled with water. Capture realistic water movement, droplets, crisp green leaves, and natural hand movements.

Transition smoothly to a wooden cutting board as the greens are arranged and chopped into neat bite-sized pieces with a sharp kitchen knife. Cut to a black wok heating over a strong blue gas flame. Add sliced garlic and the chopped greens into the hot wok. Capture the sizzling oil, rising steam, subtle smoke, and realistic heat reactions as the vegetables soften while maintaining vibrant green color.

Use dynamic close-ups as the greens are tossed and stirred repeatedly with a metal spatula. Show glossy oil coating the stems and leaves, and include a wider shot of the cook in the warm kitchen. End with a macro close-up of the finished dish plated on white ceramic, topped with golden garlic slices as steam rises gently.

STYLE: Ultra-photorealistic live-action food commercial, authentic Asian home cooking, physically accurate cooking physics, warm rustic kitchen lighting, shallow depth of field, subtle film grain, 17 seconds, vertical 9:16, no text, no logos, no watermark, no plastic CGI appearance, no distorted hands.`,
  },
  {
    id: 'cairo-one-take-noir-zoom',
    title: 'Downtown Cairo One-Take Noir Crash Zoom',
    category: 'Video & Reels',
    modelTag: 'Tested on Seedance',
    aspectRatio: 'One-Take Shot',
    previewImage: '/agentic-ai-systems-cover.png',
    videoUrl: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip09.mp4',
    shortSummary:
      'Continuous single-take crane pan over downtown Cairo minarets at dawn dropping into a high-speed Noir street crash zoom.',
    proTip:
      'Tested on Seedance. Short, punchy camera-first prompts (Crane Pan + Crash Zoom + One Take) deliver dramatic single-shot kinetic energy.',
    relatedLinkLabel: 'Explore Video Studio',
    relatedLinkHref: '/video-studio',
    promptText: `Crane camera starts from the roof of a tall building in downtown Cairo, a quick panoramic movement (Pan) from right to left, we see the minarets appearing with the first light, then the camera quickly descends (Crash Zoom) to the busy street, a quick tracking shot of a transport vehicle running between an old tram and donkeys loaded with vegetables, all this in one long take (One Take) at a pace that rivals Noir films.`,
  },
  {
    id: 'iphone-17-pro-power-portrait-poster',
    title: 'iPhone 17 Pro "PRO, Without Trying" 4:5 Campaign Poster',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: '4:5 Campaign Poster',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img11.png',
    shortSummary:
      'Apple-grade 4:5 forced-perspective OOH & social campaign poster pairing an editorial model, Titanium Blue iPhone 17 Pro, deep-sea green "PRO" backdrop, and 4 glass feature cards.',
    proTip:
      'Attach your own portrait photo for the model reference ("use attached image for model") and swap the device name, colorway, and 4 bottom feature cards to generate instant flagship tech ads for any product.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `FORMAT:
4:5 vertical premium smartphone campaign poster, ultra-high resolution (8K), global OOH + digital + social ready
Style: Apple-level minimalism × bold Gen-Z composition × hyper-real commercial photography

🧠 CORE INTENT:
“PRO, WITHOUT TRYING.”

Effortless power.
Quiet confidence.
No noise — just precision.

🎬 SCENE COMPOSITION:

BACKGROUND:
Pure matte white canvas with a dominant rounded rectangle block in ultra-vibrant burnt Deep Sea green gradient (top-left → bottom-right glow)

GIANT TYPOGRAPHY (BACKGROUND LAYER):
“PRO”
- ultra-bold geometric sans-serif
- stretched wide kerning
- partially cropped by frame edges
- soft shadow depth
- color: deep green turquaz slightly darker than background block
- subtle emboss effect

👤 SUBJECT (HUMAN ELEMENT):

- Female model, clean editorial look (Apple casting style)
- Neutral expression (confident, calm, not smiling)
- Hair: natural flow, slightly wind-touched
- Outfit:
  → muted tones (off-white + deep maroon jacket)
  → minimal styling, no distractions

POSE:
- Shot from slightly low angle (hero perspective)
- One hand extended toward camera holding iPhone
- Body slightly angled for depth
- Face aligned toward viewer (eye contact)

📱 PRODUCT (HERO FOCUS):

DEVICE:
iPhone 17 Pro in Titanium blue finish

POSITION:
- Extreme foreground (forced perspective)
- Slight tilt to reveal camera module depth

DETAILING:
- triple camera system hyper-sharp
- lens reflections physically accurate
- brushed titanium edge highlights
- micro-scratches + realistic material response
- Apple logo centered, subtle reflective gloss

REFLECTION:
- soft studio reflection on device edges
- micro light bloom around camera rings

✨ LIGHTING SYSTEM:

MAIN LIGHT:
Soft studio key light (front-left)
→ smooth skin tones
→ clean product highlights

RIM LIGHT:
Warm edge light from right
→ enhances phone silhouette
→ highlights metallic edges

ACCENT LIGHT:
Subtle glow from background deep sea green block

SHADOW:
Soft drop shadow under subject + phone
(no harsh contrast)

🎨 COLOR SYSTEM:

- Primary: Apple blue(hero)
- Secondary: Clean white
- Accent: warm highlights + skin tones
- Contrast: deep micro-shadows

No over-saturation.
No neon.
Controlled premium palette.

✨ GRAPHIC ELEMENTS:

- Minimal sparkle icons ✦ (2–3 only)
- Soft floating UI pill (glass morphism)
- Very subtle grain for realism

✍️ TYPOGRAPHY SYSTEM:

TOP LEFT:
Apple logo (black, small, clean)

TOP RIGHT:
“Built for Apple Intelligence.” (thin sans-serif)

MID LEFT (pill):
“iPhone 17 Pro”

CENTER DOMINANT:
“PRO” (background type)

BOTTOM RIGHT (body text):
Small paragraph:

“iPhone 17 Pro. Uncompromising power.
A19 Pro chip. Advanced camera system.
Designed for what’s next.”

📊 FEATURE STRIP (BOTTOM GRID):

4 rounded cards (glass-white panels):

1. A19 PRO CHIP
   “Unstoppable performance.”

2. 48MP PRO CAMERA
   “Total creative control.”

3. 4K DOLBY VISION
   “Cinematic in every frame.”

4. APPLE INTELLIGENCE
   “Personal. Private. Powerful.”

Icons minimal line style

📐 COMPOSITION GRID:

- Top: brand + statement
- Mid: subject + product (dominant)
- Background: typography layer
- Bottom: feature modules

Eye flow:
Face → Phone → Camera → “PRO” → Features

use attached image for model

🎥 CAMERA SPECS:

- ARRI Alexa Mini LF
- 50mm anamorphic lens
- shallow depth of field
- HDR rendering
- ultra-real skin + material detail
- slight lens distortion for realism`,
  },
  {
    id: 'giant-blooming-rose-couture-editorial',
    title: 'Inside a Giant Blooming Rose — Surreal Couture Editorial',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: '3:4 Editorial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img10.jpg',
    shortSummary:
      'Ultra-wide 24mm forced-perspective luxury fashion campaign shot from inside a giant blooming pink rose with translucent silk organza couture and morning sunlight.',
    proTip:
      'Keep the 24mm ultra-wide lens + "camera physically positioned inside the flower" cue—swap the rose color (blush pink → crimson velvet or ivory peony) for instant fragrance or beauty campaigns.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `Ultra-photorealistic high-fashion editorial photograph in a dreamy romantic pink floral aesthetic, vertical 3:4 composition. A glamorous young woman is leaning gracefully toward the camera from the center of an enormous blooming pink flower, looking directly into the lens with a soft confident and slightly mysterious expression. She has long voluminous dark-brown hair styled in loose glossy waves, delicate natural freckles, realistic warm ivory skin with visible pores, expressive hazel-green eyes, defined eyebrows, elegant cheekbones and glossy rose-pink lips. Her makeup is sophisticated and feminine with soft rosy eyeshadow, defined eyelashes, subtle glowing highlighter and glossy pink lips.

She wears an extravagant haute couture dress in soft blush pink, constructed from layers of translucent silk organza, delicate lace and flowing tulle. The bodice is fitted and elegant, while the enormous skirt blends visually with the petals of the flower, creating the illusion that the woman is emerging from the center of a giant blooming rose. Tiny crystal embellishments and pearl details are scattered throughout the fabric and sparkle subtly in the sunlight.

The camera is positioned INSIDE the enormous flower, extremely close to the center of the petals, looking upward toward the woman. Huge soft pink petals surround the entire edge of the frame, some petals appearing enormous and heavily blurred because they are only centimeters from the lens. The petals create a natural circular frame around her face and body. The extreme perspective makes the foreground petals appear gigantic while the woman remains proportionally realistic in the center.

One of her hands reaches gently toward the camera between the petals, creating dramatic forced perspective. Her hand is slightly oversized because of its proximity to the lens, with elegant almond-shaped glossy pastel-pink nails, delicate pearl rings and tiny crystal bracelets. Her fingers are anatomically correct, naturally positioned and realistically detailed.

The giant flower is surrounded by a magical pastel garden filled with additional oversized roses, peonies, tiny white daisies and delicate green leaves. Soft pink petals float through the air. Small transparent water droplets cling to the flower petals and sparkle in the sunlight.

Background: dreamy pastel-blue summer sky with soft white clouds visible between the enormous flower petals, creating a beautiful contrast with the pink floral environment. Gentle atmospheric haze gives the scene an ethereal fairytale feeling.

Color palette: blush pink, dusty rose, pastel pink, ivory white, pearl, soft green and pale sky blue.

Lighting: warm natural morning sunlight filtering through the petals, creating translucent glowing edges around the flower, soft highlights on the woman's hair and skin, delicate shadows across the petals and subtle sparkling reflections on the crystals. Soft cinematic bloom and dreamy atmospheric light.

Photography style: luxury floral fashion campaign, high-end editorial photography, surreal commercial photography, romantic dreamcore aesthetic, whimsical feminine fashion magazine, fairytale couture, hyper-realistic textures, realistic skin pores, individual hair strands, detailed flower petals, physically accurate fabric and crystal reflections.

Use a professional full-frame camera, 24mm ultra-wide-angle lens, extreme close perspective, camera physically positioned inside the flower, dramatic forced perspective, shallow depth of field, crisp focus on the woman's face and foreground hand, heavily blurred petals around the edges, subtle optical distortion, cinematic pastel color grading and fine film grain.

The image should feel like a real luxury fashion photograph captured from an impossible camera position inside a gigantic blooming flower, with believable natural materials, realistic lighting and photographic imperfections rather than an illustration.

No text, no logos, no watermark, no brand lettering, no extra fingers, no missing fingers, no fused fingers, no malformed hands, no duplicated flowers, no distorted face, no plastic skin, no CGI, no cartoon, no 3D render. Aspect ratio 3:4.`,
  },
  {
    id: 'xiaomi-17-pro-forced-perspective-ad',
    title: 'Xiaomi 17 Pro Forced-Perspective Tech Fashion Ad',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: '3:4 / 9:16',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img01.jpg',
    shortSummary:
      'Low-angle forced-perspective smartphone campaign featuring a lavender-braided model, glassmorphism UI callouts, and Leica camera specs.',
    proTip:
      'Swap the smartphone model, color palette, and UI callout labels to generate flagship tech ads for any hardware brand.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `Ultra-realistic premium smartphone advertisement, featuring a confident young woman in her early 20s with fair skin and sharp facial features, wearing sleek black cat-eye sunglasses. She has long, thick braided hair styled into an extended oversized braid, colored in soft lavender/purple tones matching the product theme.

She is captured in a dynamic low-angle cinematic pose, slightly twisting her torso while holding a Xiaomi 17 Pro smartphone toward the camera in a bold hero shot with strong forced perspective, the phone dominating the foreground.

The smartphone features a matte metallic lavender/purple finish, minimalistic body with rounded corners, and a large rectangular camera module. The module includes two large camera lenses on the left, a circular secondary display on the right showing a minimal purple gradient clock UI, Leica branding near the camera, a clean flash strip, and subtle Xiaomi branding at the bottom.

Outfit: fitted long-sleeve crop top in soft lavender/purple, paired with high-waisted muted grey/olive cargo pants, modern tech-fashion aesthetic.
Background: clean minimal gradient transitioning from light grey to soft lavender/purple tones, with subtle blurred large-scale typography for depth.
Lighting: soft studio lighting with neutral-to-cool tones, smooth skin illumination, controlled highlights on the phone edges, glossy reflections on camera lenses and display, minimal shadows, premium product photography style.
Composition: low-angle shot for a powerful look, subject positioned slightly left, phone dominating the right foreground, clean negative space for branding.
Futuristic UI overlays: thin minimal white/purple lines and nodes pointing to features with floating labels: “Leica Camera System” “Secondary Display Integration” “Ultra-Slim Premium Design”
Glassmorphism panel (bottom-left, soft purple tint) listing: “Flagship Performance” “Advanced AI Imaging” “Fast Charging” “Next-Gen Xiaomi AI”
Top corner text: “Xiaomi 17 Pro” in clean modern sans-serif typography.
Style: high-end flagship smartphone advertisement, futuristic, minimal, elegant. 8K, ultra-detailed, sharp focus, HDR, cinematic commercial photography.`,
  },
  {
    id: 'tokyo-double-exposure-travel-poster',
    title: 'Tokyo Double-Exposure Luxury Travel Poster',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: 'Editorial Poster',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img02.jpg',
    shortSummary:
      'Award-winning double-exposure destination campaign blending a traveler silhouette with Tokyo Tower, Shibuya neon, and cherry blossoms.',
    proTip:
      'Replace "TOKYO" and its landmarks (Tokyo Tower, Shibuya, Senso-ji) with any destination city to build instant tourism posters.',
    relatedLinkLabel: 'Apply: Logo & Brand Designer',
    relatedLinkHref: '/job-center',
    promptText: `Create image Ultra-premium destination marketing poster featuring a stylish modern traveler, created in an elegant double-exposure editorial style. A highly detailed cinematic portrait of a confident young traveler standing against a refined warm ivory-beige background, wearing a contemporary black jacket and minimalist travel backpack, casually holding a smartphone. The subject looks upward toward the distance with a sense of ambition, curiosity, and excitement for new experiences.

Within the silhouette, a stunning visual journey through Tokyo unfolds seamlessly. The composition blends iconic city elements including the illuminated skyline around Tokyo Tower, the vibrant neon streets of Shibuya Crossing, elegant traditional architecture inspired by Sensō-ji, cherry blossoms drifting through the scene, sleek high-speed trains, hidden lantern-lit alleyways, and panoramic city views glowing beneath a golden sunset. Soft clouds, distant birds, and atmospheric lighting create a powerful feeling of exploration and possibility.

Sophisticated modern typography occupies the right side of the layout with the headline "TOKYO" in large bold luxury lettering. Supporting travel campaign copy includes phrases such as "Discover the Extraordinary", "Where Tradition Meets Tomorrow", and "Every Street Tells a Story." Premium tourism branding, clean magazine-cover composition, minimalist luxury design language, balanced negative space, and subtle Japanese-inspired graphic accents.

Photorealistic double-exposure artwork, cinematic storytelling, ultra-realistic skin texture, golden-hour illumination, premium commercial photography, award-winning destination advertising design, 8K quality.`,
  },
  {
    id: 'aeterna-luxury-skincare-serum',
    title: 'Aeterna Botanical Luxury Skincare Product Shot',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: 'Product Hero',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img03.png',
    shortSummary:
      'Golden-hour commercial product photography of an amber glass serum bottle on weathered driftwood framed by white lilies and vanilla pods.',
    proTip:
      'Keep exact label wording in ALL CAPS so the generator renders clean, legible luxury packaging typography.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `Luxury skincare product photography, tall amber glass serum bottle with black pump cap and white minimal label reading AETERNA LUXURY SKINCARE RESTORATIVE SERUM VANILLA & BOTANICALS 50 ml, standing on a curved weathered driftwood branch, two fresh white lilies and green lily buds on either side, vanilla pods lying in foreground, warm golden-hour sunlight with long soft shadows, beige-brown textured background, water droplets on bottle, cinematic, ultra-realistic, premium commercial shot, 8K`,
  },
  {
    id: 'vivajuice-streetwear-beverage-ad',
    title: 'VIVAJUICE Forced-Perspective Streetwear Beverage Ad',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 3:4',
    aspectRatio: '3:4 Vertical',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img04.jpg',
    shortSummary:
      'Energetic eCommerce beverage poster with graffiti hallway backdrop, oversized forced-perspective bottle, and 4 clean feature badges.',
    proTip:
      'Ideal for D2C drink brands—swap "VIVAJUICE", flavor names, and the 4 feature badges for instant Meta ad creatives.',
    relatedLinkLabel: 'Apply: UI/UX & Web Designer',
    relatedLinkHref: '/job-center',
    promptText: `Create a premium modern beverage advertisement poster in a vertical 3:4 format featuring a stylish young female model crouching confidently in a bright urban indoor hallway with colorful graffiti wall art on one side and clean minimal architecture on the other, giving a trendy streetwear lifestyle vibe. The model wears casual fashionable clothes such as a red oversized jacket, white inner top, black joggers, and white sneakers, looking directly at the camera with a cool confident expression. In the foreground, a giant realistic fruit juice bottle is held toward the camera in forced perspective, dominating the composition with sharp focus and glossy reflections. The bottle should have a completely different fictional brand name such as “VIVAJUICE” in bold modern typography, with attractive fruit illustrations on the label and flavor text like “Sunrise Mango” or “Tropical Burst.” At the top left, place the brand logo and a catchy tagline like “Drink Fresh. Live Bold.” Across the top center, add huge bold overlapping typography reading “PURE AS NATURE” or “FRESH EVERY SIP” in contrasting colors like dark green and mint. Below the headline, include 4 clean icon-based feature badges in a row with text such as “NO ADDED SUGAR,” “100% NATURAL,” “NO PRESERVATIVES,” and “NOT FROM CONCENTRATE.” At the bottom right, display three smaller bottle variants in different flavors neatly arranged. Use soft natural lighting mixed with commercial studio polish, realistic shadows, shallow depth of field, glossy floor reflections, and a premium energetic eCommerce campaign aesthetic inspired by modern Instagram and billboard ads.`,
  },
  {
    id: 'architectural-dumplings-editorial-poster',
    title: 'Architectural Steamed Dumplings Swiss Editorial Poster',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 4:5',
    aspectRatio: '4:5 Editorial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img05.jpg',
    shortSummary:
      'Quiet-luxury 4:5 culinary magazine poster featuring geometric glass-like steam architecture, chef hands, and condensed typography.',
    proTip:
      'Describing steam as "layered translucent sheets and geometric folds" creates a signature editorial look.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `Vertical 4:5 editorial food poster featuring a single plate of handmade steamed dumplings arranged on a dark hammered ceramic dish over a charcoal stone countertop. The composition is centered and highly architectural.

A tall column of hot vapor rises directly above the dumplings and becomes the dominant graphic element. Instead of soft, fluffy steam, shape the vapor into layered translucent sheets, geometric folds, vertical planes, and overlapping glass-like structures, creating the feeling of an architectural monument built from heat.

Only the chef’s hands and forearms are visible. One arm enters naturally from the upper left in a clean ivory chef sleeve, delicately dropping fresh microgreens onto the dumplings. A second hand enters from the lower right, holding the edge of a round bamboo steamer, suggesting the dish has just been served. No face or full human figure.

The background is a flattened matte charcoal kitchen wall with minimal detail. Include only one functional object in the distance: a warm brushed-copper saucepan, softly out of focus.

Use a restrained palette of charcoal black, warm ivory, stone gray, muted copper, soft bamboo brown, and fresh herbal green. Dramatic directional restaurant lighting creates sculptural highlights on the dumplings, realistic moisture, gentle shadows, and visible heat.

Place an enormous translucent numeral “03” behind the rising vapor, partially obscured by the steam architecture and integrated into the composition rather than floating over it.

At the bottom, set the word “DUMPLINGS” in tall, narrow condensed editorial typography with generous letter spacing. Add very small secondary type around the edges for a refined culinary-magazine feel.

Minimal, premium, tactile, quiet luxury, food photography blended with Swiss editorial design and architectural poster composition. Heat, precision, ritual, stillness. No clutter, no cartoon styling, no excessive props. 4:5.`,
  },
  {
    id: 'hide-and-seek-fmcg-campaign-poster',
    title: 'Hide & Seek "Don\'t Just Snack" FMCG Campaign Poster',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 8K',
    aspectRatio: '4:5 Instagram',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img06.jpg',
    shortSummary:
      'Behance-caliber Swiss-grid FMCG poster colliding hyper-real macro cookie photography with bold overlapping geometric typography.',
    proTip:
      'Specifying composition percentages (Cookie 45%, Typography 25%, Packaging 20%, Graphic Elements 10%) enforces agency-level layout balance.',
    relatedLinkLabel: 'Apply: Logo & Brand Designer',
    relatedLinkHref: '/job-center',
    promptText: `Act as the Global Creative Director for Parle Hide & Seek, thinking like a collaboration between Parle Creative Studio, The Minimalist, Pentagram, Buck Design, AKQA, Spotify Design, Coca-Cola Global Design, Adobe MAX Featured Designers, and Behance Branding. Create a flagship Instagram campaign poster—not a biscuit advertisement—but a bold, scroll-stopping premium youth culture campaign. Reject generic food photography, floating biscuit packs, milk splash clichés, realistic café scenes, AI-generated FMCG clichés, cheap gradients, and busy compositions.

Campaign: DON’T JUST SNACK. Format: Instagram, 4:5 Vertical, 8K Ultra HD, Modern Graphic Design Poster, Premium FMCG Social Media Campaign. One oversized hyper-real freshly baked cookie dominates the composition, dramatically broken with molten chocolate chips, baked cracks, sugar crystals, natural crumbs, and suspended chocolate pieces interacting with the typography. The factory-accurate matte packaging sits confidently near the bottom right with natural reflections, perspective, and shadow—never floating. Build an abstract premium graphic world inspired by the cookie using oversized circular forms, paper-cut layers, curved ribbons, offset geometric blocks, halftone textures, and strong colour blocking.

Use massive bold geometric sans-serif typography occupying about 35% of the artwork with headlines like DON’T JUST SNACK. or CHIP. CRUNCH. SMILE., integrated so the cookie, crumbs, and chocolate chips overlap and partially hide the letters. Capture as if photographed on a Phase One XF IQ4 150MP with a Schneider Kreuznach 80mm LS. Composition: Cookie 45%, Typography 25%, Packaging 20%, Graphic Elements 10%, following a Swiss-inspired grid with controlled asymmetry. Negative Prompt: NO milk splash, NO pouring chocolate, NO floating packaging, NO realistic kitchen, NO wooden table, NO human models, NO cheap gradients.`,
  },
  {
    id: '3d-puzzle-city-diorama',
    title: '3D Interlocking Puzzle-Piece City Diorama',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 3D',
    aspectRatio: 'Collectible Diorama',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img07.jpg',
    shortSummary:
      'Playful collectible 3D miniature world built from interlocking raised puzzle pieces with custom city landmark and 3D lettering.',
    proTip:
      'Fill in [City], [Country], [Iconic Landmark], and [Famous For] (e.g. Jaipur / India / Hawa Mahal) to generate a viral city series.',
    relatedLinkLabel: 'Explore 3D Classrooms',
    relatedLinkHref: '/classrooms',
    promptText: `Create a charming 3D puzzle-piece travel scene of [City], [Country], designed as a single cohesive miniature world. Build the city from beautifully interlocking puzzle pieces, with [Iconic Landmark] as the central focal point. Surround it with recognizable local architecture, streets, trees, transportation, landscape, and small cultural details. Make the puzzle pieces slightly raised with visible seams, rounded edges, layered depth, and soft realistic shadows. Use a sophisticated palette inspired by the city, subtle handcrafted textures, warm studio lighting, clean cream background, playful yet premium collectible-diorama aesthetic. Add elegant 3D lettering: “[City]” and underneath “[Country] • [Famous For]”. Highly polished, cute, artistic, detailed, and instantly recognizable.`,
  },
  {
    id: 'monstera-cafe-product-enhancement',
    title: 'Minimalist Scandinavian Café & Monstera Product Ad',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 4:5',
    aspectRatio: '4:5 Editorial',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img08.jpg',
    shortSummary:
      'Clean 85mm f/2.0 luxury café background enhancement with lush Monstera leaves, creamy bokeh, and Scandinavian editorial typography.',
    proTip:
      'Upload your own product photo as an image reference—this prompt preserves 100% of the product shape while upgrading the studio backdrop.',
    relatedLinkLabel: 'Open PhotoLite AI Studio',
    relatedLinkHref: '/photolite',
    promptText: `Create a premium minimalist commercial food photography scene in a clean editorial bakery style. Professionally enhance the photo to make the product look more appetizing and suitable for commercial use. Do not alter the product in any way—preserve its original appearance, shape, texture, color, and proportions exactly as they are. Ratio 4:5.

Create a premium tropical minimalist café background with large lush Monstera Deliciosa leaves placed naturally behind the product: large mature Monstera leaves with rich emerald green color, soft blurred indoor café environment, bright white wall with subtle natural daylight, strong depth of field with creamy bokeh, leaves positioned asymmetrically around the frame creating natural framing without covering the product. No flowers, no wooden shelves, no hanging lights, no people.

Lighting: Natural morning daylight with soft highlights and gentle shadows. Color Palette: Emerald Green, Fresh White, Soft Neutral Grey, Natural Cream. Lens: 85mm DSLR, f/2.0, Shallow Depth of Field.

Typography (Minimal Editorial Style): Reserve the upper-left area as a clean typography zone with a minimalist left-aligned editorial text layout (Brand Name large & elegant; Product Name noticeably smaller below in dark charcoal). Maintain 8–12% margin from left and top edges with generous negative space. Avoid bold heavy fonts, script fonts, gradients, or drop shadows.`,
  },
  {
    id: 'pixar-video-game-movie-poster',
    title: 'Pixar-Style 3D Video Game Movie Poster Reimagining',
    category: 'Image Prompts',
    modelTag: 'Image Prompt · 3D CGI',
    aspectRatio: 'Movie Poster',
    previewImage: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img09.jpg',
    shortSummary:
      'Transform any classic or modern video game into a glossy Pixar-style 3D animated movie poster with expressive characters and title logo.',
    proTip:
      'Replace [Video Game] with titles like GTA Vice City, Zelda, Minecraft, or Red Dead Redemption for instant viral nostalgia posts.',
    relatedLinkLabel: 'Explore Celoris Creative Hub',
    relatedLinkHref: '/social',
    promptText: `Pixar-style movie poster reimagining of the video game [Video Game]. Feature the main characters as charming 3D CGI caricature characters with exaggerated, expressive features, big expressive eyes, and warm glossy Pixar-quality rendering. Compose it as an actual movie poster layout: main characters grouped in a dynamic hero pose, consistent with the game's iconic visual themes, color palette, and setting. Add a bold, playful animated-movie-style title logo at the top or bottom using a font and color treatment that matches the video game’s tone. Include a tagline in small text. Cinematic lighting, vibrant background that reflects the game's world. Professional studio-quality poster composition, high detail, glossy finish.`,
  },
];
