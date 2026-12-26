import Section from '../components/Section'
import Disclosure from '../components/Disclosure'
import { certifications, education } from '../data'

export default function Education() {
  return (
    <Section id="education" title="Education and certifications">
      <Disclosure items={education} />
      <h3 className="sub">Certifications</h3>
      <Disclosure items={certifications} />
    </Section>
  )
}
