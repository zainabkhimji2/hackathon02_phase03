import requests
import json

# Test registration endpoint
base_url = "http://127.0.0.1:8001"

# Test data for registration
test_user_data = {
    "email": "testuser@example.com",
    "username": "testuser",
    "password": "testpass123"  # Shorter password to avoid bcrypt 72 char limit
}

try:
    print("Testing registration endpoint...")
    response = requests.post(f"{base_url}/api/v1/auth/register", json=test_user_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")

    if response.status_code != 200:
        print("Registration failed!")
        # Try to get more detailed error information
        try:
            error_detail = response.json()
            print(f"Error details: {error_detail}")
        except:
            print("Could not parse error response as JSON")
    else:
        print("Registration successful!")
        print(f"User data: {response.json()}")

except requests.exceptions.ConnectionError:
    print("Could not connect to the server. Is it running on port 8001?")
except Exception as e:
    print(f"An error occurred: {str(e)}")