#!/usr/bin/env python3

import requests
import json
import os

def test_unauthorized_endpoints():
    """Test specific unauthorized access scenarios"""
    
    # Load environment variables
    with open('/app/.env', 'r') as f:
        for line in f:
            if '=' in line and not line.startswith('#'):
                key, value = line.strip().split('=', 1)
                os.environ[key] = value
    
    base_url = os.environ.get('NEXT_PUBLIC_BASE_URL', 'https://iitcg-preview.preview.emergentagent.com')
    api_url = f"{base_url}/api"
    
    # Test endpoints that should require authentication
    test_endpoints = [
        {
            'method': 'POST',
            'endpoint': '/blogs',
            'data': {'title': 'Test Blog'},
            'description': 'Create blog without auth'
        },
        {
            'method': 'PUT', 
            'endpoint': '/blogs/test-id',
            'data': {'title': 'Updated Blog'},
            'description': 'Update blog without auth'
        },
        {
            'method': 'DELETE',
            'endpoint': '/blogs/test-id', 
            'data': None,
            'description': 'Delete blog without auth'
        },
        {
            'method': 'GET',
            'endpoint': '/contact',
            'data': None,
            'description': 'Get contacts without auth'
        },
        {
            'method': 'POST',
            'endpoint': '/case-studies',
            'data': {'title': 'Test Case Study'},
            'description': 'Create case study without auth'
        }
    ]
    
    print("🔍 Testing Unauthorized Access in Detail")
    print("=" * 50)
    
    for test in test_endpoints:
        url = f"{api_url}{test['endpoint']}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if test['method'] == 'GET':
                response = requests.get(url, headers=headers)
            elif test['method'] == 'POST':
                response = requests.post(url, json=test['data'], headers=headers)
            elif test['method'] == 'PUT':
                response = requests.put(url, json=test['data'], headers=headers)
            elif test['method'] == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            print(f"\n{test['description']}:")
            print(f"  {test['method']} {test['endpoint']}")
            print(f"  Status Code: {response.status_code}")
            print(f"  Response: {response.text[:200]}...")
            
            if response.status_code == 401:
                print("  ✅ Correctly rejected (401 Unauthorized)")
            else:
                print("  ❌ Should have been rejected with 401")
                
        except Exception as e:
            print(f"  ❌ Request failed: {str(e)}")

if __name__ == "__main__":
    test_unauthorized_endpoints()