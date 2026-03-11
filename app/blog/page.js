'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Calendar, User, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const categories = ['All', 'AI', 'Cloud', 'DevOps', 'Digital Transformation', 'Travel Technology']

export default function Blog() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    fetchBlogs()
  }, [])

  const fetchBlogs = async () => {
    try {
      const response = await fetch('/api/blogs')
      const data = await response.json()
      setBlogs(data)
    } catch (error) {
      console.error('Error fetching blogs:', error)
    } finally {
      setLoading(false)
    }
  }

  // Default blog posts if database is empty
  const defaultBlogs = [
    {
      id: '1',
      title: 'The Future of AI in Enterprise: Agentic AI and Beyond',
      slug: 'future-of-ai-enterprise-agentic-ai',
      excerpt: 'Explore how agentic AI is revolutionizing enterprise operations with autonomous decision-making capabilities.',
      content: 'Full article content here...',
      category: 'AI',
      author: 'Dr. Sarah Chen',
      date: '2025-06-10',
      image: ''
    },
    {
      id: '2',
      title: 'Cloud Migration Strategies for Large Enterprises',
      slug: 'cloud-migration-strategies-enterprises',
      excerpt: 'A comprehensive guide to planning and executing successful cloud migrations for complex enterprise systems.',
      content: 'Full article content here...',
      category: 'Cloud',
      author: 'Michael Rodriguez',
      date: '2025-06-08',
      image: ''
    },
    {
      id: '3',
      title: 'DevSecOps: Building Security into Your CI/CD Pipeline',
      slug: 'devsecops-security-cicd-pipeline',
      excerpt: 'Learn how to integrate security practices throughout your DevOps workflow for more secure software delivery.',
      content: 'Full article content here...',
      category: 'DevOps',
      author: 'Alex Thompson',
      date: '2025-06-05',
      image: ''
    },
    {
      id: '4',
      title: 'Digital Transformation: Where to Start',
      slug: 'digital-transformation-where-to-start',
      excerpt: 'A practical roadmap for organizations beginning their digital transformation journey.',
      content: 'Full article content here...',
      category: 'Digital Transformation',
      author: 'Priya Sharma',
      date: '2025-06-03',
      image: ''
    },
    {
      id: '5',
      title: 'Revolutionizing Travel Tech with AI and Machine Learning',
      slug: 'revolutionizing-travel-tech-ai-ml',
      excerpt: 'How airlines and OTAs are leveraging AI to enhance customer experience and operational efficiency.',
      content: 'Full article content here...',
      category: 'Travel Technology',
      author: 'John Anderson',
      date: '2025-06-01',
      image: ''
    },
    {
      id: '6',
      title: 'Kubernetes Best Practices for Production Workloads',
      slug: 'kubernetes-best-practices-production',
      excerpt: 'Essential practices for running Kubernetes clusters at scale in production environments.',
      content: 'Full article content here...',
      category: 'DevOps',
      author: 'Michael Rodriguez',
      date: '2025-05-28',
      image: ''
    }
  ]

  const displayBlogs = blogs.length > 0 ? blogs : defaultBlogs
  const filteredBlogs = selectedCategory === 'All' 
    ? displayBlogs 
    : displayBlogs.filter(blog => blog.category === selectedCategory)

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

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
              <Link href="/case-studies" className="text-slate-700 hover:text-blue-600 transition">Case Studies</Link>
              <Link href="/careers" className="text-slate-700 hover:text-blue-600 transition">Careers</Link>
              <Link href="/blog" className="text-blue-600 font-medium">Insights</Link>
              <Link href="/contact"><Button className="bg-blue-600 hover:bg-blue-700">Contact Us</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <BookOpen className="w-16 h-16 text-blue-600 mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Insights & Blog</h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Explore the latest trends, insights, and best practices in technology, AI, cloud, and digital transformation
            </p>
          </motion.div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 px-6 bg-white border-b border-slate-200">
        <div className="container mx-auto">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                className={selectedCategory === category ? 'bg-blue-600 hover:bg-blue-700' : ''}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-4">Loading articles...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBlogs.map((blog, index) => (
                <motion.div
                  key={blog.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col">
                    <div className="h-48 bg-gradient-to-br from-blue-500 to-teal-400 rounded-t-lg"></div>
                    <CardHeader className="flex-grow">
                      <div className="flex items-center space-x-2 mb-3">
                        <Badge variant="secondary">{blog.category}</Badge>
                        <div className="flex items-center text-sm text-slate-500">
                          <Calendar className="w-3 h-3 mr-1" />
                          {formatDate(blog.date)}
                        </div>
                      </div>
                      <CardTitle className="text-xl line-clamp-2">{blog.title}</CardTitle>
                      <CardDescription className="line-clamp-3">{blog.excerpt}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-slate-600">
                          <User className="w-4 h-4 mr-1" />
                          {blog.author}
                        </div>
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                          Read More <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && filteredBlogs.length === 0 && (
            <div className="text-center py-20">
              <p className="text-slate-600 text-lg">No articles found in this category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="container mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-4xl font-bold mb-6">Stay Updated</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Subscribe to our newsletter for the latest insights, trends, and technology updates
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-slate-100 text-lg px-8 py-6">
                Contact Us to Subscribe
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