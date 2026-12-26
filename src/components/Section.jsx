import { Stop } from './Flow'

export default function Section({ id, title, children, onReach }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="section-head">
        <Stop onReach={onReach} />
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      {children}
    </section>
  )
}
