export const links = {
  github: 'https://github.com/babeetstha',
  linkedin: 'https://www.linkedin.com/in/babit-shrestha-052837178/',
  email: 'babeetstha@gmail.com',
  phone: '+977 9803258844',
  cv: '/Babit_Shrestha_CV.pdf',
}

export const navLinks = [
  { label: 'About', id: 'about' },
  { label: 'Experience', id: 'experience' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Education', id: 'education' },
  { label: 'Contact', id: 'contact' },
]

export const summary = [
  'Database Administrator at F1Soft International, responsible for database administration, performance tuning, replication, backup and disaster recovery across international sites.',
  'Before that, I spent 4+ years as a Software Engineer in enterprise banking, developing SQL and stored procedures on Oracle and Microsoft SQL Server, building ETL workflows in Pentaho, and supporting Finacle and Connect24.',
  "I combine a developer's understanding of how applications use data with a DBA's focus on availability, consistency and speed.",
]

// What the character says on the normal page, shown like subtitles.
export const intro = {
  greeting: "Hi, I'm Babit",
  lines: [
    "I'm a Database Administrator at F1Soft International.",
    'Before that, I spent 4+ years as a Software Engineer in banking.',
    'Now I keep databases fast, backed up and in sync.',
  ],
}

export const facts = [
  ['Location', 'Kathmandu, Nepal'],
  ['Years of experience', '4+'],
  ['Projects completed', '10+'],
  ['Technologies', '15+'],
]

export const experiences = [
  {
    role: 'Database Administrator',
    company: 'F1Soft International Pvt. Ltd.',
    duration: 'Nov 2026 – Present',
    type: 'Full-time',
    responsibilities: [
      'Administer, configure and maintain database servers across international sites',
      'Monitor performance, tune queries and indexes, and manage capacity planning',
      'Manage backups, disaster recovery, security and access controls across regions',
      'Own replication setup, monitoring and troubleshooting to keep data consistent',
      'Maintain and optimize databases and queries that support enterprise reporting',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'CAS Total Solutions',
    duration: 'Oct 2022 – Nov 2026',
    type: 'Full-time',
    responsibilities: [
      'Developed and optimized SQL queries, stored procedures, and functions',
      'Built and maintained ETL workflows using Pentaho Data Integration',
      'Performed data extraction, transformation, and loading operations',
      'Improved query performance and handled database troubleshooting',
      'Automated repetitive tasks using Bash scripting',
    ],
  },
  {
    role: 'Software Engineer Intern',
    company: 'CAS Total Solutions',
    duration: 'Aug 2022 – Oct 2022',
    type: 'Internship',
    responsibilities: [
      'Assisted in SQL development and database maintenance tasks',
      'Supported ETL job execution, testing, and monitoring',
      'Learned enterprise data handling practices and standards',
    ],
  },
]

export const skillGroups = [
  { title: 'Programming and tools', skills: ['Python', 'Bash Scripting', 'JavaScript', 'C / C++', 'GitHub'] },
  { title: 'ETL and integration', skills: ['Data Pipelines', 'Data Transformation', 'Pentaho Data Integration'] },
  { title: 'SQL', skills: ['Stored Procedures', 'Subqueries & CTEs', 'Complex Queries & Joins', 'Query Optimization'] },
  { title: 'Databases', skills: ['MS SQL Server', 'Oracle', 'PostgreSQL', 'MySQL'] },
]

// Each pair joins skills in neighbouring groups, left to right.
export const skillEdges = [
  ['Python', 'Data Pipelines'],
  ['Python', 'Data Transformation'],
  ['Bash Scripting', 'Data Pipelines'],
  ['Data Pipelines', 'Stored Procedures'],
  ['Data Transformation', 'Stored Procedures'],
  ['Data Transformation', 'Subqueries & CTEs'],
  ['Pentaho Data Integration', 'Complex Queries & Joins'],
  ['Stored Procedures', 'MS SQL Server'],
  ['Stored Procedures', 'Oracle'],
  ['Stored Procedures', 'PostgreSQL'],
  ['Stored Procedures', 'MySQL'],
  ['Subqueries & CTEs', 'MS SQL Server'],
  ['Subqueries & CTEs', 'Oracle'],
  ['Subqueries & CTEs', 'PostgreSQL'],
  ['Subqueries & CTEs', 'MySQL'],
  ['Complex Queries & Joins', 'MS SQL Server'],
  ['Complex Queries & Joins', 'Oracle'],
  ['Complex Queries & Joins', 'PostgreSQL'],
  ['Complex Queries & Joins', 'MySQL'],
  ['Query Optimization', 'MS SQL Server'],
  ['Query Optimization', 'Oracle'],
  ['Query Optimization', 'PostgreSQL'],
  ['Query Optimization', 'MySQL'],
]

export const projects = [
  {
    title: 'School Management System',
    meta: 'PHP, MySQL, HTML/CSS, JavaScript',
    body: 'A comprehensive system to manage student records, grades, attendance, and academic operations in educational institutions.',
  },
  {
    title: 'Online Food Ordering System',
    meta: 'Django, Python, PostgreSQL, Bootstrap',
    body: 'Full-featured food ordering platform with menu management, cart functionality, and order tracking built with Django.',
  },
  {
    title: 'Online Shop',
    meta: 'Python, Django, SQLite, CSS',
    body: 'E-commerce application with product listings, user authentication, shopping cart, and checkout functionality.',
  },
]

export const education = [
  {
    title: 'Bachelor of Science, Information Technology',
    meta: 'Jan 2024 – Present',
    body: 'Asia Pacific University of Technology and Innovation (APU / APIIT)',
  },
  {
    title: 'High School Diploma, Information Technology',
    meta: '2018 – 2022',
    body: 'Nepal Banepa Polytechnic Institute',
  },
]

export const certifications = [
  {
    title: 'AWS Academy Graduate - Cloud Foundations - Training Badge',
    meta: 'Issued Oct 2026',
    body: 'Amazon Web Services (AWS)',
    href: 'https://www.credly.com/badges/e06bae30-4634-4b50-bd7c-de7c6421d9cc',
  },
  {
    title: 'Introduction to APIs in Python',
    meta: 'Issued Sep 2026',
    body: 'DataCamp',
    href: 'https://www.datacamp.com/statement-of-accomplishment/course/c581717f652c440100cbf2d5e96870475100b2b8',
  },
]
