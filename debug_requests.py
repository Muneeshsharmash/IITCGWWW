#!/usr/bin/env python3

import requests
import os

# Load environment variables
with open('/app/.env', 'r') as f:
    for line in f:
        if '=' in line and not line.startswith('#'):
            key, value = line.strip().split('=', 1)
            os.environ[key] = value

base_url = os.environ.get('NEXT_PUBLIC_BASE_URL')
api_url = f"{base_url}/api"

print("Debug: Testing requests library behavior")
print(f"API URL: {api_url}")

try:
    print("\nTesting POST /blogs without auth using requests:")
    response = requests.post(f"{api_url}/blogs", 
                           json={"title": "Test"},
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    print(f"Status Code: {response.status_code}")
    print(f"Response Text: {response.text}")
    print(f"Response Headers: {dict(response.headers)}")
    
except requests.exceptions.Timeout:
    print("Request timed out")
except requests.exceptions.ConnectionError as e:
    print(f"Connection error: {e}")
except Exception as e:
    print(f"Other error: {e}")

print("\nTesting GET /contact without auth:")
try:
    response = requests.get(f"{api_url}/contact", 
                          headers={'Content-Type': 'application/json'},
                          timeout=10)
    print(f"Status Code: {response.status_code}")
    print(f"Response Text: {response.text}")
except Exception as e:
    print(f"Error: {e}")

print("\nTesting public endpoint GET /blogs:")
try:
    response = requests.get(f"{api_url}/blogs", 
                          headers={'Content-Type': 'application/json'},
                          timeout=10)
    print(f"Status Code: {response.status_code}")
    print(f"Response Text: {response.text}")
except Exception as e:
    print(f"Error: {e}")