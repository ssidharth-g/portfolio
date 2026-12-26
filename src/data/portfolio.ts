/*
  ALL SITE CONTENT AND PROJECT DATA LIVES HERE.

  To add a piece:
  1. Drop the file in public/work/motion, public/work/posters, public/work/3d or public/work/ai-motion.
     For a video, add a poster image next to it too.
  2. Add one object to `projects` at the bottom of this file.
  3. Run `npm run build` (or `bun run build`).

  File paths are relative to the `public` folder, so do not start them with a slash.
  See README.md for the full walkthrough.
*/

export type GroupId = 'motion' | 'posters' | '3d' | 'ai-motion'
export type ProjectKind = 'video' | 'image'

export interface Project {
  /** Unique short name. Use it for file names too. */
  id: string
  title: string
  group: GroupId
  /** 'video' plays inline as a muted loop and opens with controls. 'image' shows a still. */
  kind: ProjectKind
  /** Video (.mp4) or image (.webp, .jpg, .png), relative to public/. */
  file: string
  /** Poster frame for a video. Not used for images. */
  poster?: string
  /** Set true when the video has audio, so the lightbox shows a sound control. */
  hasSound?: boolean
  /** Optional card frame ratio. Motion and 3D default to 9 / 16. */
  aspect?: '16 / 9' | '4 / 5' | '9 / 16'
  /** What it was made for: client, brief or purpose. */
  madeFor: string
  description: string
  role: string
  tools: string[]
  year: string
  /** Set true to make one motion piece span the full row. The frame keeps its ratio. */
  featured?: boolean
}

export interface Group {
  id: GroupId
  /** Used for the section id and nav link, for example #motion. */
  anchor: string
  /** Small number shown before the group title. */
  index: string
  label: string
  description: string
  /** Optional link shown under the group grid. */
  more?: { label: string; href: string }
}

export const groups: Group[] = [
  {
    id: '3d',
    anchor: 'three-d',
    index: '01',
    label: '3D',
    description:
      'Campaign reels modelled in Blender and finished in After Effects, for social posts and launches.',
    more: { label: 'More 3D works', href: 'https://www.artstation.com/black_star' },
  },
  {
    id: 'motion',
    anchor: 'motion',
    index: '02',
    label: 'Motion',
    description:
      'Short social reels and stories for Innopay and innopaybus, plus an open motion study in grey and violet.',
  },
  {
    id: 'ai-motion',
    anchor: 'ai-motion',
    index: '03',
    label: 'AI motion graphics',
    description: 'AI generated videos, put together in after effects',
  },
  {
    id: 'posters',
    anchor: 'posters',
    index: '04',
    label: 'Posters',
    description:
      'Campaign and social posters, from festive greetings to game-style launches, each built around one clear idea.',
  },
]

export const site = {
  name: 'Sidharth',
  /** Hero portrait, relative to public/. */
  portrait: 'portrait/sidharth.webp',
  title: '3D Generalist | Motion Designer',
  portfolioLabel: 'Portfolio — 2026',
  bio: '3D artist with 5+ years of experience across the full production pipeline, with hands-on motion design and AI-driven visual work.',
  scrollCue: 'Recent projects',

  nav: [
    { label: '3D', href: '#three-d' },
    { label: 'Motion', href: '#motion' },
    { label: 'AI Motion', href: '#ai-motion' },
    { label: 'Posters', href: '#posters' },
    { label: 'Contact', href: '#contact' },
  ],

  cv: {
    label: 'Download CV',
    file: 'cv/sidharth-cv.pdf',
    downloadName: 'Sidharth-CV.pdf',
  },

  work: {
    kicker: 'Recent projects',
    title: 'Recent',
    titleAccent: 'projects',
    summary:
      'Posters, motion and 3D, made with the same eye for rhythm, weight and space.',
  },

  contact: {
    kicker: 'Contact',
    heading: 'Let’s make',
    headingAccent: 'something move.',
    body: 'For commissions, full-time roles and collaborations, write to me. Based in Bangalore, Karnataka.',
    email: 'sidharthg014@gmail.com',
    socialsLabel: 'Contact and social links',
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sidharth-g' },
      { label: 'ArtStation', href: 'https://www.artstation.com/black_star' },
      { label: 'Instagram', href: 'https://www.instagram.com/ss.i.dd/' },
      { label: '+91 8971283958', href: 'tel:+918971283958' },
    ],
  },

  footer: {
    copyright: '© 2026 Sidharth',
    note: '3D Generalist | Motion Designer',
    backToTop: 'Back to top',
  },

  ui: {
    skipToContent: 'Skip to content',
    homeLabel: 'Sidharth, back to top',
    mainNavLabel: 'Main',
    pieceCount: (count: number) => (count === 1 ? '1 piece' : `${count} pieces`),
    preview: 'Preview',
    playing: 'Playing',
    playPreview: 'Play preview',
    pausePreview: 'Pause preview',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    close: 'Close',
    dialogLabel: 'Project details',
    previous: 'Previous',
    next: 'Next',
    madeFor: 'Made for',
    role: 'Role',
    tools: 'Tools',
    year: 'Year',
  },
}

