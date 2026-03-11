#!/usr/bin/env python3

import requests
import json
import os

def quick_auth_test():
    """Quick test to verify authentication is working correctly"""
    
    # Load environment variables
    with open('/app/.env', 'r') as f:
        for line in f:
            if '=' in line and not line.startswith('#'):
                key, value = line.strip().split('=', 1)
                os.environ[key] = value
    
    base_url = os.environ.get('NEXT_PUBLIC_BASE_URL')
    api_url = f"{base_url}/api"
    
    print("🔍 Quick Authentication Protection Test")
    print(f"API URL: {api_url}")
    
    # Test without any auth header
    print("\n1. Testing POST /blogs without auth:")
    try:
        response = requests.post(f"{api_url}/blogs", 
                               json={"title": "Test Blog"},
                               headers={'Content-Type': 'application/json'})
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Test with invalid token
    print("\n2. Testing POST /blogs with invalid token:")
    try:
        response = requests.post(f"{api_url}/blogs",
                               json={"title": "Test Blog"},
                               headers={'Content-Type': 'application/json',
                                      'Authorization': 'Bearer invalid-token'})
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Test GET /contact without auth (should be protected)
    print("\n3. Testing GET /contact without auth:")
    try:
        response = requests.get(f"{api_url}/contact",
                              headers={'Content-Type': 'application/json'})
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   Error: {e}")
        
    # Test public endpoints (should work)
    print("\n4. Testing GET /blogs (public):")
    try:
        response = requests.get(f"{api_url}/blogs",
                              headers={'Content-Type': 'application/json'})
        print(f"   Status: {response.status_code}")
        print(f"   Response length: {len(response.text)} chars")
    except Exception as e:
        print(f"   Error: {e}")

if __name__ == "__main__":
    quick_auth_test()