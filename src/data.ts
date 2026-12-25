export interface Project {
  id: string
  name: string
  category?: string
  tech: string
  description: string
  problem: string
  solution: string
  images: { src: string; alt: string; title: string }[]
  links: { href: string; title: string }[]
}
export const projects: Project[] = [
  {
    id: 'vidly',
    name: 'Vidly',
    tech: 'React · Node.js · Express · MongoDB',
    description: 'A movie rental system that tracks stock, calculates fees and handles returns.',
    problem:
      'Managing movie rentals, tracking available copies, maintaining customer records, and handling returns manually can be difficult and error-prone.',
    solution:
      'Built a movie rental management system with movie catalog management, customer records, rental tracking, automatic stock updates, and return handling.',
    images: [
      {
        src: 'movies.png',
        alt: 'Vidly movie catalog with genre filters, rental rates and stock counts',
        title: 'Movie catalog',
      },
      {
        src: 'vidlogin.png',
        alt: 'Vidly sign-in page',
        title: 'Sign in',
      },
    ],
    links: [
      {
        href: 'https://github.com/myaccounton/Vidly-Project',
        title: 'GitHub ↗',
      },
      {
        href: 'https://vidly-frontend-vhim.onrender.com/',
        title: 'Live demo ↗',
      },
    ],
  },
  {
    id: 'examedge',
    name: 'ExamEdge',
    tech: 'React · Node.js · Express · MongoDB',
    description:
      'An exam platform where students take tests and review results, and administrators manage questions.',
    problem:
      'Students need a centralized platform to attempt online tests and track performance, while administrators need secure exam and question management.',
    solution:
      'Built an online examination platform with timed tests, automated evaluation, performance analytics, and JWT-based authentication with role-based access control.',
    images: [
      {
        src: 'student.png',
        alt: 'ExamEdge demo student dashboard with test selection and analytics controls',
        title: 'Student dashboard',
      },
      {
        src: 'examedge.png',
        alt: 'ExamEdge sign-in page',
        title: 'Sign in',
      },
    ],
    links: [
      {
        href: 'https://github.com/myaccounton/ExamEdge-Competitive-Exam-Test-Preparation-Platform',
        title: 'GitHub ↗',
      },
    ],
  },
  {
    id: 'airsense',
    name: 'AirSense-AI',
    category: 'AI & Environmental Intelligence',
    tech: 'React.js · Node.js · Express.js · Groq API · Llama 3',
    description:
      'An AI-powered environmental intelligence platform that analyzes urban air-quality scenarios and generates pollution insights, root-cause analysis, and actionable recommendations.',
    problem:
      'Understanding air pollution patterns and identifying pollution sources can be challenging without intelligent analysis of environmental data.',
    solution:
      'Built an AI-powered air-quality analysis platform using Groq API and Llama 3 to analyze environmental scenarios, generate pollution insights, and provide actionable recommendations.',
    images: [
      {
        src: 'airsense-dashboard.png',
        alt: 'AirSense-AI dashboard showing AQI, weather and pollutant levels for a predefined Delhi scenario',
        title: 'Dashboard',
      },
      {
        src: 'airsense-cities.png',
        alt: 'AirSense-AI city search and ten available city scenarios',
        title: 'City selection',
      },
    ],
    links: [
      {
        href: 'https://github.com/myaccounton/AirSense-AI',
        title: 'GitHub ↗',
      },
    ],
  },
]
export const skills = [
  {
    name: 'Frontend',
    tools: 'React.js · TypeScript · JavaScript · HTML · CSS',
    example: 'I built React dashboards for exams and student performance.',
    id: 'examedge',
    project: 'ExamEdge',
  },
  {
    name: 'Backend',
    tools: 'Node.js · Express · REST APIs · JWT',
    example: 'I built over 20 REST endpoints for movie rentals and returns.',
    id: 'vidly',
    project: 'Vidly',
  },
  {
    name: 'Databases',
    tools: 'MongoDB · MySQL',
    example: 'I used MongoDB transactions to keep rental records and stock counts in sync.',
    id: 'vidly',
    project: 'Vidly',
  },
  {
    name: 'Languages & tools',
    tools: 'C++ · Python · Git · GitHub · Postman · Cloudinary',
    example: 'I integrated Cloudinary for media uploads in the admin CMS.',
    id: 'about',
    project: 'Udaan Scholars',
  },
]
