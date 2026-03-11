#!/usr/bin/env python3

import requests
import json
import os
from datetime import datetime
import uuid

class IITCGAPITesterFinal:
    def __init__(self):
        # Load environment variables
        with open('/app/.env', 'r') as f:
            for line in f:
                if '=' in line and not line.startswith('#'):
                    key, value = line.strip().split('=', 1)
                    os.environ[key] = value
        
        self.base_url = os.environ.get('NEXT_PUBLIC_BASE_URL', 'https://iitcg-preview.preview.emergentagent.com')
        self.api_url = f"{self.base_url}/api"
        self.auth_token = None
        self.test_blog_id = None
        self.test_case_study_id = None
        self.test_contact_id = None
        
        print(f"🚀 IITCG API Final Comprehensive Test")
        print(f"Testing API at: {self.api_url}")
        print("=" * 80)

    def make_request(self, method, endpoint, data=None, auth_required=False):
        """Make HTTP request to API endpoint"""
        url = f"{self.api_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.auth_token:
            headers['Authorization'] = f'Bearer {self.auth_token}'
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            return response
        except Exception as e:
            print(f"❌ Request failed: {str(e)}")
            return None

    def test_authentication_flow(self):
        """Test complete authentication flow"""
        print("\n🔐 AUTHENTICATION TESTS")
        print("-" * 50)
        
        results = []
        
        # 1. Test admin seeding
        print("1. Admin User Seeding...")
        response = self.make_request('POST', '/seed-admin')
        if response and response.status_code == 200:
            print("   ✅ Admin seeding successful")
            results.append(("Admin Seeding", True))
        else:
            print("   ❌ Admin seeding failed")
            results.append(("Admin Seeding", False))
        
        # 2. Test login
        print("2. Admin Login...")
        login_data = {"username": "muneesh", "password": "HH@@r242025"}
        response = self.make_request('POST', '/auth/login', login_data)
        if response and response.status_code == 200:
            data = response.json()
            self.auth_token = data.get('token')
            print(f"   ✅ Login successful - User: {data.get('user', {}).get('username')}")
            results.append(("Admin Login", True))
        else:
            print("   ❌ Login failed")
            results.append(("Admin Login", False))
        
        # 3. Test token verification
        print("3. Token Verification...")
        response = self.make_request('GET', '/auth/verify', auth_required=True)
        if response and response.status_code == 200:
            print("   ✅ Token verification successful")
            results.append(("Token Verification", True))
        else:
            print("   ❌ Token verification failed")
            results.append(("Token Verification", False))
        
        return results

    def test_blog_crud(self):
        """Test blog CRUD operations"""
        print("\n📝 BLOG MANAGEMENT TESTS")
        print("-" * 50)
        
        results = []
        
        # 1. Get all blogs (public)
        print("1. Get All Blogs (Public)...")
        response = self.make_request('GET', '/blogs')
        if response and response.status_code == 200:
            blogs = response.json()
            print(f"   ✅ Retrieved {len(blogs)} blogs")
            results.append(("Get All Blogs", True))
        else:
            print("   ❌ Failed to get blogs")
            results.append(("Get All Blogs", False))
        
        # 2. Create blog (auth required)
        print("2. Create Blog (Auth Required)...")
        blog_data = {
            "title": "IITCG Digital Transformation Guide",
            "content": "This comprehensive guide covers the latest trends in digital transformation for Indian enterprises. We explore cloud migration strategies, AI implementation, and process automation best practices.",
            "excerpt": "A comprehensive guide to digital transformation for Indian enterprises",
            "category": "Digital Transformation",
            "author": "IITCG Expert Team",
            "image": "https://example.com/transformation-guide.jpg"
        }
        response = self.make_request('POST', '/blogs', blog_data, auth_required=True)
        if response and response.status_code == 200:
            data = response.json()
            self.test_blog_id = data.get('id')
            print(f"   ✅ Blog created - ID: {self.test_blog_id}")
            results.append(("Create Blog", True))
        else:
            print("   ❌ Failed to create blog")
            results.append(("Create Blog", False))
        
        # 3. Get single blog
        print("3. Get Single Blog...")
        if self.test_blog_id:
            response = self.make_request('GET', f'/blogs/{self.test_blog_id}')
            if response and response.status_code == 200:
                data = response.json()
                print(f"   ✅ Retrieved blog: {data.get('title')}")
                results.append(("Get Single Blog", True))
            else:
                print("   ❌ Failed to get single blog")
                results.append(("Get Single Blog", False))
        else:
            print("   ❌ No blog ID to test with")
            results.append(("Get Single Blog", False))
        
        # 4. Update blog (auth required)
        print("4. Update Blog (Auth Required)...")
        if self.test_blog_id:
            update_data = {
                "title": "Updated: IITCG Digital Transformation Guide 2025",
                "content": "This updated guide now includes the latest 2025 trends in AI, cloud computing, and enterprise automation specifically for the Indian market."
            }
            response = self.make_request('PUT', f'/blogs/{self.test_blog_id}', update_data, auth_required=True)
            if response and response.status_code == 200:
                print("   ✅ Blog updated successfully")
                results.append(("Update Blog", True))
            else:
                print("   ❌ Failed to update blog")
                results.append(("Update Blog", False))
        else:
            print("   ❌ No blog ID to test with")
            results.append(("Update Blog", False))
        
        return results

    def test_case_studies_crud(self):
        """Test case studies CRUD operations"""
        print("\n📊 CASE STUDIES TESTS")
        print("-" * 50)
        
        results = []
        
        # 1. Get all case studies (public)
        print("1. Get All Case Studies (Public)...")
        response = self.make_request('GET', '/case-studies')
        if response and response.status_code == 200:
            case_studies = response.json()
            print(f"   ✅ Retrieved {len(case_studies)} case studies")
            results.append(("Get All Case Studies", True))
        else:
            print("   ❌ Failed to get case studies")
            results.append(("Get All Case Studies", False))
        
        # 2. Create case study (auth required)
        print("2. Create Case Study (Auth Required)...")
        case_study_data = {
            "title": "Digital Banking Platform Migration",
            "company": "National Commercial Bank",
            "industry": "Banking & Financial Services",
            "problem": "Legacy banking systems were causing operational inefficiencies and limiting customer experience. The bank needed a modern, scalable platform to handle increasing transaction volumes.",
            "solution": "Implemented a cloud-native banking platform with microservices architecture, real-time analytics, and enhanced security measures.",
            "technology": "Cloud Migration, Microservices, Real-time Analytics, Security Framework",
            "results": "50% reduction in transaction processing time, 99.9% system uptime, 35% increase in customer satisfaction scores, and 40% cost reduction in IT operations.",
            "image": "https://example.com/banking-case-study.jpg"
        }
        response = self.make_request('POST', '/case-studies', case_study_data, auth_required=True)
        if response and response.status_code == 200:
            data = response.json()
            self.test_case_study_id = data.get('id')
            print(f"   ✅ Case study created - ID: {self.test_case_study_id}")
            results.append(("Create Case Study", True))
        else:
            print("   ❌ Failed to create case study")
            results.append(("Create Case Study", False))
        
        # 3. Get single case study
        print("3. Get Single Case Study...")
        if self.test_case_study_id:
            response = self.make_request('GET', f'/case-studies/{self.test_case_study_id}')
            if response and response.status_code == 200:
                data = response.json()
                print(f"   ✅ Retrieved case study: {data.get('title')}")
                results.append(("Get Single Case Study", True))
            else:
                print("   ❌ Failed to get single case study")
                results.append(("Get Single Case Study", False))
        else:
            print("   ❌ No case study ID to test with")
            results.append(("Get Single Case Study", False))
        
        # 4. Update case study (auth required)
        print("4. Update Case Study (Auth Required)...")
        if self.test_case_study_id:
            update_data = {
                "title": "Award-Winning Digital Banking Platform Migration",
                "results": "Updated results: 55% reduction in transaction processing time, 99.99% system uptime, 40% increase in customer satisfaction scores, and industry recognition for digital excellence."
            }
            response = self.make_request('PUT', f'/case-studies/{self.test_case_study_id}', update_data, auth_required=True)
            if response and response.status_code == 200:
                print("   ✅ Case study updated successfully")
                results.append(("Update Case Study", True))
            else:
                print("   ❌ Failed to update case study")
                results.append(("Update Case Study", False))
        else:
            print("   ❌ No case study ID to test with")
            results.append(("Update Case Study", False))
        
        return results

    def test_contact_management(self):
        """Test contact form and management"""
        print("\n📞 CONTACT MANAGEMENT TESTS")
        print("-" * 50)
        
        results = []
        
        # 1. Submit contact form (public)
        print("1. Submit Contact Form (Public)...")
        contact_data = {
            "name": "Priya Sharma",
            "email": "priya.sharma@techstartup.in",
            "company": "InnovateIndia Technologies Pvt Ltd",
            "phone": "+91-8765432109",
            "message": "We are a growing tech startup looking to scale our infrastructure. We need guidance on cloud migration, DevOps implementation, and setting up robust security practices. Could you please provide information about your consulting services and pricing?",
            "services": "Cloud Migration, DevOps Consulting, Security Assessment"
        }
        response = self.make_request('POST', '/contact', contact_data)
        if response and response.status_code == 200:
            data = response.json()
            self.test_contact_id = data.get('contact', {}).get('id')
            print(f"   ✅ Contact form submitted - ID: {self.test_contact_id}")
            results.append(("Submit Contact Form", True))
        else:
            print("   ❌ Failed to submit contact form")
            results.append(("Submit Contact Form", False))
        
        # 2. Get all contacts (admin only)
        print("2. Get All Contacts (Admin Only)...")
        response = self.make_request('GET', '/contact', auth_required=True)
        if response and response.status_code == 200:
            contacts = response.json()
            print(f"   ✅ Retrieved {len(contacts)} contacts")
            results.append(("Get All Contacts", True))
        else:
            print("   ❌ Failed to get contacts")
            results.append(("Get All Contacts", False))
        
        # 3. Update contact status (admin only)
        print("3. Update Contact Status (Admin Only)...")
        if self.test_contact_id:
            update_data = {"status": "reviewed"}
            response = self.make_request('PUT', f'/contact/{self.test_contact_id}', update_data, auth_required=True)
            if response and response.status_code == 200:
                print("   ✅ Contact status updated successfully")
                results.append(("Update Contact Status", True))
            else:
                print("   ❌ Failed to update contact status")
                results.append(("Update Contact Status", False))
        else:
            print("   ❌ No contact ID to test with")
            results.append(("Update Contact Status", False))
        
        return results

    def test_security(self):
        """Test security and unauthorized access"""
        print("\n🔒 SECURITY TESTS")
        print("-" * 50)
        
        # Test unauthorized access to protected endpoints
        protected_endpoints = [
            ('POST', '/blogs', {"title": "Unauthorized Test"}),
            ('GET', '/contact', None),
            ('POST', '/case-studies', {"title": "Unauthorized Test"})
        ]
        
        unauthorized_count = 0
        total_tests = len(protected_endpoints)
        
        for method, endpoint, data in protected_endpoints:
            print(f"Testing {method} {endpoint} without auth...")
            response = requests.post(f"{self.api_url}{endpoint}", json=data, headers={'Content-Type': 'application/json'}) if method == 'POST' else requests.get(f"{self.api_url}{endpoint}", headers={'Content-Type': 'application/json'})
            
            if response and response.status_code == 401:
                print(f"   ✅ Correctly rejected (401)")
                unauthorized_count += 1
            else:
                print(f"   ❌ Should have been rejected (got {response.status_code if response else 'no response'})")
        
        security_passed = unauthorized_count == total_tests
        print(f"\nSecurity Test Summary: {unauthorized_count}/{total_tests} endpoints properly protected")
        
        return [("Security Protection", security_passed)]

    def cleanup_test_data(self):
        """Clean up test data created during testing"""
        print("\n🧹 CLEANUP")
        print("-" * 50)
        
        # Delete test blog
        if self.test_blog_id:
            response = self.make_request('DELETE', f'/blogs/{self.test_blog_id}', auth_required=True)
            if response and response.status_code == 200:
                print("✅ Test blog deleted")
            else:
                print("❌ Failed to delete test blog")
        
        # Delete test case study
        if self.test_case_study_id:
            response = self.make_request('DELETE', f'/case-studies/{self.test_case_study_id}', auth_required=True)
            if response and response.status_code == 200:
                print("✅ Test case study deleted")
            else:
                print("❌ Failed to delete test case study")

    def run_comprehensive_tests(self):
        """Run all tests and generate final report"""
        all_results = []
        
        # Run test suites
        all_results.extend(self.test_authentication_flow())
        all_results.extend(self.test_blog_crud())
        all_results.extend(self.test_case_studies_crud())
        all_results.extend(self.test_contact_management())
        all_results.extend(self.test_security())
        
        # Cleanup
        self.cleanup_test_data()
        
        # Generate final report
        print("\n" + "=" * 80)
        print("🎯 FINAL TEST REPORT")
        print("=" * 80)
        
        passed = sum(1 for _, result in all_results if result)
        failed = sum(1 for _, result in all_results if not result)
        
        print(f"📊 Overall Results:")
        print(f"   Total Tests: {len(all_results)}")
        print(f"   Passed: {passed}")
        print(f"   Failed: {failed}")
        print(f"   Success Rate: {(passed/len(all_results)*100):.1f}%")
        
        print(f"\n📋 Detailed Results:")
        for test_name, result in all_results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"   {status} - {test_name}")
        
        if failed == 0:
            print(f"\n🎉 CONGRATULATIONS! All {len(all_results)} tests passed successfully.")
            print("   The IITCG API is fully functional and ready for production.")
        else:
            print(f"\n⚠️  {failed} test(s) failed. Please review the issues above.")
        
        return failed == 0

if __name__ == "__main__":
    tester = IITCGAPITesterFinal()
    success = tester.run_comprehensive_tests()
    exit(0 if success else 1)