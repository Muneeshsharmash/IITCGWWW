#!/usr/bin/env python3

import requests
import json
import os
from datetime import datetime
import uuid

class IITCGAPITester:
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
        
        print(f"Testing IITCG API at: {self.api_url}")
        print("=" * 60)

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

    def test_root_endpoint(self):
        """Test root API endpoint"""
        print("\n🔍 Testing Root Endpoint")
        response = self.make_request('GET', '/')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Root endpoint working: {data.get('message', 'No message')}")
            return True
        else:
            print(f"❌ Root endpoint failed: {response.status_code if response else 'No response'}")
            return False

    def test_seed_admin(self):
        """Test admin user seeding"""
        print("\n🔍 Testing Admin User Seeding")
        response = self.make_request('POST', '/seed-admin')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Admin seeding: {data.get('message', 'Success')}")
            return True
        else:
            print(f"❌ Admin seeding failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_login(self):
        """Test admin login"""
        print("\n🔍 Testing Admin Login")
        login_data = {
            "username": "muneesh",
            "password": "HH@@r242025"
        }
        
        response = self.make_request('POST', '/auth/login', login_data)
        
        if response and response.status_code == 200:
            data = response.json()
            self.auth_token = data.get('token')
            print(f"✅ Login successful. Token received: {self.auth_token[:20]}..." if self.auth_token else "No token")
            print(f"User info: {data.get('user', {})}")
            return True
        else:
            print(f"❌ Login failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_verify_token(self):
        """Test JWT token verification"""
        print("\n🔍 Testing Token Verification")
        response = self.make_request('GET', '/auth/verify', auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Token verification successful: {data}")
            return True
        else:
            print(f"❌ Token verification failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_blogs_get_all(self):
        """Test getting all blogs (public)"""
        print("\n🔍 Testing Get All Blogs (Public)")
        response = self.make_request('GET', '/blogs')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Get all blogs successful. Found {len(data)} blogs")
            return True
        else:
            print(f"❌ Get all blogs failed: {response.status_code if response else 'No response'}")
            return False

    def test_blogs_create(self):
        """Test creating a blog (auth required)"""
        print("\n🔍 Testing Create Blog (Auth Required)")
        blog_data = {
            "title": "Test Blog Post for API Testing",
            "content": "This is a comprehensive test blog post to verify the API functionality. It contains detailed content about IITCG services.",
            "excerpt": "A test blog post for API validation",
            "category": "Technology",
            "author": "IITCG Test Team",
            "image": "https://example.com/test-image.jpg"
        }
        
        response = self.make_request('POST', '/blogs', blog_data, auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            self.test_blog_id = data.get('id')
            print(f"✅ Blog created successfully. ID: {self.test_blog_id}")
            print(f"Blog title: {data.get('title')}")
            return True
        else:
            print(f"❌ Blog creation failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_blogs_get_single(self):
        """Test getting a single blog"""
        print("\n🔍 Testing Get Single Blog")
        if not self.test_blog_id:
            print("❌ No test blog ID available")
            return False
            
        response = self.make_request('GET', f'/blogs/{self.test_blog_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Get single blog successful: {data.get('title')}")
            return True
        else:
            print(f"❌ Get single blog failed: {response.status_code if response else 'No response'}")
            return False

    def test_blogs_update(self):
        """Test updating a blog (auth required)"""
        print("\n🔍 Testing Update Blog (Auth Required)")
        if not self.test_blog_id:
            print("❌ No test blog ID available")
            return False
            
        update_data = {
            "title": "Updated Test Blog Post",
            "content": "This blog post has been updated through the API testing process.",
            "category": "Updated Category"
        }
        
        response = self.make_request('PUT', f'/blogs/{self.test_blog_id}', update_data, auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Blog updated successfully: {data.get('title')}")
            return True
        else:
            print(f"❌ Blog update failed: {response.status_code if response else 'No response'}")
            return False

    def test_case_studies_get_all(self):
        """Test getting all case studies (public)"""
        print("\n🔍 Testing Get All Case Studies (Public)")
        response = self.make_request('GET', '/case-studies')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Get all case studies successful. Found {len(data)} case studies")
            return True
        else:
            print(f"❌ Get all case studies failed: {response.status_code if response else 'No response'}")
            return False

    def test_case_studies_create(self):
        """Test creating a case study (auth required)"""
        print("\n🔍 Testing Create Case Study (Auth Required)")
        case_study_data = {
            "title": "Digital Transformation for Manufacturing Company",
            "company": "TechFlow Industries",
            "industry": "Manufacturing",
            "problem": "The company was struggling with outdated legacy systems that couldn't scale with their growing business needs.",
            "solution": "We implemented a comprehensive digital transformation strategy including cloud migration and process automation.",
            "technology": "Cloud Computing, AI/ML, Process Automation",
            "results": "40% increase in operational efficiency, 60% reduction in processing time, and 25% cost savings.",
            "image": "https://example.com/case-study-image.jpg"
        }
        
        response = self.make_request('POST', '/case-studies', case_study_data, auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            self.test_case_study_id = data.get('id')
            print(f"✅ Case study created successfully. ID: {self.test_case_study_id}")
            print(f"Case study title: {data.get('title')}")
            return True
        else:
            print(f"❌ Case study creation failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_case_studies_get_single(self):
        """Test getting a single case study"""
        print("\n🔍 Testing Get Single Case Study")
        if not self.test_case_study_id:
            print("❌ No test case study ID available")
            return False
            
        response = self.make_request('GET', f'/case-studies/{self.test_case_study_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Get single case study successful: {data.get('title')}")
            return True
        else:
            print(f"❌ Get single case study failed: {response.status_code if response else 'No response'}")
            return False

    def test_case_studies_update(self):
        """Test updating a case study (auth required)"""
        print("\n🔍 Testing Update Case Study (Auth Required)")
        if not self.test_case_study_id:
            print("❌ No test case study ID available")
            return False
            
        update_data = {
            "title": "Updated: Digital Transformation Success Story",
            "results": "Updated results: 45% increase in operational efficiency, 65% reduction in processing time."
        }
        
        response = self.make_request('PUT', f'/case-studies/{self.test_case_study_id}', update_data, auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Case study updated successfully: {data.get('title')}")
            return True
        else:
            print(f"❌ Case study update failed: {response.status_code if response else 'No response'}")
            return False

    def test_contact_form_submit(self):
        """Test submitting contact form (public)"""
        print("\n🔍 Testing Contact Form Submission (Public)")
        contact_data = {
            "name": "Rajesh Kumar",
            "email": "rajesh.kumar@testcompany.com",
            "company": "Test Solutions Pvt Ltd",
            "phone": "+91-9876543210",
            "message": "We are interested in your digital transformation services for our manufacturing business. Please provide more information about your consulting packages.",
            "services": "Digital Transformation, Cloud Migration"
        }
        
        response = self.make_request('POST', '/contact', contact_data)
        
        if response and response.status_code == 200:
            data = response.json()
            self.test_contact_id = data.get('contact', {}).get('id')
            print(f"✅ Contact form submitted successfully. ID: {self.test_contact_id}")
            print(f"Response message: {data.get('message')}")
            return True
        else:
            print(f"❌ Contact form submission failed: {response.status_code if response else 'No response'}")
            if response:
                print(f"Response: {response.text}")
            return False

    def test_contacts_get_all(self):
        """Test getting all contacts (admin only)"""
        print("\n🔍 Testing Get All Contacts (Admin Only)")
        response = self.make_request('GET', '/contact', auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Get all contacts successful. Found {len(data)} contacts")
            return True
        else:
            print(f"❌ Get all contacts failed: {response.status_code if response else 'No response'}")
            return False

    def test_contact_update_status(self):
        """Test updating contact status (admin only)"""
        print("\n🔍 Testing Update Contact Status (Admin Only)")
        if not self.test_contact_id:
            print("❌ No test contact ID available")
            return False
            
        update_data = {"status": "reviewed"}
        
        response = self.make_request('PUT', f'/contact/{self.test_contact_id}', update_data, auth_required=True)
        
        if response and response.status_code == 200:
            data = response.json()
            print(f"✅ Contact status updated successfully: {data.get('message')}")
            return True
        else:
            print(f"❌ Contact status update failed: {response.status_code if response else 'No response'}")
            return False

    def test_unauthorized_access(self):
        """Test endpoints without proper authentication"""
        print("\n🔍 Testing Unauthorized Access")
        
        # Store current token
        current_token = self.auth_token
        self.auth_token = None
        
        # Test protected endpoints without auth (don't pass auth_required=True, just make raw requests)
        endpoints_to_test = [
            ('POST', '/blogs', {"title": "Test"}),
            ('PUT', f'/blogs/{self.test_blog_id}', {"title": "Test"}),
            ('DELETE', f'/blogs/{self.test_blog_id}', None),
            ('GET', '/contact', None),
            ('POST', '/case-studies', {"title": "Test Case Study"})
        ]
        
        unauthorized_count = 0
        for method, endpoint, data in endpoints_to_test:
            response = self.make_request(method, endpoint, data, auth_required=False)
            print(f"  Testing {method} {endpoint}: {response.status_code if response else 'No response'}")
            if response and response.status_code == 401:
                unauthorized_count += 1
        
        # Restore token
        self.auth_token = current_token
        
        if unauthorized_count == len(endpoints_to_test):
            print(f"✅ All protected endpoints properly reject unauthorized access ({unauthorized_count}/{len(endpoints_to_test)})")
            return True
        else:
            print(f"❌ Some protected endpoints allow unauthorized access ({unauthorized_count}/{len(endpoints_to_test)})")
            return False

    def cleanup_test_data(self):
        """Clean up test data created during testing"""
        print("\n🧹 Cleaning up test data...")
        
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

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting IITCG API Comprehensive Testing")
        print(f"Testing environment: {self.api_url}")
        
        test_results = []
        
        # Authentication Tests
        test_results.append(("Root Endpoint", self.test_root_endpoint()))
        test_results.append(("Admin Seeding", self.test_seed_admin()))
        test_results.append(("Admin Login", self.test_login()))
        test_results.append(("Token Verification", self.test_verify_token()))
        
        # Blog Tests
        test_results.append(("Get All Blogs", self.test_blogs_get_all()))
        test_results.append(("Create Blog", self.test_blogs_create()))
        test_results.append(("Get Single Blog", self.test_blogs_get_single()))
        test_results.append(("Update Blog", self.test_blogs_update()))
        
        # Case Study Tests
        test_results.append(("Get All Case Studies", self.test_case_studies_get_all()))
        test_results.append(("Create Case Study", self.test_case_studies_create()))
        test_results.append(("Get Single Case Study", self.test_case_studies_get_single()))
        test_results.append(("Update Case Study", self.test_case_studies_update()))
        
        # Contact Tests
        test_results.append(("Submit Contact Form", self.test_contact_form_submit()))
        test_results.append(("Get All Contacts", self.test_contacts_get_all()))
        test_results.append(("Update Contact Status", self.test_contact_update_status()))
        
        # Security Tests
        test_results.append(("Unauthorized Access Protection", self.test_unauthorized_access()))
        
        # Cleanup
        self.cleanup_test_data()
        
        # Print Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = 0
        failed = 0
        
        for test_name, result in test_results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} - {test_name}")
            if result:
                passed += 1
            else:
                failed += 1
        
        print(f"\nTotal Tests: {len(test_results)}")
        print(f"Passed: {passed}")
        print(f"Failed: {failed}")
        print(f"Success Rate: {(passed/len(test_results)*100):.1f}%")
        
        if failed == 0:
            print("\n🎉 ALL TESTS PASSED! API is working correctly.")
        else:
            print(f"\n⚠️  {failed} test(s) failed. Please check the issues above.")
        
        return failed == 0

if __name__ == "__main__":
    tester = IITCGAPITester()
    success = tester.run_all_tests()
    exit(0 if success else 1)