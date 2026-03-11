'use client'

import { motion } from 'framer-motion'
import { Target, Eye, Users, Globe, Award, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const values = [
  { icon: Target, title: 'Innovation First', description: 'We embrace cutting-edge technology and innovative approaches' },
  { icon: Users, title: 'Client Success', description: 'Our success is measured by the success of our clients' },
  { icon: Award, title: 'Excellence', description: 'We deliver world-class quality in everything we do' },
  { icon: TrendingUp, title: 'Continuous Growth', description: 'We invest in learning and evolving with technology' }
]

const timeline = [
  { year: '2010', event: 'IITCG Founded', description: 'Started with a vision to transform enterprise technology' },
  { year: '2015', event: 'Global Expansion', description: 'Opened offices in US, Europe, and Asia' },
  { year: '2020', event: 'AI Focus', description: 'Launched AI transformation practice' },
  { year: '2025', event: 'Industry Leader', description: '500+ successful projects, trusted by Fortune 500' }
]

const leadership = [
  { name: 'John Anderson', role: 'CEO & Founder', bio: '20+ years in enterprise technology consulting' },
  { name: 'Sarah Chen', role: 'CTO', bio: 'AI and Cloud architecture expert' },
  { name: 'Michael Rodriguez', role: 'VP of Delivery', bio: 'Agile transformation specialist' },
  { name: 'Priya Sharma', role: 'VP of Innovation', bio: 'Leading AI and emerging tech initiatives' }
]

export default function About() {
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
              <Link href="/about" className="text-blue-600 font-medium">About</Link>
              <Link href="/services" className="text-slate-700 hover:text-blue-600 transition">Services</Link>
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
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">About IITCG</h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              We are a global technology consulting firm dedicated to helping enterprises navigate their digital transformation journey.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold text-slate-900 mb-6">Our Story</h2>
            <div className="prose prose-lg text-slate-600 space-y-4">
              <p>
                Founded in 2010, International IT Consulting Group (IITCG) began with a simple yet powerful vision: to help enterprises harness the power of technology to transform their businesses and create lasting value.
              </p>
              <p>
                Over the past 15 years, we've grown from a small team of technology enthusiasts to a global consulting powerhouse, serving Fortune 500 companies and innovative startups alike. Our journey has been marked by continuous innovation, deep client partnerships, and an unwavering commitment to excellence.
              </p>
              <p>
                Today, IITCG is recognized as a leader in AI transformation, cloud modernization, and digital engineering, with delivery centers across North America, Europe, and Asia-Pacific.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div {...fadeInUp}>
              <Card className="h-full border-0 shadow-lg">
                <CardHeader>
                  <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                    <Target className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-3xl">Our Mission</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg text-slate-600">
                    To empower enterprises with transformative technology solutions that drive innovation, efficiency, and growth. We partner with our clients to turn their digital aspirations into reality.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
              <Card className="h-full border-0 shadow-lg">
                <CardHeader>
                  <div className="w-16 h-16 bg-teal-600 rounded-lg flex items-center justify-center mb-4">
                    <Eye className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-3xl">Our Vision</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg text-slate-600">
                    To be the most trusted technology consulting partner for enterprises worldwide, recognized for our expertise in AI, cloud, and digital transformation.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Company Values */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Our Values</h2>
            <p className="text-xl text-slate-600">The principles that guide everything we do</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="text-center h-full border-0 shadow-lg hover:shadow-xl transition">
                  <CardHeader>
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-teal-400 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <value.icon className="w-7 h-7 text-white" />
                    </div>
                    <CardTitle className="text-xl">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 px-6 bg-slate-900 text-white">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Journey</h2>
            <p className="text-xl opacity-90">Milestones that shaped IITCG</p>
          </motion.div>
          <div className="max-w-4xl mx-auto">
            {timeline.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
                viewport={{ once: true }}
                className="flex gap-8 mb-12 last:mb-0"
              >
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-teal-500 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold">{item.year}</span>
                  </div>
                </div>
                <div className="flex-grow pt-4">
                  <h3 className="text-2xl font-bold mb-2">{item.event}</h3>
                  <p className="text-lg opacity-90">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Leadership Team</h2>
            <p className="text-xl text-slate-600">Meet the experts driving our vision forward</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {leadership.map((leader, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg">
                  <CardHeader>
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-teal-400 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">{leader.name.charAt(0)}</span>
                    </div>
                    <CardTitle className="text-xl">{leader.name}</CardTitle>
                    <p className="text-blue-600 font-medium">{leader.role}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600">{leader.bio}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Presence */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <Globe className="w-16 h-16 text-blue-600 mx-auto mb-6" />
            <h2 className="text-4xl font-bold text-slate-900 mb-6">Global Presence</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-12">
              With delivery centers across three continents, we provide 24/7 support and local expertise to our global clients.
            </p>
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div>
                <div className="text-4xl font-bold text-blue-600 mb-2">15+</div>
                <p className="text-lg text-slate-600">Countries</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-teal-600 mb-2">500+</div>
                <p className="text-lg text-slate-600">Team Members</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-purple-600 mb-2">1000+</div>
                <p className="text-lg text-slate-600">Clients Served</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Join Us on Your Digital Journey</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Partner with IITCG to transform your business with cutting-edge technology
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Get in Touch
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