# IITCG - International IT Consulting Group Website

A modern, enterprise-grade consulting company website built with Next.js, featuring AI transformation, cloud services, and digital engineering solutions.

## 🚀 Features

### Public Website
- **9 Main Pages:**
  - Home - Hero section, services overview, industries, testimonials
  - About - Company story, mission, vision, leadership team, timeline
  - Services - AI Transformation, Cloud & DevOps, Digital Engineering, Enterprise Software, Data & Analytics, IT Consulting
  - Industries - Travel, Finance, Retail, Healthcare, Logistics, Technology
  - AI Innovation - AI capabilities, use cases, implementation process
  - Case Studies - Real-world success stories with problem/solution/results
  - Careers - Open positions, benefits, company culture
  - Blog/Insights - Technology articles with categories (AI, Cloud, DevOps, etc.)
  - Contact - Contact form, office locations, inquiry management

### Admin Panel
- **Secure Authentication:** JWT-based admin login system
- **Content Management:**
  - Blog Posts - Create, edit, delete blog articles
  - Case Studies - Manage client success stories
  - Contact Submissions - View and manage contact form submissions
- **Dashboard:** Comprehensive admin interface with tabs for different content types

### Technical Features
- ✨ **Modern Animations** - Framer Motion for smooth transitions
- 📱 **Responsive Design** - Mobile-first approach with Tailwind CSS
- 🎨 **shadcn/ui Components** - Beautiful, accessible UI components
- 🔐 **Secure Authentication** - JWT tokens with bcrypt password hashing
- 💾 **MongoDB Database** - Scalable NoSQL database
- 🚀 **Server-Side Rendering** - Next.js 14 for optimal SEO
- 🎯 **TypeScript Support** - Type-safe development (optional)

## 📋 Tech Stack

### Frontend
- **Framework:** Next.js 14.2.3
- **Styling:** Tailwind CSS 3.4.1
- **UI Components:** shadcn/ui (Radix UI)
- **Animations:** Framer Motion 11.15.0
- **Icons:** Lucide React 0.516.0
- **Forms:** React Hook Form 7.58.1 + Zod 3.25.67

### Backend
- **Runtime:** Node.js
- **API Routes:** Next.js API Routes
- **Database:** MongoDB 6.6.0
- **Authentication:** JWT (jsonwebtoken 9.0.2) + bcryptjs 2.4.3
- **Validation:** Zod schemas

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- MongoDB installed and running
- Yarn package manager

### Environment Variables
Create a `.env` file in the root directory:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=iitcg_database
NEXT_PUBLIC_BASE_URL=https://your-domain.com
CORS_ORIGINS=*
JWT_SECRET=your-secret-key-here
```

### Install Dependencies
```bash
yarn install
```

### Seed Admin User
```bash
curl -X POST http://localhost:3000/api/seed-admin
```

This creates the admin user with:
- **Username:** muneesh
- **Password:** HH@@r242025
- **Email:** admin@iitcg.com

### Run Development Server
```bash
yarn dev
```

The application will be available at `http://localhost:3000`

### Build for Production
```bash
yarn build
yarn start
```

## 📁 Project Structure

```
/app
├── app/
│   ├── page.js                    # Home page
│   ├── about/page.js              # About page
│   ├── services/page.js           # Services page
│   ├── industries/page.js         # Industries page
│   ├── ai-innovation/page.js      # AI Innovation page
│   ├── case-studies/page.js       # Case Studies page
│   ├── careers/page.js            # Careers page
│   ├── blog/page.js               # Blog/Insights page
│   ├── contact/page.js            # Contact page
│   ├── admin/
│   │   ├── login/page.js          # Admin login
│   │   └── dashboard/page.js      # Admin dashboard
│   ├── api/[[...path]]/route.js   # API routes
│   ├── layout.js                  # Root layout
│   └── globals.css                # Global styles
├── components/
│   └── ui/                        # shadcn/ui components
├── lib/
│   └── utils/                     # Utility functions
├── public/                        # Static assets
├── .env                           # Environment variables
├── package.json                   # Dependencies
├── tailwind.config.js             # Tailwind configuration
└── README.md                      # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/seed-admin` - Create admin user (first time only)
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify JWT token

### Blog Management
- `GET /api/blogs` - Get all blogs (public)
- `POST /api/blogs` - Create blog (admin only)
- `GET /api/blogs/:id` - Get single blog (public)
- `PUT /api/blogs/:id` - Update blog (admin only)
- `DELETE /api/blogs/:id` - Delete blog (admin only)

