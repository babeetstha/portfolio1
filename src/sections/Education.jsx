import { motion } from 'framer-motion'
import SectionTitle from '../ui/SectionTitle'
import GlassCard from '../ui/GlassCard'
import { FiAward, FiBookOpen, FiExternalLink } from 'react-icons/fi'

const education = [
  {
    title: 'Bachelor of Science, Information Technology',
    issuer: 'Asia Pacific University of Technology and Innovation (APU / APIIT)',
    date: 'Jan 2024 – Present',
  },
  {
    title: 'High School Diploma, Information Technology',
    issuer: 'Nepal Banepa Polytechnic Institute',
    date: '2018 – 2022',
  },
]

const certifications = [
  {
    title: 'AWS Academy Graduate - Cloud Foundations - Training Badge',
    issuer: 'Amazon Web Services (AWS)',
    date: 'Issued Oct 2026',
    href: 'https://www.credly.com/badges/e06bae30-4634-4b50-bd7c-de7c6421d9cc',
  },
  {
    title: 'Introduction to APIs in Python',
    issuer: 'DataCamp',
    date: 'Issued Sep 2026',
    href: 'https://www.datacamp.com/statement-of-accomplishment/course/c581717f652c440100cbf2d5e96870475100b2b8',
  },
]

const groups = [
  { title: 'Education', icon: <FiBookOpen className="text-blue-400" size={22} />, color: 'from-blue-500 to-purple-600', items: education },
  { title: 'Certifications', icon: <FiAward className="text-green-400" size={22} />, color: 'from-green-500 to-teal-500', items: certifications },
]

export default function Education() {
  return (
    <section id="education" className="py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle title="Education & Certifications" subtitle="What I've studied" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((group, i) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <GlassCard className="p-6 h-full">
                <div className="flex items-center gap-3 mb-5">
                  {group.icon}
                  <h3 className={`font-semibold text-lg bg-gradient-to-r ${group.color} bg-clip-text text-transparent`}>
                    {group.title}
                  </h3>
                </div>
                <ul className="space-y-5">
                  {group.items.map(item => (
                    <li key={item.title}>
                      <p className="text-gray-800 dark:text-gray-200 font-medium">{item.title}</p>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{item.issuer}</p>
                      <p className="text-gray-600 dark:text-gray-500 text-sm">{item.date}</p>
                      {item.href && (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Show credential: ${item.title}`}
                          className="inline-flex items-center gap-1 mt-1 text-sm text-blue-500 dark:text-blue-400 hover:underline"
                        >
                          Show credential <FiExternalLink size={14} />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
