// The map. x runs left to right and z runs towards the camera.

export const BOUNDS = { x: 66, z: 52 }
export const START = { x: -10, z: 31, heading: -Math.PI / 2 }
export const PAD = 6
export const HOST = { x: -27, z: 16.5, r: 1 }

// `sign` moves a stop's name when the road would run through it.
export const STOPS = [
  { id: 'about', name: 'About', x: -35, z: 20, mark: { x: -53, z: 6, r: 7 } },
  { id: 'experience', name: 'Experience', x: -41, z: -14, sign: [15, 0], mark: { x: -53, z: -22, r: 5.5 } },
  { id: 'skills', name: 'Skills', x: -8, z: -33, mark: { x: -10, z: -45, r: 5.5 } },
  { id: 'projects', name: 'Projects', x: 29, z: -28, mark: { x: 33, z: -41, r: 7 } },
  { id: 'education', name: 'Education', x: 44, z: 4, sign: [14, 2], mark: { x: 56, z: -6, r: 4.5 } },
  { id: 'contact', name: 'Contact', x: 18, z: 29, mark: { x: 20, z: 17, r: 3 } },
]

export const ROAD = [[-10, 31], ...STOPS.map(s => [s.x, s.z])]

/** Challenges played by driving. The others are played in the panel. */
export const DRIVES = {
  about: {
    kind: 'collect',
    items: [
      { x: -24, z: 9, label: 'Kathmandu, Nepal' },
      { x: -36, z: 3, label: '4+ years' },
      { x: -50, z: 27, label: '10+ projects' },
      { x: -28, z: 36, label: '15+ technologies' },
    ],
  },
  skills: {
    kind: 'gates',
    items: [
      { x: -2, z: -16, label: 'Extract' },
      { x: 13, z: -20, label: 'Transform' },
      { x: -19, z: -18, label: 'Load' },
    ],
  },
  education: {
    kind: 'collect',
    seconds: 30,
    items: [
      { x: 31, z: 2, label: 'Diploma' },
      { x: 34, z: -13, label: 'BSc in IT' },
      { x: 51, z: 20, label: 'AWS badge' },
      { x: 35, z: 22, label: 'Python APIs' },
    ],
  },
  contact: { kind: 'honk', times: 3, items: [] },
}
