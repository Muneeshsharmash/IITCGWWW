#!/usr/bin/env python3
"""
Enhanced Lucky Chakra Backend API Tests
=======================================
Comprehensive test suite for the enhanced Lucky Chakra backend APIs 
with wallet system, deposits, withdrawals, and bonus balance logic.
"""

import requests
import json
import time
from datetime import datetime
import random
import string

# Test configuration - Using actual backend URL
BASE_URL = "https://chakra-slots-ai.preview.emergentagent.com/api"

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

class EnhancedLuckyChakraTester:
    def __init__(self):
        self.test_results = {
            "total_tests": 0,
            "passed": 0,
            "failed": 0,
            "errors": []
        }
        self.test_user = None
        self.test_deposit_id = None
        self.test_withdrawal_id = None
        print(f"{Colors.BOLD}{Colors.CYAN}🎰 Enhanced Lucky Chakra Backend API Tests{Colors.END}")
        print(f"{Colors.WHITE}Testing enhanced backend at: {BASE_URL}{Colors.END}")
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
        username = f"wallettest_{timestamp}_{random_suffix}"
        password = "test123"
        return {"username": username, "password": password}
    
    def test_enhanced_registration(self):
        """Test enhanced user registration with bonus_balance and real_balance"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}👤 Enhanced User Registration Tests{Colors.END}")
        
        user_data = self.generate_test_user_data()
        try:
            response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['id', 'username', 'bonus_balance', 'real_balance', 'total_balance']
                if all(field in data for field in required_fields):
                    # Verify enhanced wallet values
                    if (data['bonus_balance'] == 500 and 
                        data['real_balance'] == 0 and
                        data['total_balance'] == 500):
                        self.test_user = {"credentials": user_data, "user_data": data}
                        self.log_test("Enhanced Registration", "PASS", 
                                    f"User: {data['username']}, Bonus: ₹{data['bonus_balance']}, Real: ₹{data['real_balance']}")
                    else:
                        self.log_test("Enhanced Registration", "FAIL", 
                                    f"Expected bonus=500, real=0, got bonus={data.get('bonus_balance')}, real={data.get('real_balance')}")
                else:
                    self.log_test("Enhanced Registration", "FAIL", "Missing wallet balance fields", data)
            else:
                self.log_test("Enhanced Registration", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Enhanced Registration", "ERROR", str(e))
    
    def test_spin_with_bonus(self):
        """Test spin engine with bonus balance logic"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎰 Spin with Bonus Balance Tests{Colors.END}")
        
        if not self.test_user:
            self.log_test("Spin with Bonus", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        
        # Test spin with bonus balance
        try:
            spin_data = {"user_id": user_id, "bet_amount": 50, "use_bonus": True}
            response = requests.post(f"{BASE_URL}/spin", json=spin_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['bet_amount', 'total_win', 'new_bonus_balance', 'new_real_balance']
                if all(field in data for field in required_fields):
                    # Verify bonus deduction and win logic
                    original_bonus = self.test_user["user_data"]["bonus_balance"]
                    # For bonus spins, bet comes from bonus and winnings go to bonus
                    expected_bonus = original_bonus - 50 + data['total_win']
                    if data['new_bonus_balance'] == expected_bonus:
                        self.log_test("Bonus Spin Logic", "PASS", 
                                    f"Bet: ₹{data['bet_amount']}, Win: ₹{data['total_win']}, New Bonus: ₹{data['new_bonus_balance']}")
                        # Update user data for next tests
                        self.test_user["user_data"]["bonus_balance"] = data['new_bonus_balance']
                        self.test_user["user_data"]["real_balance"] = data['new_real_balance']
                    else:
                        self.log_test("Bonus Spin Logic", "FAIL", 
                                    f"Expected bonus: {expected_bonus}, got: {data['new_bonus_balance']}")
                else:
                    self.log_test("Bonus Spin Logic", "FAIL", "Missing required spin fields")
            else:
                self.log_test("Bonus Spin Logic", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Bonus Spin Logic", "ERROR", str(e))
    
    def test_deposit_flow(self):
        """Test deposit creation with package system"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}💰 Deposit Flow Tests{Colors.END}")
        
        if not self.test_user:
            self.log_test("Deposit Flow", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        
        # Test deposit creation
        try:
            deposit_data = {"user_id": user_id, "package_id": "pack_100", "payment_method": "upi"}
            response = requests.post(f"{BASE_URL}/deposit", json=deposit_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['id', 'amount', 'coins', 'bonus_coins', 'status', 'upi_id']
                if all(field in data for field in required_fields):
                    # Verify package values (pack_100: amount=100, coins=1100, bonus=100)
                    if (data['amount'] == 100 and 
                        data['coins'] == 1100 and 
                        data['bonus_coins'] == 100 and
                        data['status'] == 'pending' and
                        data['upi_id'] == 'luckychakra@upi'):
                        self.test_deposit_id = data['id']
                        self.log_test("Deposit Creation", "PASS", 
                                    f"Amount: ₹{data['amount']}, Coins: {data['coins']}, Bonus: {data['bonus_coins']}, UPI: {data['upi_id']}")
                    else:
                        self.log_test("Deposit Creation", "FAIL", 
                                    f"Unexpected package values: amount={data['amount']}, coins={data['coins']}")
                else:
                    self.log_test("Deposit Creation", "FAIL", "Missing required deposit fields")
            else:
                self.log_test("Deposit Creation", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Deposit Creation", "ERROR", str(e))
    
    def test_confirm_deposit(self):
        """Test deposit confirmation and balance update"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}✅ Deposit Confirmation Tests{Colors.END}")
        
        if not self.test_deposit_id:
            self.log_test("Deposit Confirmation", "ERROR", "No deposit ID available")
            return
        
        # Test deposit confirmation
        try:
            response = requests.post(f"{BASE_URL}/deposit/{self.test_deposit_id}/confirm")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'new_balance' in data and 'coins_added' in data:
                    # Verify total coins added (1100 + 100 = 1200)
                    if data['coins_added'] == 1200:
                        self.log_test("Deposit Confirmation", "PASS", 
                                    f"Success: {data['success']}, New Balance: ₹{data['new_balance']}, Coins Added: {data['coins_added']}")
                        # Update user real balance for next tests
                        self.test_user["user_data"]["real_balance"] = data['new_balance']
                    else:
                        self.log_test("Deposit Confirmation", "FAIL", 
                                    f"Expected 1200 coins, got: {data['coins_added']}")
                else:
                    self.log_test("Deposit Confirmation", "FAIL", "Missing confirmation response fields")
            else:
                self.log_test("Deposit Confirmation", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Deposit Confirmation", "ERROR", str(e))
    
    def test_spins_for_real_balance(self):
        """Test spins to build up real balance for withdrawal"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎲 Building Real Balance for Withdrawal{Colors.END}")
        
        if not self.test_user:
            self.log_test("Real Balance Spins", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        
        # Perform a few spins with real balance to potentially increase it
        try:
            for i in range(2):
                spin_data = {"user_id": user_id, "bet_amount": 100, "use_bonus": False}  # Use real balance
                response = requests.post(f"{BASE_URL}/spin", json=spin_data)
                if response.status_code == 200:
                    data = response.json()
                    # Update balances
                    self.test_user["user_data"]["bonus_balance"] = data['new_bonus_balance']
                    self.test_user["user_data"]["real_balance"] = data['new_real_balance']
                    if i == 1:  # Log last spin result
                        self.log_test("Real Balance Spin", "PASS", 
                                    f"Real Balance After Spins: ₹{data['new_real_balance']}")
                else:
                    self.log_test("Real Balance Spin", "FAIL", f"Spin {i+1} failed")
                    return
        except Exception as e:
            self.log_test("Real Balance Spin", "ERROR", str(e))
    
    def test_withdrawal(self):
        """Test withdrawal creation with gift cards"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎁 Withdrawal Tests{Colors.END}")
        
        if not self.test_user:
            self.log_test("Withdrawal", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        real_balance = self.test_user["user_data"]["real_balance"]
        
        # Only test withdrawal if we have sufficient real balance
        if real_balance < 100:
            self.log_test("Withdrawal", "FAIL", f"Insufficient real balance for withdrawal: ₹{real_balance}")
            return
        
        # Test withdrawal creation
        try:
            withdrawal_data = {
                "user_id": user_id,
                "amount": 100,
                "gift_card_type": "amazon",
                "email": "test@test.com"
            }
            response = requests.post(f"{BASE_URL}/withdraw", json=withdrawal_data)
            if response.status_code == 200:
                data = response.json()
                required_fields = ['id', 'amount', 'gift_card_type', 'status', 'message']
                if all(field in data for field in required_fields):
                    if (data['amount'] == 100 and 
                        data['gift_card_type'] == 'amazon' and 
                        data['status'] == 'pending'):
                        self.test_withdrawal_id = data['id']
                        self.log_test("Withdrawal Creation", "PASS", 
                                    f"Amount: ₹{data['amount']}, Type: {data['gift_card_type']}, Status: {data['status']}")
                        # Update real balance (should be deducted)
                        self.test_user["user_data"]["real_balance"] -= 100
                    else:
                        self.log_test("Withdrawal Creation", "FAIL", 
                                    f"Unexpected withdrawal values: amount={data['amount']}, status={data['status']}")
                else:
                    self.log_test("Withdrawal Creation", "FAIL", "Missing withdrawal fields")
            else:
                self.log_test("Withdrawal Creation", "FAIL", f"Status: {response.status_code}, Body: {response.text}")
        except Exception as e:
            self.log_test("Withdrawal Creation", "ERROR", str(e))
    
    def test_admin_withdrawals(self):
        """Test admin withdrawals endpoint"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}👨‍💼 Admin Withdrawals Tests{Colors.END}")
        
        # Test get pending withdrawals
        try:
            response = requests.get(f"{BASE_URL}/admin/withdrawals")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Should have at least our test withdrawal
                    if len(data) > 0:
                        first_withdrawal = data[0]
                        required_fields = ['id', 'user_id', 'amount', 'gift_card_type', 'status']
                        if all(field in first_withdrawal for field in required_fields):
                            self.log_test("Admin Withdrawals", "PASS", 
                                        f"Retrieved {len(data)} pending withdrawals")
                        else:
                            self.log_test("Admin Withdrawals", "FAIL", "Missing withdrawal fields in admin response")
                    else:
                        self.log_test("Admin Withdrawals", "PASS", "No pending withdrawals (expected)")
                else:
                    self.log_test("Admin Withdrawals", "FAIL", "Response is not a list")
            else:
                self.log_test("Admin Withdrawals", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Admin Withdrawals", "ERROR", str(e))
    
    def test_daily_reward_bonus(self):
        """Test daily reward adding to bonus balance"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎁 Daily Reward (Bonus) Tests{Colors.END}")
        
        if not self.test_user:
            self.log_test("Daily Reward", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        original_bonus = self.test_user["user_data"]["bonus_balance"]
        
        # Test daily reward claim
        try:
            response = requests.post(f"{BASE_URL}/daily-reward/{user_id}")
            if response.status_code == 200:
                data = response.json()
                required_fields = ['success', 'reward_amount', 'streak_day', 'new_bonus_balance']
                if all(field in data for field in required_fields):
                    if data['success']:
                        # Verify bonus balance increased
                        expected_bonus = original_bonus + data['reward_amount']
                        if data['new_bonus_balance'] == expected_bonus:
                            self.log_test("Daily Reward Bonus", "PASS", 
                                        f"Reward: ₹{data['reward_amount']}, New Bonus: ₹{data['new_bonus_balance']}, Streak: {data['streak_day']}")
                            self.test_user["user_data"]["bonus_balance"] = data['new_bonus_balance']
                        else:
                            self.log_test("Daily Reward Bonus", "FAIL", 
                                        f"Expected bonus: {expected_bonus}, got: {data['new_bonus_balance']}")
                    else:
                        self.log_test("Daily Reward Bonus", "FAIL", f"Reward claim unsuccessful: {data.get('message')}")
                else:
                    self.log_test("Daily Reward Bonus", "FAIL", "Missing daily reward fields")
            else:
                self.log_test("Daily Reward Bonus", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Daily Reward Bonus", "ERROR", str(e))
    
    def test_wallet_info(self):
        """Test wallet info endpoint"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}👛 Wallet Info Tests{Colors.END}")
        
        if not self.test_user:
            self.log_test("Wallet Info", "ERROR", "No test user available")
            return
        
        user_id = self.test_user["user_data"]["id"]
        
        try:
            response = requests.get(f"{BASE_URL}/wallet/{user_id}")
            if response.status_code == 200:
                data = response.json()
                required_fields = ['bonus_balance', 'real_balance', 'total_balance', 'withdrawable']
                if all(field in data for field in required_fields):
                    # Verify balance consistency
                    expected_total = data['bonus_balance'] + data['real_balance']
                    if (data['total_balance'] == expected_total and 
                        data['withdrawable'] == data['real_balance']):
                        self.log_test("Wallet Info", "PASS", 
                                    f"Bonus: ₹{data['bonus_balance']}, Real: ₹{data['real_balance']}, Withdrawable: ₹{data['withdrawable']}")
                    else:
                        self.log_test("Wallet Info", "FAIL", 
                                    f"Balance inconsistency: total={data['total_balance']}, expected={expected_total}")
                else:
                    self.log_test("Wallet Info", "FAIL", "Missing wallet info fields")
            else:
                self.log_test("Wallet Info", "FAIL", f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Wallet Info", "ERROR", str(e))
    
    def test_enhanced_workflow(self):
        """Test complete enhanced workflow"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}🎮 Complete Enhanced Workflow Test{Colors.END}")
        
        # Create a new user for complete workflow test
        workflow_user_data = self.generate_test_user_data()
        
        try:
            # Step 1: Register with enhanced balances
            response = requests.post(f"{BASE_URL}/auth/register", json=workflow_user_data)
            if response.status_code != 200:
                self.log_test("Workflow - Enhanced Registration", "FAIL", f"Status: {response.status_code}")
                return
            
            user_info = response.json()
            user_id = user_info['id']
            
            # Step 2: Verify initial balances
            if user_info['bonus_balance'] != 500 or user_info['real_balance'] != 0:
                self.log_test("Workflow - Initial Balances", "FAIL", 
                            f"Expected bonus=500, real=0, got bonus={user_info['bonus_balance']}, real={user_info['real_balance']}")
                return
            
            # Step 3: Spin with bonus
            spin_data = {"user_id": user_id, "bet_amount": 50, "use_bonus": True}
            response = requests.post(f"{BASE_URL}/spin", json=spin_data)
            if response.status_code != 200:
                self.log_test("Workflow - Bonus Spin", "FAIL", f"Status: {response.status_code}")
                return
            
            spin_result = response.json()
            
            # Step 4: Create and confirm deposit
            deposit_data = {"user_id": user_id, "package_id": "pack_100", "payment_method": "upi"}
            response = requests.post(f"{BASE_URL}/deposit", json=deposit_data)
            if response.status_code != 200:
                self.log_test("Workflow - Deposit Creation", "FAIL", f"Status: {response.status_code}")
                return
            
            deposit_info = response.json()
            deposit_id = deposit_info['id']
            
            response = requests.post(f"{BASE_URL}/deposit/{deposit_id}/confirm")
            if response.status_code != 200:
                self.log_test("Workflow - Deposit Confirmation", "FAIL", f"Status: {response.status_code}")
                return
            
            # Step 5: Check wallet after deposit
            response = requests.get(f"{BASE_URL}/wallet/{user_id}")
            if response.status_code == 200:
                wallet_data = response.json()
                # Should have real balance now
                if wallet_data['real_balance'] > 0:
                    self.log_test("Enhanced Workflow", "PASS", 
                                f"Complete workflow successful - Real: ₹{wallet_data['real_balance']}, Bonus: ₹{wallet_data['bonus_balance']}")
                else:
                    self.log_test("Enhanced Workflow", "FAIL", "Real balance not updated after deposit")
            else:
                self.log_test("Enhanced Workflow", "FAIL", "Failed to get final wallet info")
        
        except Exception as e:
            self.log_test("Enhanced Workflow", "ERROR", str(e))
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 70)
        print(f"{Colors.BOLD}{Colors.CYAN}🎰 Enhanced Lucky Chakra Test Summary{Colors.END}")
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
            print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 Excellent! Enhanced Backend is working perfectly!{Colors.END}")
        elif success_rate >= 70:
            print(f"\n{Colors.YELLOW}{Colors.BOLD}⚠️  Good, but some enhanced features need attention{Colors.END}")
        else:
            print(f"\n{Colors.RED}{Colors.BOLD}🚨 Enhanced Backend needs significant fixes{Colors.END}")
        
        print("\n" + "=" * 70)

def main():
    """Main test execution"""
    print(f"\n{Colors.BOLD}Starting Enhanced Lucky Chakra Backend API Tests...{Colors.END}")
    
    tester = EnhancedLuckyChakraTester()
    
    # Run enhanced test suites in order
    tester.test_enhanced_registration()
    tester.test_spin_with_bonus()
    tester.test_deposit_flow()
    tester.test_confirm_deposit()
    tester.test_spins_for_real_balance()
    tester.test_withdrawal()
    tester.test_admin_withdrawals()
    tester.test_daily_reward_bonus()
    tester.test_wallet_info()
    tester.test_enhanced_workflow()
    
    # Print final summary
    tester.print_summary()
    
    # Return exit code based on results
    return 0 if tester.test_results["failed"] == 0 else 1

if __name__ == "__main__":
    exit(main())