/*
  ----------------------------------------------------------------------------
  PROJECTS
  Order here is the order on the page and in the lightbox.
  3D first, then Motion, then AI motion graphics, then Posters.
  ----------------------------------------------------------------------------
*/

export const projects: Project[] = [
  /* -------------------------------------------------------------------- 3D */
  {
    id: 'innopay-golden-season-intro',
    title: 'Innopay — Golden Season Intro',
    group: '3d',
    kind: 'video',
    file: 'work/3d/innopay-golden-season-intro.mp4',
    poster: 'work/3d/innopay-golden-season-intro-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'Innopay · Golden Season campaign launch',
    description:
      'A gold and purple gem intro for Innopay’s Golden Season campaign, built around the line “the purity of 24K gold”.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-buy-gold-get-silver',
    title: 'Innopay — Buy Gold, Get Silver',
    group: '3d',
    kind: 'video',
    file: 'work/3d/innopay-buy-gold-get-silver.mp4',
    poster: 'work/3d/innopay-buy-gold-get-silver-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'Innopay · Golden Season campaign launch',
    description:
      'A Golden Season social reel that opens on gold and ends with “Buy gold get silver”.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-reward-reveal',
    title: 'Innopay — Reward Reveal',
    group: '3d',
    kind: 'video',
    file: 'work/3d/innopay-reward-reveal.mp4',
    poster: 'work/3d/innopay-reward-reveal-poster.webp',
    aspect: '9 / 16',
    madeFor: 'Innopay · Golden Season campaign launch',
    description:
      'A gold shield coin reveal on a dark grid for the Innopay Golden Season rewards.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },
  {
    id: 'varn-logo-reveal',
    title: 'VARN — Logo Reveal',
    group: '3d',
    kind: 'video',
    file: 'work/3d/varn-logo-reveal.mp4',
    poster: 'work/3d/varn-logo-reveal-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'VARN · Brand and social',
    description:
      'A cloth reveal forms the gold VARN wordmark.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },
  {
    id: 'varn-mura',
    title: 'VARN — Mura Edition',
    group: '3d',
    kind: 'video',
    file: 'work/3d/varn-mura.mp4',
    poster: 'work/3d/varn-mura-poster.webp',
    aspect: '4 / 5',
    madeFor: 'VARN · Brand and social',
    description:
      'The VARN Mura Edition tee floats with clouds and a whale.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },
  {
    id: 'epayrent-rent-on-credit',
    title: 'ePayRent — Rent on Credit',
    group: '3d',
    kind: 'video',
    file: 'work/3d/epayrent-rent-on-credit.mp4',
    poster: 'work/3d/epayrent-rent-on-credit-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'ePayRent · Credit card rent campaign',
    description:
      'An ePayRent promo with phone screens and a voiceover on paying rent by credit card.',
    role: '3D and animation',
    tools: ['Blender', 'After Effects'],
    year: '2026',
  },

  /* ---------------------------------------------------------------- Motion */
  {
    id: 'innopay-refer-and-earn',
    title: 'Innopay — Refer & Earn',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopay-refer-and-earn.mp4',
    poster: 'work/motion/innopay-refer-and-earn-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'Innopay · Rewards Season refer and earn',
    description:
      'A sticker-led reel for the Innopay Rewards Season refer and earn program. Sticker lettering, gift boxes and a rewards card pop against a violet burst.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-digital-dhanteras',
    title: 'Innopay — Digital Dhanteras',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopay-digital-dhanteras.mp4',
    poster: 'work/motion/innopay-digital-dhanteras-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'Innopay × MMTC-PAMP · Digital Dhanteras',
    description:
      'A Dhanteras reel for Innopay and MMTC-PAMP. Clouds and sparkles give way to gold coins and the “Celebrate Digital Dhanteras” lockup.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopaybus-blr-to-hyd',
    title: 'innopaybus — BLR to HYD',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopaybus-blr-to-hyd.mp4',
    poster: 'work/motion/innopaybus-blr-to-hyd-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'innopaybus · Bus booking offer',
    description:
      'A bus booking offer reel for innopaybus. A phone slides through the BLR to HYD route and lands on 10% off first bus booking with the code FIRSTBUS10.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-fill-your-wallet',
    title: 'Innopay — Fill Your Wallet with Rewards',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopay-fill-your-wallet.mp4',
    poster: 'work/motion/innopay-fill-your-wallet-poster.webp',
    aspect: '9 / 16',
    madeFor: 'Innopay · Rewards Season story',
    description:
      'A rewards story that stacks coins into a money bag, ending on the line “Fill your wallet with rewards!” over violet.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-their-goal-your-assist',
    title: 'Innopay — Their Goal, Your Assist',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopay-their-goal-your-assist.mp4',
    poster: 'work/motion/innopay-their-goal-your-assist-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'Innopay · Rewards offer',
    description:
      'A rewards reel with discount cards for PVR, Decathlon, Cinepolis and GIVA floating through a violet frame. The lines “Their goal. Your assist.” and “Tiny box. Huge feelings.” lead into the Innopay logo.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopaybus-559-am',
    title: 'innopaybus — 5:59 AM',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/innopaybus-559-am.mp4',
    poster: 'work/motion/innopaybus-559-am-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'innopaybus · Brand reel',
    description:
      'An innopaybus brand reel built around a 6:00 AM alarm. A scroll through misty hills carries the line “Me in my dreams at 5:59 AM” and ends on the innopaybus logo.',
    role: 'Motion design and animation',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'sample-motion-04',
    title: 'Fuse field - Motion study',
    group: 'motion',
    kind: 'video',
    file: 'work/motion/sample-motion-04.mp4',
    poster: 'work/motion/sample-motion-04-poster.webp',
    aspect: '16 / 9',
    featured: true,
    madeFor: 'Motion study',
    description:
      'A motion study: a field of dots in grey and violet, breathing in a slow wave across a dark grid.',
    role: 'Motion design and systems',
    tools: ['After Effects', 'Figma'],
    year: '2025',
  },

  /* -------------------------------------------------------- AI motion graphics */
  {
    id: 'tshirt-campaign-01',
    title: 'T-shirt Campaign 01',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/T-shirtCampaign_01.mp4',
    poster: 'work/ai-motion/T-shirtCampaign_01-poster.webp',
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'tshirt-campaign-02',
    title: 'T-shirt Campaign 02',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/T-shirtCampaign_02.mp4',
    poster: 'work/ai-motion/T-shirtCampaign_02-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'environment-day',
    title: 'Environment Day',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/EnvironmentDay.mp4',
    poster: 'work/ai-motion/EnvironmentDay-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'gift-card-campaign',
    title: 'Gift Card Campaign',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/GiftCard-Campaign.mp4',
    poster: 'work/ai-motion/GiftCard-Campaign-poster.webp',
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'tshirt-reel',
    title: 'T-shirt Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/T-shirt_Reel_.mp4',
    poster: 'work/ai-motion/T-shirt_Reel_-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'bus-booking-reel',
    title: 'Bus Booking Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/Busbooking_reel.mp4',
    poster: 'work/ai-motion/Busbooking_reel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'bus-reel',
    title: 'Bus Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/busReel.mp4',
    poster: 'work/ai-motion/busReel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'cc-payment-reel',
    title: 'CC Payment Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/CC-payment-Reel.mp4',
    poster: 'work/ai-motion/CC-payment-Reel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'credit-card-bill-reel',
    title: 'Credit Card Bill Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/creditcardbill-reel.mp4',
    poster: 'work/ai-motion/creditcardbill-reel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'delulu-15th-july',
    title: 'Delulu 15th July',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/delulu_15thJuly_v01.mp4',
    poster: 'work/ai-motion/delulu_15thJuly_v01-poster.webp',
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'giftcard-reel',
    title: 'Giftcard Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/Giftcard-Reel.mp4',
    poster: 'work/ai-motion/Giftcard-Reel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },
  {
    id: 'innopay-bill-reel',
    title: 'Innopay Bill Reel',
    group: 'ai-motion',
    kind: 'video',
    file: 'work/ai-motion/innopaybill-reel.mp4',
    poster: 'work/ai-motion/innopaybill-reel-poster.webp',
    hasSound: true,
    aspect: '9 / 16',
    madeFor: 'AI motion graphics',
    description:
      'AI generated video, put together in After Effects.',
    role: 'AI motion graphics',
    tools: ['After Effects'],
    year: '2026',
  },

  /* --------------------------------------------------------------- Posters */
  {
    id: 'varn-eid-mubarak',
    title: 'VARN — Eid Mubarak',
    group: 'posters',
    kind: 'image',
    file: 'work/posters/Ramzan_Varn-01.png',
    madeFor: 'VARN · Ramadan and Eid greeting',
    description:
      'A Ramadan and Eid greeting post with a gold crescent and hanging lanterns on burgundy.',
    role: 'Design',
    tools: ['After Effects', 'Photoshop'],
    year: '2026',
  },
  {
    id: 'varn-festive-post',
    title: 'VARN — Festive Post',
    group: 'posters',
    kind: 'image',
    file: 'work/posters/Varn13thStory.png',
    madeFor: 'VARN · Festive campaign',
    description:
      'A festive street portrait featuring the VARN goddess-print tee and a VARN bag in a moving crowd.',
    role: 'Design',
    tools: ['After Effects', 'Photoshop'],
    year: '2026',
  },
  {
    id: 'innopay-rewards-season',
    title: 'Innopay — Rewards Season',
    group: 'posters',
    kind: 'image',
    file: 'work/posters/Dec18_Story.png',
    madeFor: 'Innopay · Rewards Season campaign launch',
    description:
      'A pixel-art road and game-style post for Innopay’s Rewards Season refer and earn campaign.',
    role: 'Design',
    tools: ['Photoshop', 'After Effects'],
    year: '2026',
  },
]
