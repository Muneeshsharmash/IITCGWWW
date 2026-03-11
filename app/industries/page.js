'use client'

import { motion } from 'framer-motion'
import { Plane, DollarSign, ShoppingCart, Heart, Truck, Database, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const industries = [
  {
    icon: Plane,
    name: 'Travel & Hospitality',
    description: 'Transforming the travel experience with innovative technology',
    color: 'bg-blue-500',
    solutions: [
      'Airline booking and reservation systems',
      'Online Travel Agency (OTA) platforms',
      'Hotel management systems',
      'Dynamic pricing engines',
      'Customer loyalty programs',
      'Mobile travel apps'
    ],
    caseStudy: 'AI-powered call center for major airline'
  },
  {
    icon: DollarSign,
    name: 'Financial Services',
    description: 'Building secure and scalable fintech solutions',
    color: 'bg-green-500',
    solutions: [
      'Digital banking platforms',
      'Payment processing systems',
      'Trading and investment platforms',
      'Fraud detection and prevention',
      'Regulatory compliance solutions',
      'Wealth management tools'
    ],
    caseStudy: 'Cloud migration for leading fintech company'
  },
  {
    icon: ShoppingCart,
    name: 'Retail & E-Commerce',
    description: 'Powering next-generation retail experiences',
    color: 'bg-purple-500',
    solutions: [
      'E-commerce platforms',
      'Inventory management systems',
      'Customer analytics and personalization',
      'Omnichannel retail solutions',
      'Supply chain optimization',
      'AR/VR shopping experiences'
    ],
    caseStudy: 'E-commerce platform serving 1M+ customers'
  },
  {
    icon: Heart,
    name: 'Healthcare',
    description: 'Advancing healthcare through technology',
    color: 'bg-red-500',
    solutions: [
      'Electronic health records (EHR)',
      'Telemedicine platforms',
      'AI-powered diagnostics',
      'Healthcare data analytics',
      'Patient portal systems',
      'Medical device integration'
    ],
    caseStudy: 'Healthcare data platform with AI diagnostics'
  },
  {
    icon: Truck,
    name: 'Logistics',
    description: 'Optimizing supply chain and delivery operations',
    color: 'bg-orange-500',
    solutions: [
      'Fleet management systems',
      'Route optimization',
      'Warehouse management',
      'Real-time tracking solutions',
      'Supply chain visibility',
      'Last-mile delivery optimization'
    ],
    caseStudy: 'Supply chain optimization reducing costs by 30%'
  },
  {
    icon: Database,
    name: 'Technology',
    description: 'Building platforms that power other businesses',
    color: 'bg-teal-500',
    solutions: [
      'SaaS product development',
      'API-first platforms',
      'Developer tools and SDKs',
      'Cloud infrastructure',
      'DevOps automation',
      'Tech platform scalability'
    ],
    caseStudy: 'Scalable SaaS platform for B2B market'
  }
]

export default function Industries() {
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
              <Link href="/services" className="text-slate-700 hover:text-blue-600 transition">Services</Link>
              <Link href="/industries" className="text-blue-600 font-medium">Industries</Link>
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
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Industries We Serve</h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Deep domain expertise across multiple industries, delivering tailored solutions that address unique challenges
            </p>
          </motion.div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto space-y-24">
          {industries.map((industry, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className={index % 2 === 0 ? '' : 'bg-slate-50 -mx-6 px-6 py-16 rounded-2xl'}
            >
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className={index % 2 === 0 ? '' : 'order-2'}>
                  <div className={`w-20 h-20 ${industry.color} rounded-2xl flex items-center justify-center mb-6`}>
                    <industry.icon className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-4xl font-bold text-slate-900 mb-4">{industry.name}</h2>
                  <p className="text-xl text-slate-600 mb-8">{industry.description}</p>
                  <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
                    <p className="text-sm font-medium text-blue-900">Featured Case Study</p>
                    <p className="text-blue-700">{industry.caseStudy}</p>
                  </div>
                </div>
                <div className={index % 2 === 0 ? '' : 'order-1'}>
                  <Card className="border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-2xl">Solutions We Deliver</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {industry.solutions.map((solution, idx) => (
                          <li key={idx} className="flex items-start space-x-3">
                            <div className={`w-2 h-2 ${industry.color} rounded-full mt-2 flex-shrink-0`}></div>
                            <span className="text-slate-700">{solution}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-6">
                        <Link href="/contact">
                          <Button className="w-full bg-blue-600 hover:bg-blue-700">
                            Discuss Your Project <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Proven Track Record</h2>
            <p className="text-xl opacity-90">Delivering results across industries</p>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2">500+</div>
              <p className="text-lg opacity-90">Projects Completed</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">6</div>
              <p className="text-lg opacity-90">Industries Served</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">98%</div>
              <p className="text-lg opacity-90">Client Satisfaction</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">15+</div>
              <p className="text-lg opacity-90">Years Experience</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold text-slate-900 mb-6">Let's Build Something Great Together</h2>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
              Whether you're in travel, finance, retail, healthcare, logistics, or technology, we have the expertise to help you succeed
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/case-studies">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  View Case Studies
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">
                  Start Your Project <ArrowRight className="ml-2" />
                </Button>
              </Link>
            </div>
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