### Case Studies
- `GET /api/case-studies` - Get all case studies (public)
- `POST /api/case-studies` - Create case study (admin only)
- `GET /api/case-studies/:id` - Get single case study (public)
- `PUT /api/case-studies/:id` - Update case study (admin only)
- `DELETE /api/case-studies/:id` - Delete case study (admin only)

### Contact Management
- `POST /api/contact` - Submit contact form (public)
- `GET /api/contact` - Get all contacts (admin only)
- `PUT /api/contact/:id` - Update contact status (admin only)

## 🎨 Design System

### Color Palette
- **Primary:** Deep Blue (#0A2540)
- **Secondary:** Electric Blue (#0066FF)
- **Accent:** Teal (#00C9A7)
- **Background:** White and Light Grey

### Typography
- **Headings:** Inter Bold
- **Body:** Inter Regular

### Components
All UI components follow shadcn/ui design patterns with Tailwind CSS for consistent styling across the application.

## 🔐 Admin Panel Access

### Login Credentials
- **URL:** `/admin/login`
- **Username:** muneesh
- **Password:** HH@@r242025

### Admin Features
1. **Blog Management:** Create, edit, and delete blog posts with categories
2. **Case Studies:** Manage client success stories with full details
3. **Contact Forms:** View and manage all contact submissions
4. **User Management:** Secure JWT-based authentication

## 📝 Content Management

### Creating a Blog Post
1. Login to admin panel
2. Navigate to "Blog Posts" tab
3. Click "Add New Blog"
4. Fill in:
   - Title (required)
   - Excerpt (optional)
   - Category (AI, Cloud, DevOps, etc.)
   - Author name
   - Content (required)
5. Submit to publish

### Creating a Case Study
1. Login to admin panel
2. Navigate to "Case Studies" tab
3. Click "Add New Case Study"
4. Fill in:
   - Title, Company, Industry
   - Problem description
   - Solution implemented
   - Technologies used
   - Results achieved
5. Submit to publish

## 🚀 Deployment

### Production Checklist
- [ ] Update environment variables with production values
- [ ] Set secure JWT_SECRET
- [ ] Configure production MongoDB connection
- [ ] Update NEXT_PUBLIC_BASE_URL
- [ ] Run build and test: `yarn build`
- [ ] Deploy to hosting platform (Vercel, AWS, etc.)
- [ ] Set up SSL certificate
- [ ] Configure domain DNS

### Recommended Platforms
- **Vercel** - Optimal for Next.js applications
- **AWS** - Full control with EC2, ECS, or Amplify
- **Docker** - Containerized deployment ready

## 🧪 Testing

### Backend API Testing
All backend endpoints have been comprehensively tested:
- ✅ Authentication system
- ✅ Blog CRUD operations
- ✅ Case study management
- ✅ Contact form handling
- ✅ Authorization & security

### Testing Credentials
Use the admin credentials to test protected endpoints:
```bash
# Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "muneesh", "password": "HH@@r242025"}'
```

## 📄 Database Schema

### Collections

**admin_users**
```javascript
{
  id: UUID,
  username: String,
  email: String,
  password: String (hashed),
  createdAt: Date
}
```

**blogs**
```javascript
{
  id: UUID,
  title: String,
  slug: String,
  content: String,
  excerpt: String,
  category: String,
  author: String,
  image: String,
  date: ISO Date,
  createdAt: Date
}
```

**case_studies**
```javascript
{
  id: UUID,
  title: String,
  company: String,
  industry: String,
  problem: String,
  solution: String,
  technology: String,
  results: String,
  image: String,
  createdAt: Date
}
```

**contacts**
```javascript
{
  id: UUID,
  name: String,
  email: String,
  company: String,
  phone: String,
  message: String,
  services: String,
  status: String (new/reviewed),
  submittedAt: Date
}
```

## 🎯 Performance

- **Lighthouse Score:** Optimized for >90
- **SEO Ready:** Server-side rendering with Next.js
- **Fast Loading:** Optimized images and code splitting
- **Responsive:** Mobile-first design approach

## 🤝 Contributing

This is a production website for IITCG. For modifications:
1. Create feature branch
2. Test thoroughly
3. Submit for review
4. Deploy after approval

## 📞 Support

For technical support or questions:
- **Email:** admin@iitcg.com
- **Website:** www.iitcg.com

## 📜 License

Copyright © 2025 International IT Consulting Group. All rights reserved.

---

Built with ❤️ using Next.js, Tailwind CSS, and MongoDB
