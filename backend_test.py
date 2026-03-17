#!/usr/bin/env python3
"""
Lucky Chakra Slot Game Backend API Tests
========================================
Comprehensive test suite for all backend APIs of the Lucky Chakra slot game.
"""

import requests
import json
import time
from datetime import datetime
import random
import string

# Test configuration
BASE_URL = "https://chakra-slots-ai.preview.emergentagent.com/api"
TEST_USER_PREFIX = "chakra_player_"

class Colors:
    """ANSI color codes for terminal output"""
    RED = '\033[91m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    MAGENTA = '\033[95m'
    CYAN = '\033[96m'
    WHITE = '\033[97m'
    BOLD = '\033[1m'
    END = '\033[0m'

class LuckyChakraBackendTester:
    def __init__(self):
        self.test_results = {
            "total_tests": 0,
            "passed": 0,
            "failed": 0,
            "errors": []
        }
        self.test_users = []
        print(f"{Colors.BOLD}{Colors.CYAN}🎰 Lucky Chakra Slot Game Backend API Tests{Colors.END}")
        print(f"{Colors.WHITE}Testing backend at: {BASE_URL}{Colors.END}")
        print("=" * 70)
    
    def log_test(self, test_name, status, message="", response_data=None):
        """Log test results with colored output"""
        self.test_results["total_tests"] += 1
        
        if status == "PASS":
            self.test_results["passed"] += 1
            print(f"{Colors.GREEN}✅ {test_name}: PASSED{Colors.END}")
            if message:
                print(f"   {Colors.WHITE}{message}{Colors.END}")
        elif status == "FAIL":
            self.test_results["failed"] += 1
            print(f"{Colors.RED}❌ {test_name}: FAILED{Colors.END}")
            if message:
                print(f"   {Colors.YELLOW}Error: {message}{Colors.END}")
            self.test_results["errors"].append(f"{test_name}: {message}")
        elif status == "ERROR":
            self.test_results["failed"] += 1
            print(f"{Colors.RED}🔥 {test_name}: ERROR{Colors.END}")
            if message:
                print(f"   {Colors.RED}Exception: {message}{Colors.END}")
            self.test_results["errors"].append(f"{test_name}: {message}")
        
        if response_data:
            print(f"   {Colors.MAGENTA}Response: {json.dumps(response_data, indent=2, default=str)}{Colors.END}")
    
    def generate_test_user_data(self):
        """Generate unique test user credentials"""
        timestamp = int(time.time())
        random_suffix = ''.join(random.choices(string.ascii_lowercase + string.digits, k=4))
        username = f"{TEST_USER_PREFIX}{timestamp}_{random_suffix}"
        password = f"testpass_{random_suffix}_{timestamp}"
        return {"username": username, "password": password}
    
    def test_health_check(self):
        """Test basic health endpoints"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🏥 Health Check Tests{Colors.END}")
        
        try:
            # Test root endpoint
            response = requests.get(f"{BASE_URL}/")
            if response.status_code == 200:
                data = response.json()
                self.log_test("Root Endpoint", "PASS", f"Message: {data.get('message', 'N/A')}", data)
            else:
                self.log_test("Root Endpoint", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Root Endpoint", "ERROR", str(e))
        
        try:
            # Test health endpoint
            response = requests.get(f"{BASE_URL}/health")
            if response.status_code == 200:
                data = response.json()
                self.log_test("Health Check", "PASS", f"Status: {data.get('status', 'N/A')}", data)
            else:
                self.log_test("Health Check", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Health Check", "ERROR", str(e))
        
        try:
            # Test config endpoint
            response = requests.get(f"{BASE_URL}/config")
            if response.status_code == 200:
                data = response.json()
                expected_keys = ['symbols', 'paylines', 'min_bet', 'max_bet', 'reel_count', 'row_count']
                if all(key in data for key in expected_keys):
                    self.log_test("Game Config", "PASS", f"Symbols: {len(data.get('symbols', {}))}, Paylines: {data.get('paylines')}")
                else:
                    self.log_test("Game Config", "FAIL", "Missing required config keys")
            else:
                self.log_test("Game Config", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Game Config", "ERROR", str(e))
    
    def test_user_registration(self):
        """Test user registration API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}👤 User Registration Tests{Colors.END}")
        
        # Test successful registration
        user_data = self.generate_test_user_data()
        try:
            response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['id', 'username', 'coins', 'level']
                if all(field in data for field in required_fields):
                    # Verify initial values
                    if (data['username'] == user_data['username'] and 
                        data['coins'] == 10000 and 
                        data['level'] == 1):
                        self.test_users.append({"credentials": user_data, "user_data": data})
                        self.log_test("User Registration", "PASS", 
                                    f"User: {data['username']}, Coins: {data['coins']}, Level: {data['level']}")
                    else:
                        self.log_test("User Registration", "FAIL", "Incorrect initial values")
                else:
                    self.log_test("User Registration", "FAIL", "Missing required response fields")
            else:
                self.log_test("User Registration", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("User Registration", "ERROR", str(e))
        
        # Test duplicate username registration
        try:
            response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
            if response.status_code == 400:
                self.log_test("Duplicate Username Prevention", "PASS", "Correctly rejected duplicate username")
            else:
                self.log_test("Duplicate Username Prevention", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Duplicate Username Prevention", "ERROR", str(e))
    
    def test_user_login(self):
        """Test user login API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🔐 User Login Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("User Login", "ERROR", "No test users available for login test")
            return
        
        test_user = self.test_users[0]
        
        # Test successful login
        try:
            response = requests.post(f"{BASE_URL}/auth/login", json=test_user["credentials"])
            if response.status_code == 200:
                data = response.json()
                if data['id'] == test_user["user_data"]['id']:
                    self.log_test("User Login", "PASS", f"Successfully logged in user: {data['username']}")
                else:
                    self.log_test("User Login", "FAIL", "User ID mismatch")
            else:
                self.log_test("User Login", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("User Login", "ERROR", str(e))
        
        # Test invalid credentials
        try:
            invalid_creds = {"username": test_user["credentials"]["username"], "password": "wrongpassword"}
            response = requests.post(f"{BASE_URL}/auth/login", json=invalid_creds)
            if response.status_code == 401:
                self.log_test("Invalid Login Prevention", "PASS", "Correctly rejected invalid credentials")
            else:
                self.log_test("Invalid Login Prevention", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Invalid Login Prevention", "ERROR", str(e))
    
    def test_spin_engine(self):
        """Test spin engine API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎰 Spin Engine Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("Spin Engine", "ERROR", "No test users available for spin test")
            return
        
        test_user = self.test_users[0]
        user_id = test_user["user_data"]["id"]
        
        # Test successful spin
        try:
            spin_data = {"user_id": user_id, "bet_amount": 100}
            response = requests.post(f"{BASE_URL}/spin", json=spin_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['reels', 'paylines_hit', 'total_win', 'new_balance']
                if all(field in data for field in required_fields):
                    # Verify reel structure (5 reels x 3 symbols)
                    reels = data['reels']
                    if (len(reels) == 5 and all(len(reel) == 3 for reel in reels)):
                        # Verify symbols are valid
                        valid_symbols = {'coin', 'lotus', 'bell', 'elephant', 'diamond', 'chakra'}
                        all_symbols = [symbol for reel in reels for symbol in reel]
                        if all(symbol in valid_symbols for symbol in all_symbols):
                            self.log_test("Spin Engine", "PASS", 
                                        f"Win: {data['total_win']}, Balance: {data['new_balance']}, Paylines: {len(data['paylines_hit'])}")
                        else:
                            self.log_test("Spin Engine", "FAIL", "Invalid symbols in reels")
                    else:
                        self.log_test("Spin Engine", "FAIL", "Invalid reel structure")
                else:
                    self.log_test("Spin Engine", "FAIL", "Missing required response fields")
            else:
                self.log_test("Spin Engine", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Spin Engine", "ERROR", str(e))
        
        # Test insufficient balance
        try:
            high_bet_data = {"user_id": user_id, "bet_amount": 999999}
            response = requests.post(f"{BASE_URL}/spin", json=high_bet_data)
            if response.status_code == 400:
                self.log_test("Insufficient Balance Check", "PASS", "Correctly rejected high bet")
            else:
                self.log_test("Insufficient Balance Check", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Insufficient Balance Check", "ERROR", str(e))
        
        # Test invalid bet amounts
        try:
            low_bet_data = {"user_id": user_id, "bet_amount": 10}  # Below minimum
            response = requests.post(f"{BASE_URL}/spin", json=low_bet_data)
            if response.status_code == 400:
                self.log_test("Minimum Bet Validation", "PASS", "Correctly rejected low bet")
            else:
                self.log_test("Minimum Bet Validation", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Minimum Bet Validation", "ERROR", str(e))
    
    def test_daily_reward_system(self):
        """Test daily reward system"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎁 Daily Reward System Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("Daily Reward", "ERROR", "No test users available for daily reward test")
            return
        
        test_user = self.test_users[0]
        user_id = test_user["user_data"]["id"]
        
        # Test daily reward claim
        try:
            response = requests.post(f"{BASE_URL}/daily-reward/{user_id}")
            if response.status_code == 200:
                data = response.json()
                required_fields = ['success', 'reward_amount', 'streak_day', 'new_balance']
                if all(field in data for field in required_fields):
                    if data['success'] and data['streak_day'] == 1:
                        self.log_test("Daily Reward Claim", "PASS", 
                                    f"Reward: {data['reward_amount']}, Streak: {data['streak_day']}, Balance: {data['new_balance']}")
                    else:
                        self.log_test("Daily Reward Claim", "FAIL", "Unexpected reward values")
                else:
                    self.log_test("Daily Reward Claim", "FAIL", "Missing required response fields")
            else:
                self.log_test("Daily Reward Claim", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Daily Reward Claim", "ERROR", str(e))
        
        # Test reward status after claiming
        try:
            response = requests.get(f"{BASE_URL}/daily-reward-status/{user_id}")
            if response.status_code == 200:
                data = response.json()
                if 'can_claim' in data and not data['can_claim']:
                    self.log_test("Daily Reward Status", "PASS", f"Can claim: {data['can_claim']}")
                else:
                    self.log_test("Daily Reward Status", "FAIL", f"Expected can_claim=false, got: {data.get('can_claim')}")
            else:
                self.log_test("Daily Reward Status", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Daily Reward Status", "ERROR", str(e))
        
        # Test double claim prevention
        try:
            response = requests.post(f"{BASE_URL}/daily-reward/{user_id}")
            if response.status_code == 200:
                data = response.json()
                if not data.get('success', True):
                    self.log_test("Double Claim Prevention", "PASS", "Correctly prevented double claim")
                else:
                    self.log_test("Double Claim Prevention", "FAIL", "Should have prevented double claim")
            else:
                self.log_test("Double Claim Prevention", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Double Claim Prevention", "ERROR", str(e))
    
    def test_user_profile(self):
        """Test user profile API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}👤 User Profile Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("User Profile", "ERROR", "No test users available for profile test")
            return
        
        test_user = self.test_users[0]
        user_id = test_user["user_data"]["id"]
        
        # Test get user profile
        try:
            response = requests.get(f"{BASE_URL}/user/{user_id}")
            if response.status_code == 200:
                data = response.json()
                required_fields = ['id', 'username', 'coins', 'level', 'xp', 'total_spins']
                if all(field in data for field in required_fields):
                    self.log_test("User Profile", "PASS", 
                                f"User: {data['username']}, Level: {data['level']}, Coins: {data['coins']}")
                else:
                    self.log_test("User Profile", "FAIL", "Missing required profile fields")
            else:
                self.log_test("User Profile", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("User Profile", "ERROR", str(e))
        
        # Test non-existent user
        try:
            fake_user_id = "non-existent-user-id"
            response = requests.get(f"{BASE_URL}/user/{fake_user_id}")
            if response.status_code == 404:
                self.log_test("Non-existent User Check", "PASS", "Correctly returned 404 for non-existent user")
            else:
                self.log_test("Non-existent User Check", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Non-existent User Check", "ERROR", str(e))
    
    def test_leaderboard(self):
        """Test leaderboard API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🏆 Leaderboard Tests{Colors.END}")
        
        # Test main leaderboard
        try:
            response = requests.get(f"{BASE_URL}/leaderboard")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    if len(data) > 0:
                        # Check if entries have required fields
                        first_entry = data[0]
                        required_fields = ['rank', 'username', 'total_wins', 'biggest_win', 'level']
                        if all(field in first_entry for field in required_fields):
                            self.log_test("Main Leaderboard", "PASS", f"Retrieved {len(data)} entries")
                        else:
                            self.log_test("Main Leaderboard", "FAIL", "Missing required leaderboard fields")
                    else:
                        self.log_test("Main Leaderboard", "PASS", "Empty leaderboard (expected for new system)")
                else:
                    self.log_test("Main Leaderboard", "FAIL", "Response is not a list")
            else:
                self.log_test("Main Leaderboard", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Main Leaderboard", "ERROR", str(e))
        
        # Test biggest wins leaderboard
        try:
            response = requests.get(f"{BASE_URL}/leaderboard/biggest-wins")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Biggest Wins Leaderboard", "PASS", f"Retrieved {len(data)} entries")
                else:
                    self.log_test("Biggest Wins Leaderboard", "FAIL", "Response is not a list")
            else:
                self.log_test("Biggest Wins Leaderboard", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Biggest Wins Leaderboard", "ERROR", str(e))
    
    def test_transaction_history(self):
        """Test transaction history API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}💰 Transaction History Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("Transaction History", "ERROR", "No test users available for transaction test")
            return
        
        test_user = self.test_users[0]
        user_id = test_user["user_data"]["id"]
        
        try:
            response = requests.get(f"{BASE_URL}/transactions/{user_id}")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    if len(data) > 0:
                        # Should have at least welcome bonus transaction
                        first_transaction = data[0]
                        required_fields = ['id', 'user_id', 'type', 'amount', 'balance_after', 'description']
                        if all(field in first_transaction for field in required_fields):
                            self.log_test("Transaction History", "PASS", f"Retrieved {len(data)} transactions")
                        else:
                            self.log_test("Transaction History", "FAIL", "Missing required transaction fields")
                    else:
                        self.log_test("Transaction History", "FAIL", "Expected at least one transaction (welcome bonus)")
                else:
                    self.log_test("Transaction History", "FAIL", "Response is not a list")
            else:
                self.log_test("Transaction History", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Transaction History", "ERROR", str(e))
    
    def test_spin_history(self):
        """Test spin history API"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎰 Spin History Tests{Colors.END}")
        
        if not self.test_users:
            self.log_test("Spin History", "ERROR", "No test users available for spin history test")
            return
        
        test_user = self.test_users[0]
        user_id = test_user["user_data"]["id"]
        
        try:
            response = requests.get(f"{BASE_URL}/spin-history/{user_id}")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # May be empty if no spins have been performed by this user yet
                    self.log_test("Spin History", "PASS", f"Retrieved {len(data)} spin records")
                else:
                    self.log_test("Spin History", "FAIL", "Response is not a list")
            else:
                self.log_test("Spin History", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Spin History", "ERROR", str(e))
    
    def run_comprehensive_workflow_test(self):
        """Test a complete user workflow"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎮 Comprehensive Workflow Test{Colors.END}")
        
        # Create a new user for workflow test
        user_data = self.generate_test_user_data()
        
        try:
            # Step 1: Register
            response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
            if response.status_code != 200:
                self.log_test("Workflow - Registration", "FAIL", f"Status: {response.status_code}")
                return
            
            user_info = response.json()
            user_id = user_info['id']
            initial_balance = user_info['coins']
            
            # Step 2: Login
            response = requests.post(f"{BASE_URL}/auth/login", json=user_data)
            if response.status_code != 200:
                self.log_test("Workflow - Login", "FAIL", f"Status: {response.status_code}")
                return
            
            # Step 3: Perform multiple spins
            total_bet = 0
            total_win = 0
            for i in range(3):
                bet_amount = 100
                spin_data = {"user_id": user_id, "bet_amount": bet_amount}
                response = requests.post(f"{BASE_URL}/spin", json=spin_data)
                if response.status_code == 200:
                    result = response.json()
                    total_bet += bet_amount
                    total_win += result['total_win']
                else:
                    self.log_test("Workflow - Spin", "FAIL", f"Spin {i+1} failed")
                    return
            
            # Step 4: Claim daily reward
            response = requests.post(f"{BASE_URL}/daily-reward/{user_id}")
            reward_amount = 0
            if response.status_code == 200:
                reward_data = response.json()
                if reward_data['success']:
                    reward_amount = reward_data['reward_amount']
            
            # Step 5: Check final profile
            response = requests.get(f"{BASE_URL}/user/{user_id}")
            if response.status_code == 200:
                final_profile = response.json()
                final_balance = final_profile['coins']
                
                # Verify balance calculation
                expected_balance = initial_balance - total_bet + total_win + reward_amount
                if final_balance == expected_balance:
                    self.log_test("Comprehensive Workflow", "PASS", 
                                f"Initial: {initial_balance}, Final: {final_balance}, Net: {final_balance - initial_balance}")
                else:
                    self.log_test("Comprehensive Workflow", "FAIL", 
                                f"Balance mismatch. Expected: {expected_balance}, Got: {final_balance}")
            else:
                self.log_test("Comprehensive Workflow", "FAIL", "Failed to get final profile")
        
        except Exception as e:
            self.log_test("Comprehensive Workflow", "ERROR", str(e))
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 70)
        print(f"{Colors.BOLD}{Colors.CYAN}🎰 Lucky Chakra Backend Test Summary{Colors.END}")
        print("=" * 70)
        
        total = self.test_results["total_tests"]
        passed = self.test_results["passed"]
        failed = self.test_results["failed"]
        success_rate = (passed / total * 100) if total > 0 else 0
        
        print(f"📊 Total Tests: {Colors.BOLD}{total}{Colors.END}")
        print(f"✅ Passed: {Colors.GREEN}{passed}{Colors.END}")
        print(f"❌ Failed: {Colors.RED}{failed}{Colors.END}")
        print(f"📈 Success Rate: {Colors.BOLD}{success_rate:.1f}%{Colors.END}")
        
        if self.test_results["errors"]:
            print(f"\n{Colors.RED}{Colors.BOLD}💀 Failed Tests:{Colors.END}")
            for error in self.test_results["errors"]:
                print(f"   {Colors.RED}• {error}{Colors.END}")
        
        if success_rate >= 90:
            print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 Excellent! Backend is working great!{Colors.END}")
        elif success_rate >= 70:
            print(f"\n{Colors.YELLOW}{Colors.BOLD}⚠️  Good, but some issues need attention{Colors.END}")
        else:
            print(f"\n{Colors.RED}{Colors.BOLD}🚨 Backend needs significant fixes{Colors.END}")
        
        print("\n" + "=" * 70)

def main():
    """Main test execution"""
    print(f"\n{Colors.BOLD}Starting Lucky Chakra Backend API Tests...{Colors.END}")
    
    tester = LuckyChakraBackendTester()
    
    # Run all test suites
    tester.test_health_check()
    tester.test_user_registration()
    tester.test_user_login()
    tester.test_spin_engine()
    tester.test_daily_reward_system()
    tester.test_user_profile()
    tester.test_leaderboard()
    tester.test_transaction_history()
    tester.test_spin_history()
    tester.run_comprehensive_workflow_test()
    
    # Print final summary
    tester.print_summary()
    
    # Return exit code based on results
    return 0 if tester.test_results["failed"] == 0 else 1

if __name__ == "__main__":
    exit(main())