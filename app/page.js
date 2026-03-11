'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Cloud, Database, Cpu, BarChart, Briefcase, Shield, Plane, DollarSign, ShoppingCart, Heart, Truck, Code, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

const services = [
  {
    icon: Cpu,
    title: 'AI Transformation',
    description: 'Generative AI, Agentic AI, and ML solutions to automate and enhance business operations.',
    color: 'bg-blue-500'
  },
  {
    icon: Cloud,
    title: 'Cloud & DevOps',
    description: 'Cloud migration, DevSecOps, CI/CD pipelines, and Kubernetes orchestration.',
    color: 'bg-teal-500'
  },
  {
    icon: Code,
    title: 'Digital Engineering',
    description: 'Build modern SaaS platforms, web and mobile applications with cutting-edge technology.',
    color: 'bg-purple-500'
  },
  {
    icon: Briefcase,
    title: 'Enterprise Software',
    description: 'ERP integration, CRM systems, and enterprise platform development.',
    color: 'bg-indigo-500'
  },
  {
    icon: BarChart,
    title: 'Data & Analytics',
    description: 'Data engineering, BI dashboards, and predictive analytics solutions.',
    color: 'bg-green-500'
  },
  {
    icon: Shield,
    title: 'IT Consulting',
    description: 'Strategic technology consulting for digital transformation and innovation.',
    color: 'bg-orange-500'
  }
]

const industries = [
  { icon: Plane, name: 'Travel & Hospitality', description: 'Airlines, OTAs, Hotel booking platforms' },
  { icon: DollarSign, name: 'Financial Services', description: 'Fintech platforms, Payment systems' },
  { icon: ShoppingCart, name: 'Retail & E-Commerce', description: 'E-commerce platforms, Customer analytics' },
  { icon: Heart, name: 'Healthcare', description: 'Healthcare data platforms, AI diagnostics' },
  { icon: Truck, name: 'Logistics', description: 'Supply chain optimization, Fleet management' },
  { icon: Database, name: 'Technology', description: 'SaaS products, Tech platforms' }
]

const whyIITCG = [
  'Global consulting expertise with proven track record',
  'AI-driven transformation and innovation',
  'Enterprise-grade scalable solutions',
  'Agile delivery methodology',
  'Global delivery centers for 24/7 support'
]

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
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
              <Link href="/services" className="text-slate-700 hover:text-blue-600 transition">Services</Link>
              <Link href="/industries" className="text-slate-700 hover:text-blue-600 transition">Industries</Link>
              <Link href="/ai-innovation" className="text-slate-700 hover:text-blue-600 transition">AI Innovation</Link>
              <Link href="/case-studies" className="text-slate-700 hover:text-blue-600 transition">Case Studies</Link>
              <Link href="/careers" className="text-slate-700 hover:text-blue-600 transition">Careers</Link>
              <Link href="/blog" className="text-slate-700 hover:text-blue-600 transition">Insights</Link>
              <Link href="/contact">
                <Button className="bg-blue-600 hover:bg-blue-700">Contact Us</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              Transforming Businesses Through{' '}
              <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                AI, Cloud, and Digital Innovation
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              IITCG helps enterprises modernize technology, implement AI-driven solutions, and accelerate digital transformation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">
                  Get Consultation <ArrowRight className="ml-2" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  Explore Services
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Animated gradient background */}
          <motion.div
            animate={{
              background: [
                'linear-gradient(to right, #3b82f6, #06b6d4)',
                'linear-gradient(to right, #06b6d4, #3b82f6)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
            className="mt-16 h-2 w-64 mx-auto rounded-full opacity-50"
          />
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 bg-slate-100">
        <div className="container mx-auto px-6">
          <motion.div {...fadeInUp} className="text-center">
            <p className="text-slate-600 mb-8">Trusted by leading enterprises worldwide</p>
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-50">
              <div className="text-3xl font-bold text-slate-400">ACME Corp</div>
              <div className="text-3xl font-bold text-slate-400">TechFlow</div>
              <div className="text-3xl font-bold text-slate-400">GlobalTech</div>
              <div className="text-3xl font-bold text-slate-400">InnovateCo</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Services Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Core Services</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Comprehensive technology solutions to drive your digital transformation
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {services.map((service, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="h-full hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
                  <CardHeader>
                    <div className={`w-14 h-14 ${service.color} rounded-lg flex items-center justify-center mb-4`}>
                      <service.icon className="w-7 h-7 text-white" />
                    </div>
                    <CardTitle className="text-2xl">{service.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">{service.description}</CardDescription>
                    <Link href="/services" className="inline-flex items-center text-blue-600 hover:text-blue-700 mt-4 font-medium">
                      Learn more <ArrowRight className="ml-1 w-4 h-4" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Industries Section */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Industries We Serve</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Deep expertise across multiple sectors
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {industries.map((industry, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 border-0 bg-white hover:scale-105">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-400 rounded-lg flex items-center justify-center">
                        <industry.icon className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-xl">{industry.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{industry.description}</CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* AI Innovation Highlight */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Leading AI Innovation</h2>
            <p className="text-xl mb-8 opacity-90">
              Transform your business with cutting-edge AI solutions including Agentic AI, AI Call Center Automation, Generative AI, AI Chatbots, and Predictive Analytics
            </p>
            <Link href="/ai-innovation">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Explore AI Solutions <ArrowRight className="ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Why IITCG Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Why Choose IITCG?</h2>
              <p className="text-xl text-slate-600 mb-8">
                We combine deep industry expertise with cutting-edge technology to deliver transformative solutions.
              </p>
              <div className="space-y-4">
                {whyIITCG.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-start space-x-3"
                  >
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                    <span className="text-lg text-slate-700">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-100 to-teal-100 rounded-2xl p-12 flex items-center justify-center"
            >
              <div className="text-center">
                <div className="text-6xl font-bold text-blue-600 mb-4">15+</div>
                <p className="text-2xl text-slate-700 mb-8">Years of Excellence</p>
                <div className="text-6xl font-bold text-teal-600 mb-4">500+</div>
                <p className="text-2xl text-slate-700">Successful Projects</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-slate-900 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Start Your Digital Transformation Today</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Let's discuss how we can help your organization achieve its technology goals
            </p>
            <Link href="/contact">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">
                Schedule a Consultation <ArrowRight className="ml-2" />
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

function App() {
  return <Home />
}

export default App