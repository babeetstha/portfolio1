import Section from '../components/Section'
import Disclosure from '../components/Disclosure'
import { projects } from '../data'

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      <Disclosure items={projects} />
    </Section>
  )
}
