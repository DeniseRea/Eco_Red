import type { SVGProps } from 'react'

const shapes = {
  brand: <><path d="M3 16c4 0 5-3 7-7l2-4 2 4c2 4 3 7 7 7"/><path d="M6 19c3.5 0 5-1.5 6-4 1 2.5 2.5 4 6 4"/></>,
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/></>,
  list: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2m-6 6h6m-6 5h6"/></>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
  route: <><circle cx="6" cy="18" r="2"/><path d="M8 18h8a4 4 0 0 0 0-8H8a3 3 0 0 1 0-6h5m-2-2 2 2-2 2"/></>,
  disclosure: <path d="m6 9 6 6 6-6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  smoke: <path d="M3 8h12a2.5 2.5 0 1 0-2.5-2.5M3 12h16a2 2 0 1 1-2 2M3 16h6a2.5 2.5 0 1 1-2.5 2.5"/>,
  fire: <path d="M12 22c-4 0-7-2.6-7-6.5 0-2.4 1.2-4.7 3-6.2.2 2 1.3 3 2 3.2C10 9 13 7 12 2c4 2.8 7 7.3 7 12.8 0 4.2-2.7 7.2-7 7.2zm0 0c-2 0-3-1.2-3-2.8 0-1.5 1.7-3 3-4.2 1.4 1.2 3 2.6 3 4.2 0 1.6-1 2.8-3 2.8z"/>,
  leaf: <><path d="M20 4C10 4 5 7.5 5 13a6 6 0 0 0 6 6c5.5 0 9-5 9-15z"/><path d="M4 21 15 10"/></>,
  target: <><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-8-2.9 18 18 0 0 1-6-6 18 18 0 0 1-2.9-8A2 2 0 0 1 5 2.8h3a2 2 0 0 1 2 1.7l.6 2.8a2 2 0 0 1-.5 2.1L9 10.7a14 14 0 0 0 5.3 5.3l1.3-1.1a2 2 0 0 1 2.1-.5l2.6.6a2 2 0 0 1 1.7 1.9z"/>,
  alert: <><path d="M10.3 4.5 2.8 18A1.5 1.5 0 0 0 4 20.3h16A1.5 1.5 0 0 0 21.2 18L13.7 4.5a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"/></>,
}

export type IconName = keyof typeof shapes

export function CitizenIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
      {shapes[name]}
    </svg>
  )
}
