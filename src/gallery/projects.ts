import type { CategoryId, GalleryProject } from './types'

export const categories: { id: CategoryId; label: string }[] = [
  { id: 'games', label: 'Games' },
  { id: 'computer', label: 'Computer Applications' },
  { id: 'mobile', label: 'Mobile Applications' },
]

/**
 * All gallery content lives here. Cards are shown in the order of this list.
 * See "My Gallery" in README.md for how to add projects, screenshots and videos.
 */
export const projects: GalleryProject[] = [
  {
    id: 'neon-runner',
    title: 'Neon Runner',
    type: 'PC Game',
    categories: ['games'],
    device: 'monitor',
    featured: true,
    summary: 'A fast-paced arcade game built around timing, speed and precision.',
    description:
      'Neon Runner is a fast arcade experience focused on responsive movement, dramatic lighting and replayable score-chasing gameplay.',
    features: ['Responsive movement system', 'Procedural obstacle runs', 'Online-ready high score flow'],
    technologies: ['Unity'],
    platforms: ['PC'],
    media: [
      { type: 'image', alt: 'Neon Runner gameplay screenshot' },
      { type: 'video', alt: 'Neon Runner gameplay video' },
      { type: 'image', alt: 'Neon Runner menu screenshot' },
    ],
    links: [{ label: 'Project page', href: '/projects/neon-runner' }],
  },
  {
    id: 'mobile-game-placeholder',
    title: 'Mobile Game Title',
    type: 'Mobile Game',
    categories: ['games', 'mobile'],
    device: 'phone-landscape',
    placeholder: true,
    summary: 'Placeholder entry. Add a one-sentence pitch for your mobile game here.',
    description: 'Placeholder entry. Describe the gameplay, the goal of the project and what you built.',
    features: ['First key feature', 'Second key feature', 'Third key feature'],
    technologies: ['Game engine', 'Language'],
    platforms: ['Android', 'iOS'],
    media: [
      { type: 'image', alt: 'Landscape gameplay screenshot' },
      { type: 'video', alt: 'Gameplay video' },
      { type: 'image', alt: 'Portrait menu screenshot', device: 'phone-portrait' },
    ],
  },
  {
    id: 'taskflow',
    title: 'TaskFlow',
    type: 'Web Application',
    categories: ['computer'],
    device: 'browser',
    summary: 'A focused productivity dashboard for organizing work with clarity.',
    description:
      'TaskFlow gives small teams a clear view of priorities, deadlines and progress without adding unnecessary complexity.',
    features: ['Drag-and-drop task boards', 'Team progress dashboard', 'Responsive workspace layout'],
    technologies: ['React', 'TypeScript'],
    platforms: ['Web'],
    media: [
      { type: 'image', alt: 'TaskFlow board screenshot' },
      { type: 'image', alt: 'TaskFlow dashboard screenshot' },
      { type: 'video', alt: 'TaskFlow demo video' },
    ],
    links: [{ label: 'Project page', href: '/projects/taskflow' }],
  },
  {
    id: 'mobile-app-placeholder',
    title: 'Mobile App Title',
    type: 'Mobile Application',
    categories: ['mobile'],
    device: 'phone-portrait',
    placeholder: true,
    summary: 'Placeholder entry. Add a one-sentence summary of your mobile app here.',
    description: 'Placeholder entry. Describe the problem the app solves and what you built.',
    features: ['First key feature', 'Second key feature', 'Third key feature'],
    technologies: ['Framework', 'Language'],
    platforms: ['Android', 'iOS'],
    media: [
      { type: 'image', alt: 'Home screen screenshot' },
      { type: 'image', alt: 'Detail screen screenshot' },
      { type: 'video', alt: 'App demo video' },
    ],
  },
  {
    id: 'studio-os',
    title: 'Studio OS',
    type: 'Digital Product',
    categories: ['computer'],
    device: 'laptop',
    summary: 'A flexible workspace concept for creative teams and digital makers.',
    description:
      'Studio OS is a unified workspace concept for independent creators who want their ideas, projects and daily process in one place.',
    features: ['Modular project workspace', 'Quick capture notes', 'Focused dark-mode interface'],
    // Empty lists are hidden on the page. Fill these in when known.
    technologies: [],
    platforms: [],
    media: [
      { type: 'image', alt: 'Studio OS workspace screenshot' },
      { type: 'image', alt: 'Studio OS notes screenshot' },
    ],
    links: [{ label: 'Project page', href: '/projects/studio-os' }],
  },
  {
    id: 'web-game-placeholder',
    title: 'Web Game Title',
    type: 'Web Game',
    categories: ['games'],
    device: 'browser',
    placeholder: true,
    summary: 'Placeholder entry. Add a one-sentence pitch for your browser game here.',
    description: 'Placeholder entry. Describe the gameplay, the goal of the project and what you built.',
    features: ['First key feature', 'Second key feature', 'Third key feature'],
    technologies: ['Game engine', 'Language'],
    platforms: ['Web'],
    media: [
      { type: 'image', alt: 'Gameplay screenshot' },
      { type: 'video', alt: 'Gameplay video' },
    ],
    // Example of a button that also appears on the card:
    // links: [{ label: 'Live Demo', href: 'https://example.com', primary: true }],
  },
]
