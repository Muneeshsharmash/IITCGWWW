'use client'

import { motion } from 'framer-motion'
import { Brain, Phone, MessageSquare, TrendingUp, Zap, Network, CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const aiCapabilities = [
  {
    icon: Brain,
    title: 'Generative AI',
    description: 'Large language models, content generation, and creative AI solutions',
    features: ['GPT-4 and beyond', 'Custom AI models', 'Content generation', 'Code generation']
  },
  {
    icon: Network,
    title: 'Agentic AI',
    description: 'Autonomous AI agents that can plan, reason, and take actions',
    features: ['Goal-oriented agents', 'Multi-agent systems', 'Tool-using agents', 'Reasoning engines']
  },
  {
    icon: MessageSquare,
    title: 'AI Chatbots',
    description: 'Intelligent conversational AI for customer service and support',
    features: ['24/7 customer support', 'Multi-language support', 'Context-aware responses', 'Seamless handoff']
  },
  {
    icon: Phone,
    title: 'AI Call Centers',
    description: 'Voice AI for automated customer service and support',
    features: ['Natural voice interaction', 'Call routing', 'Sentiment analysis', 'Real-time transcription']
  },
  {
    icon: TrendingUp,
    title: 'Predictive Analytics',
    description: 'ML models for forecasting and predictive insights',
    features: ['Demand forecasting', 'Customer churn prediction', 'Risk assessment', 'Trend analysis']
  },
  {
    icon: Zap,
    title: 'AI Automation',
    description: 'Automate complex business processes with AI',
    features: ['Document processing', 'Data extraction', 'Workflow automation', 'Decision automation']
  }
]

const useCases = [
  'Customer service automation',
  'Sales and marketing optimization',
  'Fraud detection and prevention',
  'Supply chain optimization',
  'Personalized recommendations',
  'Intelligent document processing',
  'Predictive maintenance',
  'Financial forecasting'
]

const aiWorkflow = [
  { step: '1', title: 'Discovery', description: 'Understand your business challenges and AI opportunities' },
  { step: '2', title: 'Strategy', description: 'Develop AI roadmap and implementation plan' },
  { step: '3', title: 'Development', description: 'Build and train AI models tailored to your needs' },
  { step: '4', title: 'Integration', description: 'Seamlessly integrate AI into your existing systems' },
  { step: '5', title: 'Optimization', description: 'Continuous monitoring and improvement of AI performance' }
]

export default function AIInnovation() {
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
              <Link href="/ai-innovation" className="text-blue-600 font-medium">AI Innovation</Link>
              <Link href="/case-studies" className="text-slate-700 hover:text-blue-600 transition">Case Studies</Link>
              <Link href="/careers" className="text-slate-700 hover:text-blue-600 transition">Careers</Link>
              <Link href="/blog" className="text-slate-700 hover:text-blue-600 transition">Insights</Link>
              <Link href="/contact"><Button className="bg-blue-600 hover:bg-blue-700">Contact Us</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-br from-blue-600 via-purple-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <div className="w-20 h-20 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">AI Innovation</h1>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              Transform your business with cutting-edge AI solutions that automate processes, enhance decision-making, and unlock new possibilities
            </p>
          </motion.div>
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">AI Capabilities</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Comprehensive AI solutions to address your unique business challenges
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {aiCapabilities.map((capability, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                      <capability.icon className="w-7 h-7 text-white" />
                    </div>
                    <CardTitle className="text-2xl">{capability.title}</CardTitle>
                    <CardDescription className="text-base">{capability.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {capability.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-slate-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">AI Use Cases</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Real-world applications of AI across industries
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {useCases.map((useCase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-all text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">{index + 1}</span>
                </div>
                <p className="font-medium text-slate-800">{useCase}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Workflow */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Our AI Implementation Process</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              A proven methodology for successful AI adoption
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            {aiWorkflow.map((phase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex gap-6 mb-8 last:mb-0"
              >
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">{phase.step}</span>
                  </div>
                </div>
                <div className="flex-grow bg-white rounded-lg p-6 shadow-md">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{phase.title}</h3>
                  <p className="text-slate-600">{phase.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Diagram Section */}
      <section className="py-20 px-6 bg-slate-900 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Enterprise AI Architecture</h2>
            <p className="text-xl opacity-90 mb-12 max-w-2xl mx-auto">
              Scalable, secure, and enterprise-grade AI infrastructure
            </p>
            <div className="bg-slate-800 rounded-2xl p-12 max-w-4xl mx-auto">
              <div className="space-y-6">
                <div className="flex items-center justify-center gap-4">
                  <div className="bg-blue-600 px-6 py-3 rounded-lg">Data Sources</div>
                  <ArrowRight className="text-slate-400" />
                  <div className="bg-purple-600 px-6 py-3 rounded-lg">AI Models</div>
                  <ArrowRight className="text-slate-400" />
                  <div className="bg-teal-600 px-6 py-3 rounded-lg">Applications</div>
                </div>
                <p className="text-sm text-slate-400 mt-4">
                  Secure data ingestion → Model training & inference → Real-time predictions & insights
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Ready to Embrace AI?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Let's explore how AI can transform your business and drive innovation
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Schedule AI Consultation <ArrowRight className="ml-2" />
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