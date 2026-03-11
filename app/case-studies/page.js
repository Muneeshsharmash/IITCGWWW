'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, ArrowRight, Target, Lightbulb, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

export default function CaseStudies() {
  const [caseStudies, setCaseStudies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCaseStudies()
  }, [])

  const fetchCaseStudies = async () => {
    try {
      const response = await fetch('/api/case-studies')
      const data = await response.json()
      setCaseStudies(data)
    } catch (error) {
      console.error('Error fetching case studies:', error)
    } finally {
      setLoading(false)
    }
  }

  // Default case studies if database is empty
  const defaultCaseStudies = [
    {
      id: '1',
      title: 'AI-Powered Call Center for Major Airline',
      company: 'Global Airlines Inc.',
      industry: 'Travel & Hospitality',
      problem: 'High call volumes leading to long wait times and customer dissatisfaction. Manual processes causing inefficiencies.',
      solution: 'Implemented AI-powered voice agents using natural language processing to handle routine inquiries, with seamless handoff to human agents for complex issues.',
      technology: 'GPT-4, Azure Speech Services, Custom NLP Models, Twilio',
      results: '70% reduction in average wait time, 50% cost savings, 95% customer satisfaction, 24/7 multilingual support',
      image: ''
    },
    {
      id: '2',
      title: 'Cloud Migration for Leading Fintech',
      company: 'FinPay Solutions',
      industry: 'Financial Services',
      problem: 'Legacy infrastructure limiting scalability, high operational costs, and compliance challenges.',
      solution: 'Executed comprehensive cloud migration to AWS with microservices architecture, implemented DevSecOps practices, and ensured regulatory compliance.',
      technology: 'AWS, Kubernetes, Docker, Terraform, Jenkins, PostgreSQL',
      results: '60% cost reduction, 99.99% uptime, 5x faster deployment, SOC 2 compliant',
      image: ''
    },
    {
      id: '3',
      title: 'E-Commerce Platform Serving 1M+ Customers',
      company: 'ShopNow Retail',
      industry: 'Retail & E-Commerce',
      problem: 'Outdated platform unable to handle growing customer base, poor mobile experience, slow page loads.',
      solution: 'Built modern, scalable e-commerce platform with React and Node.js, implemented CDN and caching strategies, integrated AI-powered recommendations.',
      technology: 'React, Next.js, Node.js, MongoDB, Redis, Stripe, AWS CloudFront',
      results: '40% increase in conversion rate, 80% faster page loads, 1M+ active users, $50M+ annual revenue',
      image: ''
    },
    {
      id: '4',
      title: 'DevOps Transformation for Enterprise',
      company: 'TechCorp Global',
      industry: 'Technology',
      problem: 'Manual deployment processes, frequent production issues, slow release cycles taking weeks.',
      solution: 'Implemented comprehensive DevOps transformation with CI/CD pipelines, infrastructure as code, automated testing, and monitoring.',
      technology: 'GitLab CI/CD, Kubernetes, Terraform, Prometheus, Grafana, ELK Stack',
      results: 'Deployments from weeks to hours, 90% reduction in production issues, 10x deployment frequency',
      image: ''
    },
    {
      id: '5',
      title: 'AI Customer Support Automation',
      company: 'ServiceHub Inc.',
      industry: 'Technology',
      problem: 'Overwhelming support ticket volume, slow response times, high support costs.',
      solution: 'Deployed AI chatbot with GPT-4 integration for automated customer support, knowledge base integration, and intelligent ticket routing.',
      technology: 'GPT-4, LangChain, Vector Database, React, WebSocket',
      results: '80% of tickets resolved by AI, 95% accuracy, $2M annual savings, 24/7 availability',
      image: ''
    },
    {
      id: '6',
      title: 'Data Analytics Platform for Healthcare',
      company: 'HealthData Systems',
      industry: 'Healthcare',
      problem: 'Fragmented data sources, lack of real-time insights, manual reporting processes.',
      solution: 'Built unified data analytics platform with real-time dashboards, predictive models, and automated reporting.',
      technology: 'Snowflake, Databricks, Power BI, Apache Airflow, Python, ML Models',
      results: 'Real-time insights, 75% faster reporting, improved patient outcomes, data-driven decisions',
      image: ''
    }
  ]

  const displayStudies = caseStudies.length > 0 ? caseStudies : defaultCaseStudies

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
              <Link href="/industries" className="text-slate-700 hover:text-blue-600 transition">Industries</Link>
              <Link href="/ai-innovation" className="text-slate-700 hover:text-blue-600 transition">AI Innovation</Link>
              <Link href="/case-studies" className="text-blue-600 font-medium">Case Studies</Link>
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
            <Briefcase className="w-16 h-16 text-blue-600 mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Case Studies</h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Real-world success stories showcasing how we've helped organizations transform their business through technology
            </p>
          </motion.div>
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-4">Loading case studies...</p>
            </div>
          ) : (
            <div className="space-y-16">
              {displayStudies.map((study, index) => (
                <motion.div
                  key={study.id}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <div className="grid md:grid-cols-3 gap-0">
                      <div className="md:col-span-1 bg-gradient-to-br from-blue-600 to-teal-500 p-8 text-white flex flex-col justify-between">
                        <div>
                          <Badge className="bg-white/20 text-white mb-4">{study.industry}</Badge>
                          <h2 className="text-3xl font-bold mb-3">{study.title}</h2>
                          <p className="text-lg opacity-90">{study.company}</p>
                        </div>
                        <div className="mt-6">
                          <div className="flex items-center space-x-2 text-sm opacity-75">
                            <Briefcase className="w-4 h-4" />
                            <span>Enterprise Project</span>
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-2 p-8">
                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center space-x-2 mb-3">
                              <Target className="w-5 h-5 text-red-500" />
                              <h3 className="text-xl font-bold text-slate-900">Problem</h3>
                            </div>
                            <p className="text-slate-600">{study.problem}</p>
                          </div>
                          <div>
                            <div className="flex items-center space-x-2 mb-3">
                              <Lightbulb className="w-5 h-5 text-yellow-500" />
                              <h3 className="text-xl font-bold text-slate-900">Solution</h3>
                            </div>
                            <p className="text-slate-600">{study.solution}</p>
                          </div>
                          <div>
                            <div className="flex items-center space-x-2 mb-3">
                              <TrendingUp className="w-5 h-5 text-green-500" />
                              <h3 className="text-xl font-bold text-slate-900">Results</h3>
                            </div>
                            <p className="text-green-700 font-medium">{study.results}</p>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 mb-2">Technologies Used</h3>
                            <div className="flex flex-wrap gap-2">
                              {study.technology.split(', ').map((tech, idx) => (
                                <Badge key={idx} variant="secondary">{tech}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Ready to Write Your Success Story?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Let's discuss how we can help you achieve similar results
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Start Your Project <ArrowRight className="ml-2" />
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