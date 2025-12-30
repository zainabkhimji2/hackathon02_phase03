"""
API endpoint testing script for Todo Application
This script demonstrates how to test API endpoints
"""
import requests
import json
from typing import Dict, Any, Optional

class TodoAPIClient:
    """Client for testing Todo API endpoints"""

    def __init__(self, base_url: str, auth_token: Optional[str] = None):
        self.base_url = base_url
        self.auth_token = auth_token
        self.headers = {
            "Content-Type": "application/json"
        }
        if auth_token:
            self.headers["Authorization"] = f"Bearer {auth_token}"

    def create_task(self, user_id: str, title: str, description: Optional[str] = None) -> Dict[Any, Any]:
        """Test creating a new task"""
        url = f"{self.base_url}/api/{user_id}/tasks"
        payload = {
            "title": title,
            "description": description
        }

        response = requests.post(url, headers=self.headers, json=payload)
        return response.json()

    def get_tasks(self, user_id: str, status: Optional[str] = None) -> Dict[Any, Any]:
        """Test getting tasks for a user"""
        url = f"{self.base_url}/api/{user_id}/tasks"
        params = {}
        if status:
            params["status"] = status

        response = requests.get(url, headers=self.headers, params=params)
        return response.json()

    def update_task(self, user_id: str, task_id: int, **updates) -> Dict[Any, Any]:
        """Test updating a task"""
        url = f"{self.base_url}/api/{user_id}/tasks/{task_id}"
        response = requests.put(url, headers=self.headers, json=updates)
        return response.json()

    def delete_task(self, user_id: str, task_id: int) -> int:
        """Test deleting a task"""
        url = f"{self.base_url}/api/{user_id}/tasks/{task_id}"
        response = requests.delete(url, headers=self.headers)
        return response.status_code

    def toggle_task_completion(self, user_id: str, task_id: int, completed: bool) -> Dict[Any, Any]:
        """Test toggling task completion"""
        url = f"{self.base_url}/api/{user_id}/tasks/{task_id}/complete"
        payload = {"completed": completed}
        response = requests.patch(url, headers=self.headers, json=payload)
        return response.json()

def run_api_tests():
    """Run comprehensive API tests"""
    print("Starting API endpoint tests...")

    # Initialize client (replace with actual base URL and token)
    client = TodoAPIClient("http://localhost:8000", "test_token")
    user_id = "test_user_123"

    # Test 1: Create a task
    print("\n1. Testing task creation...")
    task_data = client.create_task(user_id, "Test Task", "This is a test task")
    print(f"Created task: {task_data}")

    # Test 2: Get tasks
    print("\n2. Testing task retrieval...")
    tasks = client.get_tasks(user_id)
    print(f"Retrieved {len(tasks)} tasks")

    # Test 3: Update task
    print("\n3. Testing task update...")
    if tasks:
        task_id = tasks[0]['id']
        updated_task = client.update_task(user_id, task_id, title="Updated Test Task")
        print(f"Updated task: {updated_task}")

    # Test 4: Toggle completion
    print("\n4. Testing completion toggle...")
    if tasks:
        task_id = tasks[0]['id']
        toggled_task = client.toggle_task_completion(user_id, task_id, True)
        print(f"Toggled task completion: {toggled_task}")

    # Test 5: Delete task
    print("\n5. Testing task deletion...")
    if tasks:
        task_id = tasks[0]['id']
        status_code = client.delete_task(user_id, task_id)
        print(f"Delete status: {status_code}")

    print("\nAPI tests completed!")

if __name__ == "__main__":
    run_api_tests()