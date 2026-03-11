'use client'

import { motion } from 'framer-motion'
import { Cpu, Cloud, Code, Briefcase, BarChart, Shield, CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const services = [
  {
    id: 'ai',
    icon: Cpu,
    title: 'AI Transformation',
    description: 'Revolutionize your business with AI',
    color: 'bg-blue-500',
    details: [
      'Generative AI integration and deployment',
      'AI chatbots and virtual assistants',
      'Machine learning model development',
      'AI automation and process optimization',
      'Natural language processing solutions',
      'Computer vision and image recognition'
    ],
    technologies: ['OpenAI GPT', 'TensorFlow', 'PyTorch', 'Hugging Face', 'LangChain', 'Vector Databases']
  },
  {
    id: 'cloud',
    icon: Cloud,
    title: 'Cloud & DevOps',
    description: 'Modern cloud infrastructure and deployment',
    color: 'bg-teal-500',
    details: [
      'Cloud migration and modernization (AWS, Azure, GCP)',
      'DevSecOps implementation',
      'CI/CD pipeline automation',
      'Kubernetes orchestration',
      'Infrastructure as Code (IaC)',
      'Cloud cost optimization'
    ],
    technologies: ['AWS', 'Azure', 'Google Cloud', 'Kubernetes', 'Docker', 'Terraform', 'Jenkins']
  },
  {
    id: 'digital',
    icon: Code,
    title: 'Digital Engineering',
    description: 'Build modern web and mobile applications',
    color: 'bg-purple-500',
    details: [
      'Custom SaaS platform development',
      'Progressive web applications',
      'Native mobile app development',
      'API design and development',
      'Microservices architecture',
      'Responsive UI/UX design'
    ],
    technologies: ['React', 'Next.js', 'Node.js', 'React Native', 'Flutter', 'GraphQL', 'REST APIs']
  },
  {
    id: 'enterprise',
    icon: Briefcase,
    title: 'Enterprise Software',
    description: 'Enterprise-grade business solutions',
    color: 'bg-indigo-500',
    details: [
      'ERP system integration',
      'CRM platform customization',
      'Enterprise application development',
      'Legacy system modernization',
      'Business process automation',
      'Enterprise data management'
    ],
    technologies: ['SAP', 'Salesforce', 'Oracle', 'Microsoft Dynamics', 'ServiceNow', 'Custom Solutions']
  },
  {
    id: 'data',
    icon: BarChart,
    title: 'Data & Analytics',
    description: 'Turn data into actionable insights',
    color: 'bg-green-500',
    details: [
      'Data engineering and pipeline development',
      'Business intelligence dashboards',
      'Predictive analytics and forecasting',
      'Real-time data processing',
      'Data warehousing solutions',
      'Advanced data visualization'
    ],
    technologies: ['Snowflake', 'Databricks', 'Power BI', 'Tableau', 'Apache Spark', 'Airflow']
  },
  {
    id: 'consulting',
    icon: Shield,
    title: 'IT Consulting',
    description: 'Strategic technology guidance',
    color: 'bg-orange-500',
    details: [
      'Digital transformation strategy',
      'Technology roadmap development',
      'IT infrastructure assessment',
      'Security and compliance consulting',
      'Architecture design and review',
      'Technology vendor selection'
    ],
    technologies: ['Enterprise Architecture', 'TOGAF', 'Cloud Strategy', 'Security Frameworks', 'Agile Methodologies']
  }
]

export default function Services() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-slate-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">II</span>
              </div>
              <span className="text-2xl font-bold text-slate-900">IITCG</span>
            </Link>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/about" className="text-slate-700 hover:text-blue-600 transition">About</Link>
              <Link href="/services" className="text-blue-600 font-medium">Services</Link>
              <Link href="/industries" className="text-slate-700 hover:text-blue-600 transition">Industries</Link>
              <Link href="/ai-innovation" className="text-slate-700 hover:text-blue-600 transition">AI Innovation</Link>
              <Link href="/case-studies" className="text-slate-700 hover:text-blue-600 transition">Case Studies</Link>
              <Link href="/careers" className="text-slate-700 hover:text-blue-600 transition">Careers</Link>
              <Link href="/blog" className="text-slate-700 hover:text-blue-600 transition">Insights</Link>
              <Link href="/contact"><Button className="bg-blue-600 hover:bg-blue-700">Contact Us</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Our Services</h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Comprehensive technology solutions to accelerate your digital transformation and drive business growth
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                  <CardHeader>
                    <div className={`w-14 h-14 ${service.color} rounded-lg flex items-center justify-center mb-4`}>
                      <service.icon className="w-7 h-7 text-white" />
                    </div>
                    <CardTitle className="text-2xl">{service.title}</CardTitle>
                    <CardDescription className="text-base">{service.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Detailed Service Sections */}
          <div className="space-y-20">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="bg-slate-50 rounded-2xl p-8 md:p-12"
              >
                <div className="grid md:grid-cols-2 gap-12 items-center">
                  <div>
                    <div className={`w-16 h-16 ${service.color} rounded-lg flex items-center justify-center mb-6`}>
                      <service.icon className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-4xl font-bold text-slate-900 mb-4">{service.title}</h2>
                    <p className="text-lg text-slate-600 mb-6">{service.description}</p>
                    <div className="space-y-3">
                      {service.details.map((detail, idx) => (
                        <div key={idx} className="flex items-start space-x-3">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
                          <span className="text-slate-700">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="bg-white rounded-xl p-8 shadow-lg">
                      <h3 className="text-2xl font-bold text-slate-900 mb-6">Technologies We Use</h3>
                      <div className="flex flex-wrap gap-3">
                        {service.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-sm font-medium"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="mt-8">
                        <Link href="/contact">
                          <Button className="w-full bg-blue-600 hover:bg-blue-700">
                            Discuss This Service <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Let's discuss how our services can help transform your business
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Schedule a Consultation
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-white py-12 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">II</span>
                </div>
                <span className="text-2xl font-bold">IITCG</span>
              </div>
              <p className="text-slate-400">International IT Consulting Group</p>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Company</h3>
              <div className="space-y-2">
                <Link href="/about" className="block text-slate-400 hover:text-white transition">About Us</Link>
                <Link href="/careers" className="block text-slate-400 hover:text-white transition">Careers</Link>
                <Link href="/contact" className="block text-slate-400 hover:text-white transition">Contact</Link>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Services</h3>
              <div className="space-y-2">
                <Link href="/services" className="block text-slate-400 hover:text-white transition">All Services</Link>
                <Link href="/ai-innovation" className="block text-slate-400 hover:text-white transition">AI Innovation</Link>
                <Link href="/case-studies" className="block text-slate-400 hover:text-white transition">Case Studies</Link>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Resources</h3>
              <div className="space-y-2">
                <Link href="/blog" className="block text-slate-400 hover:text-white transition">Blog</Link>
                <Link href="/industries" className="block text-slate-400 hover:text-white transition">Industries</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-slate-400">
            <p>© 2025 International IT Consulting Group. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}