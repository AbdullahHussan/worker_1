import requests
import sys
import json
from datetime import datetime

class WorkHubAPITester:
    def __init__(self, base_url="https://workhub-14.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.worker_token = None
        self.hirer_token = None
        self.worker_id = None
        self.hirer_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "endpoint": endpoint
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "endpoint": endpoint
            })
            return False, {}

    def test_worker_registration(self):
        """Test worker registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        worker_data = {
            "email": f"worker_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": f"Test Worker {timestamp}",
            "user_type": "worker"
        }
        
        success, response = self.run_test(
            "Worker Registration",
            "POST",
            "auth/register",
            200,
            data=worker_data
        )
        
        if success and 'access_token' in response:
            self.worker_token = response['access_token']
            self.worker_id = response['user']['id']
            print(f"   Worker ID: {self.worker_id}")
            return True
        return False

    def test_hirer_registration(self):
        """Test hirer registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        hirer_data = {
            "email": f"hirer_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": f"Test Hirer {timestamp}",
            "user_type": "hirer"
        }
        
        success, response = self.run_test(
            "Hirer Registration",
            "POST",
            "auth/register",
            200,
            data=hirer_data
        )
        
        if success and 'access_token' in response:
            self.hirer_token = response['access_token']
            self.hirer_id = response['user']['id']
            print(f"   Hirer ID: {self.hirer_id}")
            return True
        return False

    def test_auth_me(self):
        """Test getting current user info"""
        if not self.worker_token:
            return False
            
        success, response = self.run_test(
            "Get Current User (Worker)",
            "GET",
            "auth/me",
            200,
            token=self.worker_token
        )
        return success

    def test_worker_profile_operations(self):
        """Test worker profile CRUD operations"""
        if not self.worker_token:
            return False

        # Get initial profile
        success, profile = self.run_test(
            "Get Worker Profile",
            "GET",
            "workers/profile",
            200,
            token=self.worker_token
        )
        
        if not success:
            return False

        # Update profile
        update_data = {
            "skills": ["Python", "JavaScript", "React"],
            "categories": ["Plumber", "Electrician"],
            "work_industry": "Technology",
            "location": "New York, USA",
            "bio": "Experienced developer and handyman",
            "hourly_rate": 50.0,
            "daily_rate": 400.0,
            "projects": [
                {
                    "title": "Kitchen Renovation",
                    "description": "Complete kitchen renovation project",
                    "completed_at": "January 2025"
                }
            ]
        }
        
        success, updated_profile = self.run_test(
            "Update Worker Profile",
            "PUT",
            "workers/profile",
            200,
            data=update_data,
            token=self.worker_token
        )
        
        return success

    def test_hirer_profile_operations(self):
        """Test hirer profile CRUD operations"""
        if not self.hirer_token:
            return False

        # Get initial profile
        success, profile = self.run_test(
            "Get Hirer Profile",
            "GET",
            "hirers/profile",
            200,
            token=self.hirer_token
        )
        
        if not success:
            return False

        # Update profile
        update_data = {
            "looking_for": ["Plumber", "Electrician"],
            "location": "New York, USA",
            "budget_min": 30.0,
            "budget_max": 100.0,
            "description": "Looking for reliable workers for home projects"
        }
        
        success, updated_profile = self.run_test(
            "Update Hirer Profile",
            "PUT",
            "hirers/profile",
            200,
            data=update_data,
            token=self.hirer_token
        )
        
        return success

    def test_categories_api(self):
        """Test categories API"""
        if not self.worker_token:
            return False
            
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200,
            token=self.worker_token
        )
        
        if success and 'categories' in response:
            print(f"   Found {len(response['categories'])} categories")
        
        return success

    def test_worker_search_and_feed(self):
        """Test worker search and feed functionality"""
        if not self.hirer_token:
            return False

        # Test worker search
        success, workers = self.run_test(
            "Search Workers",
            "GET",
            "workers/search/list?category=Plumber&location=New York",
            200,
            token=self.hirer_token
        )
        
        if success:
            print(f"   Found {len(workers)} workers in search")

        # Test worker feed
        success, feed_workers = self.run_test(
            "Get Workers Feed",
            "GET",
            "workers/feed/list",
            200,
            token=self.hirer_token
        )
        
        if success:
            print(f"   Found {len(feed_workers)} workers in feed")
        
        return success

    def test_get_worker_by_id(self):
        """Test getting worker by ID"""
        if not self.hirer_token or not self.worker_id:
            return False
            
        success, worker = self.run_test(
            "Get Worker by ID",
            "GET",
            f"workers/{self.worker_id}",
            200,
            token=self.hirer_token
        )
        
        return success

    def test_messaging_system(self):
        """Test messaging functionality"""
        if not self.worker_token or not self.hirer_token or not self.worker_id or not self.hirer_id:
            return False

        # Send message from hirer to worker
        message_data = {
            "to_user_id": self.worker_id,
            "message": "Hello, I'm interested in your services!"
        }
        
        success, response = self.run_test(
            "Send Message (Hirer to Worker)",
            "POST",
            "messages",
            200,
            data=message_data,
            token=self.hirer_token
        )
        
        if not success:
            return False

        # Get messages between users
        success, messages = self.run_test(
            "Get Messages",
            "GET",
            f"messages/{self.hirer_id}",
            200,
            token=self.worker_token
        )
        
        if success:
            print(f"   Found {len(messages)} messages")

        # Get conversations
        success, conversations = self.run_test(
            "Get Conversations",
            "GET",
            "messages/conversations/list",
            200,
            token=self.worker_token
        )
        
        if success:
            print(f"   Found {len(conversations)} conversations")
        
        return success

    def test_review_system(self):
        """Test review functionality"""
        if not self.hirer_token or not self.worker_id:
            return False

        # Create review
        review_data = {
            "worker_id": self.worker_id,
            "rating": 5,
            "comment": "Excellent work! Very professional and timely."
        }
        
        success, response = self.run_test(
            "Create Review",
            "POST",
            "reviews",
            200,
            data=review_data,
            token=self.hirer_token
        )
        
        if not success:
            return False

        # Get worker reviews
        success, reviews = self.run_test(
            "Get Worker Reviews",
            "GET",
            f"reviews/{self.worker_id}",
            200,
            token=self.hirer_token
        )
        
        if success:
            print(f"   Found {len(reviews)} reviews")
        
        return success

def main():
    print("🚀 Starting WorkHub API Tests...")
    print("=" * 50)
    
    tester = WorkHubAPITester()
    
    # Test sequence
    tests = [
        ("Worker Registration", tester.test_worker_registration),
        ("Hirer Registration", tester.test_hirer_registration),
        ("Auth Me", tester.test_auth_me),
        ("Categories API", tester.test_categories_api),
        ("Worker Profile Operations", tester.test_worker_profile_operations),
        ("Hirer Profile Operations", tester.test_hirer_profile_operations),
        ("Get Worker by ID", tester.test_get_worker_by_id),
        ("Worker Search and Feed", tester.test_worker_search_and_feed),
        ("Messaging System", tester.test_messaging_system),
        ("Review System", tester.test_review_system),
    ]
    
    for test_name, test_func in tests:
        print(f"\n📋 Running {test_name} tests...")
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    print(f"✅ Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests ({len(tester.failed_tests)}):")
        for failed in tester.failed_tests:
            print(f"   - {failed['test']}: {failed.get('error', f'Expected {failed.get(\"expected\")}, got {failed.get(\"actual\")}')}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())