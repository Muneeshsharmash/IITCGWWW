import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'iitcg-secret-key-2025'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  return db
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// Verify JWT token
function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Root endpoint
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ message: "IITCG API Server" }))
    }

    // ==================== AUTH ROUTES ====================
    
    // Seed admin user - POST /api/seed-admin
    if (route === '/seed-admin' && method === 'POST') {
      const existingAdmin = await db.collection('admin_users').findOne({ username: 'muneesh' })
      if (existingAdmin) {
        return handleCORS(NextResponse.json({ message: "Admin user already exists" }))
      }
      
      const hashedPassword = await bcrypt.hash('HH@@r242025', 10)
      const adminUser = {
        id: uuidv4(),
        username: 'muneesh',
        email: 'admin@iitcg.com',
        password: hashedPassword,
        createdAt: new Date()
      }
      
      await db.collection('admin_users').insertOne(adminUser)
      return handleCORS(NextResponse.json({ message: "Admin user created successfully" }))
    }

    // Login - POST /api/auth/login
    if (route === '/auth/login' && method === 'POST') {
      const body = await request.json()
      const { username, password } = body

      if (!username || !password) {
        return handleCORS(NextResponse.json(
          { error: "Username and password required" },
          { status: 400 }
        ))
      }

      const admin = await db.collection('admin_users').findOne({ username })
      if (!admin) {
        return handleCORS(NextResponse.json(
          { error: "Invalid credentials" },
          { status: 401 }
        ))
      }

      const isValid = await bcrypt.compare(password, admin.password)
      if (!isValid) {
        return handleCORS(NextResponse.json(
          { error: "Invalid credentials" },
          { status: 401 }
        ))
      }

      const token = jwt.sign(
        { id: admin.id, username: admin.username },
        JWT_SECRET,
        { expiresIn: '7d' }
      )

      return handleCORS(NextResponse.json({ 
        token, 
        user: { id: admin.id, username: admin.username, email: admin.email }
      }))
    }

    // Verify token - GET /api/auth/verify
    if (route === '/auth/verify' && method === 'GET') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Invalid token" },
          { status: 401 }
        ))
      }
      return handleCORS(NextResponse.json({ valid: true, user: decoded }))
    }

    // ==================== BLOG ROUTES ====================

    // Get all blogs - GET /api/blogs
    if (route === '/blogs' && method === 'GET') {
      const blogs = await db.collection('blogs')
        .find({})
        .sort({ date: -1 })
        .toArray()
      const cleanedBlogs = blogs.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedBlogs))
    }

    // Create blog - POST /api/blogs
    if (route === '/blogs' && method === 'POST') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const body = await request.json()
      const blog = {
        id: uuidv4(),
        title: body.title,
        slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        content: body.content,
        excerpt: body.excerpt || '',
        category: body.category || 'General',
        author: body.author || 'IITCG Team',
        image: body.image || '',
        date: body.date || new Date().toISOString(),
        createdAt: new Date()
      }

      await db.collection('blogs').insertOne(blog)
      const { _id, ...cleanedBlog } = blog
      return handleCORS(NextResponse.json(cleanedBlog))
    }

    // Get single blog - GET /api/blogs/:id
    if (route.startsWith('/blogs/') && method === 'GET') {
      const id = path[1]
      const blog = await db.collection('blogs').findOne({ id })
      if (!blog) {
        return handleCORS(NextResponse.json(
          { error: "Blog not found" },
          { status: 404 }
        ))
      }
      const { _id, ...cleanedBlog } = blog
      return handleCORS(NextResponse.json(cleanedBlog))
    }

    // Update blog - PUT /api/blogs/:id
    if (route.startsWith('/blogs/') && method === 'PUT') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const id = path[1]
      const body = await request.json()
      const updateData = { ...body }
      delete updateData.id
      delete updateData._id

      await db.collection('blogs').updateOne(
        { id },
        { $set: updateData }
      )

      const updated = await db.collection('blogs').findOne({ id })
      const { _id, ...cleanedBlog } = updated
      return handleCORS(NextResponse.json(cleanedBlog))
    }

    // Delete blog - DELETE /api/blogs/:id
    if (route.startsWith('/blogs/') && method === 'DELETE') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const id = path[1]
      await db.collection('blogs').deleteOne({ id })
      return handleCORS(NextResponse.json({ message: "Blog deleted" }))
    }

    // ==================== CASE STUDY ROUTES ====================

    // Get all case studies - GET /api/case-studies
    if (route === '/case-studies' && method === 'GET') {
      const caseStudies = await db.collection('case_studies')
        .find({})
        .sort({ createdAt: -1 })
        .toArray()
      const cleaned = caseStudies.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleaned))
    }

    // Create case study - POST /api/case-studies
    if (route === '/case-studies' && method === 'POST') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const body = await request.json()
      const caseStudy = {
        id: uuidv4(),
        title: body.title,
        company: body.company,
        industry: body.industry || '',
        problem: body.problem,
        solution: body.solution,
        technology: body.technology,
        results: body.results,
        image: body.image || '',
        createdAt: new Date()
      }

      await db.collection('case_studies').insertOne(caseStudy)
      const { _id, ...cleaned } = caseStudy
      return handleCORS(NextResponse.json(cleaned))
    }

    // Get single case study - GET /api/case-studies/:id
    if (route.startsWith('/case-studies/') && method === 'GET') {
      const id = path[1]
      const caseStudy = await db.collection('case_studies').findOne({ id })
      if (!caseStudy) {
        return handleCORS(NextResponse.json(
          { error: "Case study not found" },
          { status: 404 }
        ))
      }
      const { _id, ...cleaned } = caseStudy
      return handleCORS(NextResponse.json(cleaned))
    }

    // Update case study - PUT /api/case-studies/:id
    if (route.startsWith('/case-studies/') && method === 'PUT') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const id = path[1]
      const body = await request.json()
      const updateData = { ...body }
      delete updateData.id
      delete updateData._id

      await db.collection('case_studies').updateOne(
        { id },
        { $set: updateData }
      )

      const updated = await db.collection('case_studies').findOne({ id })
      const { _id, ...cleaned } = updated
      return handleCORS(NextResponse.json(cleaned))
    }

    // Delete case study - DELETE /api/case-studies/:id
    if (route.startsWith('/case-studies/') && method === 'DELETE') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const id = path[1]
      await db.collection('case_studies').deleteOne({ id })
      return handleCORS(NextResponse.json({ message: "Case study deleted" }))
    }

    // ==================== CONTACT ROUTES ====================

    // Submit contact form - POST /api/contact
    if (route === '/contact' && method === 'POST') {
      const body = await request.json()
      
      if (!body.name || !body.email || !body.message) {
        return handleCORS(NextResponse.json(
          { error: "Name, email, and message are required" },
          { status: 400 }
        ))
      }

      const contact = {
        id: uuidv4(),
        name: body.name,
        email: body.email,
        company: body.company || '',
        phone: body.phone || '',
        message: body.message,
        services: body.services || '',
        status: 'new',
        submittedAt: new Date()
      }

      await db.collection('contacts').insertOne(contact)
      const { _id, ...cleaned } = contact
      return handleCORS(NextResponse.json({ 
        message: "Thank you for contacting us. We'll get back to you soon!",
        contact: cleaned
      }))
    }

    // Get all contacts - GET /api/contact (admin only)
    if (route === '/contact' && method === 'GET') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const contacts = await db.collection('contacts')
        .find({})
        .sort({ submittedAt: -1 })
        .toArray()
      const cleaned = contacts.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleaned))
    }

    // Update contact status - PUT /api/contact/:id
    if (route.startsWith('/contact/') && method === 'PUT') {
      const decoded = verifyToken(request)
      if (!decoded) {
        return handleCORS(NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        ))
      }

      const id = path[1]
      const body = await request.json()
      
      await db.collection('contacts').updateOne(
        { id },
        { $set: { status: body.status || 'reviewed' } }
      )

      return handleCORS(NextResponse.json({ message: "Contact updated" }))
    }

    // Route not found
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` },
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    ))
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute