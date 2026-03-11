'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { LogOut, FileText, Briefcase, Mail, Plus, Edit, Trash2, User } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function AdminDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [blogs, setBlogs] = useState([])
  const [caseStudies, setCaseStudies] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTab, setSelectedTab] = useState('blogs')

  // Blog form state
  const [blogForm, setBlogForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: 'AI',
    author: ''
  })
  const [editingBlog, setEditingBlog] = useState(null)
  const [blogDialogOpen, setBlogDialogOpen] = useState(false)

  // Case study form state
  const [caseStudyForm, setCaseStudyForm] = useState({
    title: '',
    company: '',
    industry: '',
    problem: '',
    solution: '',
    technology: '',
    results: ''
  })
  const [editingCaseStudy, setEditingCaseStudy] = useState(null)
  const [caseStudyDialogOpen, setCaseStudyDialogOpen] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user, selectedTab])

  const checkAuth = () => {
    const token = localStorage.getItem('admin_token')
    const userData = localStorage.getItem('admin_user')

    if (!token) {
      router.push('/admin/login')
      return
    }

    try {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
    } catch (error) {
      router.push('/admin/login')
    }
  }

  const fetchData = async () => {
    const token = localStorage.getItem('admin_token')
    try {
      if (selectedTab === 'blogs') {
        const response = await fetch('/api/blogs')
        const data = await response.json()
        setBlogs(data)
      } else if (selectedTab === 'case-studies') {
        const response = await fetch('/api/case-studies')
        const data = await response.json()
        setCaseStudies(data)
      } else if (selectedTab === 'contacts') {
        const response = await fetch('/api/contact', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await response.json()
        setContacts(data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    router.push('/admin/login')
  }

  // Blog CRUD operations
  const handleBlogSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('admin_token')

    try {
      const url = editingBlog ? `/api/blogs/${editingBlog.id}` : '/api/blogs'
      const method = editingBlog ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(blogForm)
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: `Blog ${editingBlog ? 'updated' : 'created'} successfully`,
        })
        setBlogDialogOpen(false)
        resetBlogForm()
        fetchData()
      }
    } catch (error) {
      console.error('Error saving blog:', error)
      toast({
        title: "Error",
        description: "Failed to save blog",
        variant: "destructive"
      })
    }
  }

  const handleBlogDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this blog?')) return

    const token = localStorage.getItem('admin_token')
    try {
      await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      toast({
        title: "Success!",
        description: "Blog deleted successfully",
      })
      fetchData()
    } catch (error) {
      console.error('Error deleting blog:', error)
    }
  }

  const editBlog = (blog) => {
    setEditingBlog(blog)
    setBlogForm({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      category: blog.category,
      author: blog.author
    })
    setBlogDialogOpen(true)
  }

  const resetBlogForm = () => {
    setBlogForm({
      title: '',
      content: '',
      excerpt: '',
      category: 'AI',
      author: ''
    })
    setEditingBlog(null)
  }

  // Case Study CRUD operations
  const handleCaseStudySubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('admin_token')

    try {
      const url = editingCaseStudy ? `/api/case-studies/${editingCaseStudy.id}` : '/api/case-studies'
      const method = editingCaseStudy ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(caseStudyForm)
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: `Case study ${editingCaseStudy ? 'updated' : 'created'} successfully`,
        })
        setCaseStudyDialogOpen(false)
        resetCaseStudyForm()
        fetchData()
      }
    } catch (error) {
      console.error('Error saving case study:', error)
      toast({
        title: "Error",
        description: "Failed to save case study",
        variant: "destructive"
      })
    }
  }

  const handleCaseStudyDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this case study?')) return

    const token = localStorage.getItem('admin_token')
    try {
      await fetch(`/api/case-studies/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      toast({
        title: "Success!",
        description: "Case study deleted successfully",
      })
      fetchData()
    } catch (error) {
      console.error('Error deleting case study:', error)
    }
  }

  const editCaseStudy = (caseStudy) => {
    setEditingCaseStudy(caseStudy)
    setCaseStudyForm({
      title: caseStudy.title,
      company: caseStudy.company,
      industry: caseStudy.industry,
      problem: caseStudy.problem,
      solution: caseStudy.solution,
      technology: caseStudy.technology,
      results: caseStudy.results
    })
    setCaseStudyDialogOpen(true)
  }

  const resetCaseStudyForm = () => {
    setCaseStudyForm({
      title: '',
      company: '',
      industry: '',
      problem: '',
      solution: '',
      technology: '',
      results: ''
    })
    setEditingCaseStudy(null)
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">II</span>
                </div>
                <span className="text-2xl font-bold text-slate-900">IITCG Admin</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-slate-600">
                <User className="w-5 h-5" />
                <span>{user.username}</span>
              </div>
              <Link href="/">
                <Button variant="outline">View Website</Button>
              </Link>
              <Button onClick={handleLogout} variant="destructive">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Dashboard</h1>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="blogs">
              <FileText className="w-4 h-4 mr-2" />
              Blog Posts
            </TabsTrigger>
            <TabsTrigger value="case-studies">
              <Briefcase className="w-4 h-4 mr-2" />
              Case Studies
            </TabsTrigger>
            <TabsTrigger value="contacts">
              <Mail className="w-4 h-4 mr-2" />
              Contact Submissions
            </TabsTrigger>
          </TabsList>

          {/* Blogs Tab */}
          <TabsContent value="blogs" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Manage Blog Posts</h2>
              <Dialog open={blogDialogOpen} onOpenChange={setBlogDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700" onClick={resetBlogForm}>
                    <Plus className="w-4 h-4 mr-2" /> Add New Blog
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}</DialogTitle>
                    <DialogDescription>Fill in the details below to {editingBlog ? 'update' : 'create'} a blog post.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleBlogSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="blog-title">Title *</Label>
                      <Input
                        id="blog-title"
                        value={blogForm.title}
                        onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="blog-excerpt">Excerpt</Label>
                      <Textarea
                        id="blog-excerpt"
                        value={blogForm.excerpt}
                        onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="blog-category">Category</Label>
                      <Select
                        value={blogForm.category}
                        onValueChange={(value) => setBlogForm({ ...blogForm, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AI">AI</SelectItem>
                          <SelectItem value="Cloud">Cloud</SelectItem>
                          <SelectItem value="DevOps">DevOps</SelectItem>
                          <SelectItem value="Digital Transformation">Digital Transformation</SelectItem>
                          <SelectItem value="Travel Technology">Travel Technology</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="blog-author">Author</Label>
                      <Input
                        id="blog-author"
                        value={blogForm.author}
                        onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                        placeholder="IITCG Team"
                      />
                    </div>
                    <div>
                      <Label htmlFor="blog-content">Content *</Label>
                      <Textarea
                        id="blog-content"
                        value={blogForm.content}
                        onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                        required
                        rows={10}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                      {editingBlog ? 'Update Blog' : 'Create Blog'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {blogs.map((blog) => (
                <Card key={blog.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-grow">
                        <CardTitle>{blog.title}</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                          {blog.category} • {blog.author} • {new Date(blog.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => editBlog(blog)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleBlogDelete(blog.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 line-clamp-2">{blog.excerpt || blog.content}</p>
                  </CardContent>
                </Card>
              ))}
              {blogs.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-slate-500">No blog posts yet. Create your first one!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Case Studies Tab */}
          <TabsContent value="case-studies" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Manage Case Studies</h2>
              <Dialog open={caseStudyDialogOpen} onOpenChange={setCaseStudyDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700" onClick={resetCaseStudyForm}>
                    <Plus className="w-4 h-4 mr-2" /> Add New Case Study
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingCaseStudy ? 'Edit Case Study' : 'Create New Case Study'}</DialogTitle>
                    <DialogDescription>Fill in the details below to {editingCaseStudy ? 'update' : 'create'} a case study.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCaseStudySubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="cs-title">Title *</Label>
                      <Input
                        id="cs-title"
                        value={caseStudyForm.title}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-company">Company *</Label>
                      <Input
                        id="cs-company"
                        value={caseStudyForm.company}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, company: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-industry">Industry</Label>
                      <Input
                        id="cs-industry"
                        value={caseStudyForm.industry}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, industry: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-problem">Problem *</Label>
                      <Textarea
                        id="cs-problem"
                        value={caseStudyForm.problem}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, problem: e.target.value })}
                        required
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-solution">Solution *</Label>
                      <Textarea
                        id="cs-solution"
                        value={caseStudyForm.solution}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, solution: e.target.value })}
                        required
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-technology">Technology *</Label>
                      <Input
                        id="cs-technology"
                        value={caseStudyForm.technology}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, technology: e.target.value })}
                        required
                        placeholder="e.g., React, Node.js, AWS"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cs-results">Results *</Label>
                      <Textarea
                        id="cs-results"
                        value={caseStudyForm.results}
                        onChange={(e) => setCaseStudyForm({ ...caseStudyForm, results: e.target.value })}
                        required
                        rows={2}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                      {editingCaseStudy ? 'Update Case Study' : 'Create Case Study'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {caseStudies.map((cs) => (
                <Card key={cs.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-grow">
                        <CardTitle>{cs.title}</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                          {cs.company} • {cs.industry}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => editCaseStudy(cs)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleCaseStudyDelete(cs.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 line-clamp-2">{cs.problem}</p>
                  </CardContent>
                </Card>
              ))}
              {caseStudies.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-slate-500">No case studies yet. Create your first one!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Contacts Tab */}
          <TabsContent value="contacts" className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Contact Form Submissions</h2>
            <div className="grid gap-4">
              {contacts.map((contact) => (
                <Card key={contact.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{contact.name}</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                          {contact.email} • {contact.company || 'No company'}
                        </p>
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(contact.submittedAt).toLocaleString()}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {contact.phone && <p className="text-sm"><strong>Phone:</strong> {contact.phone}</p>}
                    {contact.services && <p className="text-sm"><strong>Service:</strong> {contact.services}</p>}
                    <p className="text-sm"><strong>Message:</strong></p>
                    <p className="text-slate-600">{contact.message}</p>
                  </CardContent>
                </Card>
              ))}
              {contacts.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-slate-500">No contact submissions yet.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}