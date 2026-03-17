from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import random
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'lucky_chakra')]

# Create the main app
app = FastAPI(title="Lucky Chakra - Royal Spin of India")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============================================================================
# SYMBOL CONFIGURATION - Premium Indian Royal Theme
# ============================================================================
SYMBOLS = {
    "coin": {"id": 1, "name": "Gold Coin", "weight": 30, "payout": 1, "icon": "coin"},
    "lotus": {"id": 2, "name": "Sacred Lotus", "weight": 25, "payout": 2, "icon": "lotus"},
    "bell": {"id": 3, "name": "Temple Bell", "weight": 20, "payout": 3, "icon": "bell"},
    "elephant": {"id": 4, "name": "Royal Elephant", "weight": 15, "payout": 5, "icon": "elephant"},
    "diamond": {"id": 5, "name": "Divine Diamond", "weight": 8, "payout": 10, "icon": "diamond"},
    "chakra": {"id": 6, "name": "Golden Chakra", "weight": 2, "payout": 50, "icon": "chakra"},
}

# Payline configurations
PAYLINES = [
    {"name": "Middle Horizontal", "positions": [5, 6, 7, 8, 9], "multiplier": 1.0},
    {"name": "Top Horizontal", "positions": [0, 1, 2, 3, 4], "multiplier": 1.0},
    {"name": "Bottom Horizontal", "positions": [10, 11, 12, 13, 14], "multiplier": 1.0},
    {"name": "V Shape", "positions": [0, 6, 2, 8, 4], "multiplier": 1.2},
    {"name": "Inverted V", "positions": [10, 6, 12, 8, 14], "multiplier": 1.2},
    {"name": "Zigzag Down", "positions": [0, 6, 2, 8, 14], "multiplier": 1.5},
    {"name": "Zigzag Up", "positions": [10, 6, 12, 8, 4], "multiplier": 1.5},
    {"name": "W Shape", "positions": [0, 6, 2, 6, 4], "multiplier": 1.3},
]

# Game configuration
GAME_CONFIG = {
    "reel_count": 5,
    "row_count": 3,
    "virtual_stops": 64,
    "base_bet": 10,
    "target_rtp": 0.90,
    "min_bet": 10,
    "max_bet": 1000,
    "joining_bonus": 500,  # Non-withdrawable bonus
    "min_withdrawal": 100,
}

# Coin packages for purchase
COIN_PACKAGES = [
    {"id": "pack_50", "amount": 50, "coins": 500, "bonus": 0, "popular": False},
    {"id": "pack_100", "amount": 100, "coins": 1100, "bonus": 100, "popular": True},
    {"id": "pack_500", "amount": 500, "coins": 6000, "bonus": 1000, "popular": False},
    {"id": "pack_1000", "amount": 1000, "coins": 13000, "bonus": 2000, "popular": False},
]

# Gift card options
GIFT_CARDS = [
    {"id": "amazon", "name": "Amazon", "icon": "amazon", "min": 100, "max": 10000},
    {"id": "flipkart", "name": "Flipkart", "icon": "flipkart", "min": 100, "max": 10000},
    {"id": "blinkit", "name": "Blinkit", "icon": "blinkit", "min": 100, "max": 5000},
    {"id": "meesho", "name": "Meesho", "icon": "meesho", "min": 100, "max": 5000},
    {"id": "myntra", "name": "Myntra", "icon": "myntra", "min": 100, "max": 10000},
]

# ============================================================================
# PYDANTIC MODELS
# ============================================================================

class UserCreate(BaseModel):
    username: str
    password: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    phone: Optional[str] = None
    bonus_balance: int  # Non-withdrawable
    real_balance: int   # Withdrawable
    total_balance: int  # Combined for display
    level: int
    xp: int
    total_spins: int
    total_wins: int
    biggest_win: int
    daily_streak: int
    created_at: datetime
    last_daily_claim: Optional[datetime] = None

class SpinRequest(BaseModel):
    user_id: str
    bet_amount: int = 10
    use_bonus: bool = True  # Use bonus balance first

class SpinResult(BaseModel):
    id: str
    user_id: str
    bet_amount: int
    reels: List[List[str]]
    paylines_hit: List[Dict[str, Any]]
    total_win: int
    multiplier: float
    new_bonus_balance: int
    new_real_balance: int
    xp_earned: int
    level_up: bool
    jackpot_hit: bool
    win_type: str  # "none", "small", "medium", "big", "mega", "jackpot"
    timestamp: datetime

class DepositRequest(BaseModel):
    user_id: str
    package_id: str
    payment_method: str  # "razorpay" or "upi"

class DepositResponse(BaseModel):
    id: str
    user_id: str
    amount: int
    coins: int
    bonus_coins: int
    status: str
    payment_url: Optional[str] = None
    upi_id: Optional[str] = None
    timestamp: datetime

class WithdrawalRequest(BaseModel):
    user_id: str
    amount: int
    gift_card_type: str
    email: str

class WithdrawalResponse(BaseModel):
    id: str
    user_id: str
    amount: int
    gift_card_type: str
    status: str  # "pending", "approved", "rejected", "completed"
    gift_code: Optional[str] = None
    message: str
    timestamp: datetime

class AdminWithdrawalAction(BaseModel):
    withdrawal_id: str
    action: str  # "approve", "reject"
    gift_code: Optional[str] = None
    admin_note: Optional[str] = None

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_weighted_reel() -> List[str]:
    reel = []
    for symbol_key, symbol_data in SYMBOLS.items():
        count = int((symbol_data["weight"] / 100) * GAME_CONFIG["virtual_stops"])
        reel.extend([symbol_key] * count)
    while len(reel) < GAME_CONFIG["virtual_stops"]:
        reel.append("coin")
    random.shuffle(reel)
    return reel

def spin_reels() -> List[List[str]]:
    result = []
    for _ in range(GAME_CONFIG["reel_count"]):
        reel = create_weighted_reel()
        start_pos = random.randint(0, len(reel) - GAME_CONFIG["row_count"])
        visible_symbols = reel[start_pos:start_pos + GAME_CONFIG["row_count"]]
        result.append(visible_symbols)
    return result

def flatten_reels(reels: List[List[str]]) -> List[str]:
    flat = []
    for row in range(GAME_CONFIG["row_count"]):
        for reel in range(GAME_CONFIG["reel_count"]):
            flat.append(reels[reel][row])
    return flat

def check_payline(flat_symbols: List[str], payline: Dict) -> Optional[Dict]:
    positions = payline["positions"]
    symbols_on_line = [flat_symbols[pos] for pos in positions]
    first_symbol = symbols_on_line[0]
    match_count = 1
    
    for i in range(1, len(symbols_on_line)):
        if symbols_on_line[i] == first_symbol:
            match_count += 1
        else:
            break
    
    if match_count >= 3:
        symbol_data = SYMBOLS[first_symbol]
        base_payout = symbol_data["payout"]
        match_multipliers = {3: 1, 4: 3, 5: 10}
        payout = base_payout * match_multipliers.get(match_count, 1) * payline["multiplier"]
        
        return {
            "payline_name": payline["name"],
            "symbol": first_symbol,
            "symbol_name": symbol_data["name"],
            "match_count": match_count,
            "positions": positions[:match_count],
            "payout_multiplier": payout,
        }
    return None

def calculate_spin_result(reels: List[List[str]], bet_amount: int) -> Dict:
    flat_symbols = flatten_reels(reels)
    paylines_hit = []
    total_multiplier = 0
    jackpot_hit = False
    
    for payline in PAYLINES:
        result = check_payline(flat_symbols, payline)
        if result:
            paylines_hit.append(result)
            total_multiplier += result["payout_multiplier"]
            if result["symbol"] == "chakra" and result["match_count"] == 5:
                jackpot_hit = True
    
    total_win = int(bet_amount * total_multiplier)
    
    # Determine win type
    win_type = "none"
    if total_win > 0:
        ratio = total_win / bet_amount
        if jackpot_hit:
            win_type = "jackpot"
        elif ratio >= 50:
            win_type = "mega"
        elif ratio >= 20:
            win_type = "big"
        elif ratio >= 5:
            win_type = "medium"
        else:
            win_type = "small"
    
    return {
        "paylines_hit": paylines_hit,
        "total_win": total_win,
        "multiplier": total_multiplier,
        "jackpot_hit": jackpot_hit,
        "win_type": win_type,
    }

def calculate_xp(bet_amount: int, win_amount: int) -> int:
    base_xp = bet_amount // 5
    win_bonus = win_amount // 20
    return max(1, base_xp + win_bonus)

def calculate_level(xp: int) -> int:
    level = 1
    xp_required = 100
    total_xp = 0
    while total_xp + xp_required <= xp:
        total_xp += xp_required
        level += 1
        xp_required = int(xp_required * 1.5)
    return level

# ============================================================================
# API ROUTES
# ============================================================================

@api_router.get("/")
async def root():
    return {"message": "Welcome to Lucky Chakra - Royal Spin of India!", "version": "2.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "game": "Lucky Chakra"}

@api_router.get("/config")
async def get_game_config():
    return {
        "symbols": SYMBOLS,
        "paylines": len(PAYLINES),
        "min_bet": GAME_CONFIG["min_bet"],
        "max_bet": GAME_CONFIG["max_bet"],
        "joining_bonus": GAME_CONFIG["joining_bonus"],
        "min_withdrawal": GAME_CONFIG["min_withdrawal"],
        "coin_packages": COIN_PACKAGES,
        "gift_cards": GIFT_CARDS,
    }

# ============================================================================
# AUTH ROUTES
# ============================================================================

@api_router.post("/auth/register", response_model=UserResponse)
async def register_user(user_data: UserCreate):
    existing = await db.users.find_one({"username": user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user = {
        "id": str(uuid.uuid4()),
        "username": user_data.username,
        "password_hash": hash_password(user_data.password),
        "phone": user_data.phone,
        "bonus_balance": GAME_CONFIG["joining_bonus"],  # Non-withdrawable
        "real_balance": 0,  # Withdrawable
        "level": 1,
        "xp": 0,
        "total_spins": 0,
        "total_wins": 0,
        "biggest_win": 0,
        "daily_streak": 0,
        "total_deposited": 0,
        "total_withdrawn": 0,
        "created_at": datetime.utcnow(),
        "last_daily_claim": None,
    }
    
    await db.users.insert_one(user)
    
    # Record welcome bonus transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "type": "welcome_bonus",
        "amount": GAME_CONFIG["joining_bonus"],
        "balance_type": "bonus",
        "balance_after": user["bonus_balance"],
        "description": f"Welcome bonus of ₹{GAME_CONFIG['joining_bonus']} (Play only)",
        "timestamp": datetime.utcnow(),
    }
    await db.transactions.insert_one(transaction)
    
    return UserResponse(
        **user,
        total_balance=user["bonus_balance"] + user["real_balance"]
    )

@api_router.post("/auth/login", response_model=UserResponse)
async def login_user(user_data: UserLogin):
    user = await db.users.find_one({"username": user_data.username})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user["password_hash"] != hash_password(user_data.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )
    
    return UserResponse(
        **user,
        total_balance=user["bonus_balance"] + user["real_balance"]
    )

@api_router.get("/user/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(
        **user,
        total_balance=user["bonus_balance"] + user["real_balance"]
    )

# ============================================================================
# SPIN ROUTES
# ============================================================================

@api_router.post("/spin", response_model=SpinResult)
async def execute_spin(spin_request: SpinRequest):
    user = await db.users.find_one({"id": spin_request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    bet_amount = spin_request.bet_amount
    
    if bet_amount < GAME_CONFIG["min_bet"]:
        raise HTTPException(status_code=400, detail=f"Minimum bet is ₹{GAME_CONFIG['min_bet']}")
    if bet_amount > GAME_CONFIG["max_bet"]:
        raise HTTPException(status_code=400, detail=f"Maximum bet is ₹{GAME_CONFIG['max_bet']}")
    
    total_balance = user["bonus_balance"] + user["real_balance"]
    if total_balance < bet_amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Deduct bet - use bonus first if allowed, then real
    bonus_deduct = 0
    real_deduct = 0
    used_bonus = False
    
    if spin_request.use_bonus and user["bonus_balance"] >= bet_amount:
        bonus_deduct = bet_amount
        used_bonus = True
    elif spin_request.use_bonus and user["bonus_balance"] > 0:
        bonus_deduct = user["bonus_balance"]
        real_deduct = bet_amount - bonus_deduct
        used_bonus = True
    else:
        real_deduct = bet_amount
    
    # Spin the reels
    reels = spin_reels()
    result = calculate_spin_result(reels, bet_amount)
    
    # Calculate new balances
    # Winnings go to real balance ONLY if bet was from real balance
    new_bonus_balance = user["bonus_balance"] - bonus_deduct
    new_real_balance = user["real_balance"] - real_deduct
    
    # Winnings from bonus play stay as bonus, from real play go to real
    if result["total_win"] > 0:
        if used_bonus and bonus_deduct == bet_amount:
            # Full bonus bet - winnings stay as bonus (can be played but not withdrawn)
            new_bonus_balance += result["total_win"]
        else:
            # Any real money involved - winnings go to real balance
            new_real_balance += result["total_win"]
    
    # Calculate XP
    xp_earned = calculate_xp(bet_amount, result["total_win"])
    new_xp = user["xp"] + xp_earned
    old_level = user["level"]
    new_level = calculate_level(new_xp)
    level_up = new_level > old_level
    
    # Update user
    update_data = {
        "bonus_balance": new_bonus_balance,
        "real_balance": new_real_balance,
        "xp": new_xp,
        "level": new_level,
        "total_spins": user["total_spins"] + 1,
    }
    
    if result["total_win"] > 0:
        update_data["total_wins"] = user["total_wins"] + result["total_win"]
        if result["total_win"] > user["biggest_win"]:
            update_data["biggest_win"] = result["total_win"]
    
    await db.users.update_one({"id": user["id"]}, {"$set": update_data})
    
    # Record spin
    spin_record = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "bet_amount": bet_amount,
        "used_bonus": used_bonus,
        "reels": reels,
        "paylines_hit": result["paylines_hit"],
        "total_win": result["total_win"],
        "multiplier": result["multiplier"],
        "new_bonus_balance": new_bonus_balance,
        "new_real_balance": new_real_balance,
        "xp_earned": xp_earned,
        "level_up": level_up,
        "jackpot_hit": result["jackpot_hit"],
        "win_type": result["win_type"],
        "timestamp": datetime.utcnow(),
    }
    await db.spins.insert_one(spin_record)
    
    return SpinResult(**spin_record)

# ============================================================================
# WALLET & PAYMENT ROUTES
# ============================================================================

@api_router.get("/wallet/{user_id}")
async def get_wallet(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "bonus_balance": user["bonus_balance"],
        "real_balance": user["real_balance"],
        "total_balance": user["bonus_balance"] + user["real_balance"],
        "total_deposited": user.get("total_deposited", 0),
        "total_withdrawn": user.get("total_withdrawn", 0),
        "withdrawable": user["real_balance"],
    }

@api_router.post("/deposit", response_model=DepositResponse)
async def create_deposit(deposit_req: DepositRequest):
    user = await db.users.find_one({"id": deposit_req.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Find package
    package = next((p for p in COIN_PACKAGES if p["id"] == deposit_req.package_id), None)
    if not package:
        raise HTTPException(status_code=400, detail="Invalid package")
    
    deposit = {
        "id": str(uuid.uuid4()),
        "user_id": deposit_req.user_id,
        "package_id": deposit_req.package_id,
        "amount": package["amount"],
        "coins": package["coins"],
        "bonus_coins": package["bonus"],
        "payment_method": deposit_req.payment_method,
        "status": "pending",
        "timestamp": datetime.utcnow(),
    }
    
    # MOCK: Generate payment info
    if deposit_req.payment_method == "razorpay":
        deposit["payment_url"] = f"https://razorpay.com/pay/mock_{deposit['id']}"
    else:  # UPI
        deposit["upi_id"] = "luckychakra@upi"
    
    await db.deposits.insert_one(deposit)
    
    return DepositResponse(**deposit)

@api_router.post("/deposit/{deposit_id}/confirm")
async def confirm_deposit(deposit_id: str):
    """MOCK: Confirm deposit payment - In production, this would be a webhook"""
    deposit = await db.deposits.find_one({"id": deposit_id})
    if not deposit:
        raise HTTPException(status_code=404, detail="Deposit not found")
    
    if deposit["status"] != "pending":
        raise HTTPException(status_code=400, detail="Deposit already processed")
    
    user = await db.users.find_one({"id": deposit["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Add coins to real balance
    total_coins = deposit["coins"] + deposit["bonus_coins"]
    new_real_balance = user["real_balance"] + total_coins
    new_total_deposited = user.get("total_deposited", 0) + deposit["amount"]
    
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {
            "real_balance": new_real_balance,
            "total_deposited": new_total_deposited,
        }}
    )
    
    await db.deposits.update_one(
        {"id": deposit_id},
        {"$set": {"status": "completed"}}
    )
    
    # Record transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "type": "deposit",
        "amount": total_coins,
        "balance_type": "real",
        "balance_after": new_real_balance,
        "description": f"Deposit ₹{deposit['amount']} → {total_coins} coins",
        "timestamp": datetime.utcnow(),
    }
    await db.transactions.insert_one(transaction)
    
    return {"success": True, "new_balance": new_real_balance, "coins_added": total_coins}

@api_router.post("/withdraw", response_model=WithdrawalResponse)
async def create_withdrawal(withdraw_req: WithdrawalRequest):
    user = await db.users.find_one({"id": withdraw_req.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if withdraw_req.amount < GAME_CONFIG["min_withdrawal"]:
        raise HTTPException(status_code=400, detail=f"Minimum withdrawal is ₹{GAME_CONFIG['min_withdrawal']}")
    
    if user["real_balance"] < withdraw_req.amount:
        raise HTTPException(status_code=400, detail="Insufficient withdrawable balance")
    
    # Validate gift card type
    gift_card = next((g for g in GIFT_CARDS if g["id"] == withdraw_req.gift_card_type), None)
    if not gift_card:
        raise HTTPException(status_code=400, detail="Invalid gift card type")
    
    if withdraw_req.amount < gift_card["min"] or withdraw_req.amount > gift_card["max"]:
        raise HTTPException(
            status_code=400, 
            detail=f"{gift_card['name']} gift card range: ₹{gift_card['min']} - ₹{gift_card['max']}"
        )
    
    # Deduct from real balance
    new_real_balance = user["real_balance"] - withdraw_req.amount
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"real_balance": new_real_balance}}
    )
    
    withdrawal = {
        "id": str(uuid.uuid4()),
        "user_id": withdraw_req.user_id,
        "amount": withdraw_req.amount,
        "gift_card_type": withdraw_req.gift_card_type,
        "gift_card_name": gift_card["name"],
        "email": withdraw_req.email,
        "status": "pending",
        "gift_code": None,
        "admin_note": None,
        "message": "Withdrawal request submitted. Admin will review within 24 hours.",
        "timestamp": datetime.utcnow(),
    }
    
    await db.withdrawals.insert_one(withdrawal)
    
    return WithdrawalResponse(**withdrawal)

@api_router.get("/withdrawals/{user_id}")
async def get_user_withdrawals(user_id: str):
    withdrawals = await db.withdrawals.find({"user_id": user_id}).sort("timestamp", -1).to_list(50)
    return withdrawals

# ============================================================================
# ADMIN ROUTES
# ============================================================================

@api_router.get("/admin/withdrawals")
async def get_pending_withdrawals(status: str = "pending"):
    withdrawals = await db.withdrawals.find({"status": status}).sort("timestamp", 1).to_list(100)
    
    # Enrich with user info and fix serialization
    for w in withdrawals:
        # Remove MongoDB _id field that causes serialization issues
        if "_id" in w:
            del w["_id"]
        
        user = await db.users.find_one({"id": w["user_id"]})
        if user:
            w["username"] = user["username"]
            w["user_total_deposited"] = user.get("total_deposited", 0)
            w["user_total_withdrawn"] = user.get("total_withdrawn", 0)
    
    return withdrawals

@api_router.post("/admin/withdrawal/action")
async def process_withdrawal(action: AdminWithdrawalAction):
    withdrawal = await db.withdrawals.find_one({"id": action.withdrawal_id})
    if not withdrawal:
        raise HTTPException(status_code=404, detail="Withdrawal not found")
    
    if withdrawal["status"] != "pending":
        raise HTTPException(status_code=400, detail="Withdrawal already processed")
    
    user = await db.users.find_one({"id": withdrawal["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if action.action == "approve":
        if not action.gift_code:
            raise HTTPException(status_code=400, detail="Gift code required for approval")
        
        # Update withdrawal
        await db.withdrawals.update_one(
            {"id": action.withdrawal_id},
            {"$set": {
                "status": "completed",
                "gift_code": action.gift_code,
                "admin_note": action.admin_note,
                "message": f"Approved! Your {withdrawal['gift_card_name']} gift code has been sent.",
                "processed_at": datetime.utcnow(),
            }}
        )
        
        # Update user total withdrawn
        new_total_withdrawn = user.get("total_withdrawn", 0) + withdrawal["amount"]
        await db.users.update_one(
            {"id": user["id"]},
            {"$set": {"total_withdrawn": new_total_withdrawn}}
        )
        
        # Record transaction
        transaction = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "withdrawal",
            "amount": -withdrawal["amount"],
            "balance_type": "real",
            "balance_after": user["real_balance"],
            "description": f"Withdrawal ₹{withdrawal['amount']} to {withdrawal['gift_card_name']}",
            "timestamp": datetime.utcnow(),
        }
        await db.transactions.insert_one(transaction)
        
        return {"success": True, "message": "Withdrawal approved"}
    
    elif action.action == "reject":
        # Refund to real balance
        new_real_balance = user["real_balance"] + withdrawal["amount"]
        await db.users.update_one(
            {"id": user["id"]},
            {"$set": {"real_balance": new_real_balance}}
        )
        
        await db.withdrawals.update_one(
            {"id": action.withdrawal_id},
            {"$set": {
                "status": "rejected",
                "admin_note": action.admin_note,
                "message": f"Rejected: {action.admin_note or 'Contact support for details'}",
                "processed_at": datetime.utcnow(),
            }}
        )
        
        return {"success": True, "message": "Withdrawal rejected and refunded"}
    
    raise HTTPException(status_code=400, detail="Invalid action")

@api_router.get("/admin/stats")
async def get_admin_stats():
    total_users = await db.users.count_documents({})
    total_deposits = await db.deposits.count_documents({"status": "completed"})
    total_withdrawals = await db.withdrawals.count_documents({"status": "completed"})
    pending_withdrawals = await db.withdrawals.count_documents({"status": "pending"})
    
    # Calculate totals
    deposits = await db.deposits.find({"status": "completed"}).to_list(10000)
    total_deposit_amount = sum(d["amount"] for d in deposits)
    
    withdrawals = await db.withdrawals.find({"status": "completed"}).to_list(10000)
    total_withdrawal_amount = sum(w["amount"] for w in withdrawals)
    
    return {
        "total_users": total_users,
        "total_deposits": total_deposits,
        "total_deposit_amount": total_deposit_amount,
        "total_withdrawals": total_withdrawals,
        "total_withdrawal_amount": total_withdrawal_amount,
        "pending_withdrawals": pending_withdrawals,
        "profit": total_deposit_amount - total_withdrawal_amount,
    }

# ============================================================================
# DAILY REWARD ROUTES
# ============================================================================

@api_router.post("/daily-reward/{user_id}")
async def claim_daily_reward(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    now = datetime.utcnow()
    last_claim = user.get("last_daily_claim")
    
    if last_claim:
        time_diff = now - last_claim
        if time_diff < timedelta(hours=24):
            next_claim = last_claim + timedelta(hours=24)
            return {
                "success": False,
                "reward_amount": 0,
                "streak_day": user["daily_streak"],
                "new_bonus_balance": user["bonus_balance"],
                "next_claim_time": next_claim,
                "message": f"Come back in {int((next_claim - now).total_seconds() // 3600)} hours!"
            }
        
        if time_diff < timedelta(hours=48):
            new_streak = min(user["daily_streak"] + 1, 7)
        else:
            new_streak = 1
    else:
        new_streak = 1
    
    # Daily rewards (bonus balance - non-withdrawable)
    daily_rewards = {1: 50, 2: 75, 3: 100, 4: 150, 5: 200, 6: 300, 7: 500}
    reward = daily_rewards.get(new_streak, 50)
    
    new_bonus_balance = user["bonus_balance"] + reward
    
    await db.users.update_one(
        {"id": user_id},
        {"$set": {
            "bonus_balance": new_bonus_balance,
            "daily_streak": new_streak,
            "last_daily_claim": now,
        }}
    )
    
    # Record transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "type": "daily_reward",
        "amount": reward,
        "balance_type": "bonus",
        "balance_after": new_bonus_balance,
        "description": f"Day {new_streak} daily reward (Play only)",
        "timestamp": now,
    }
    await db.transactions.insert_one(transaction)
    
    return {
        "success": True,
        "reward_amount": reward,
        "streak_day": new_streak,
        "new_bonus_balance": new_bonus_balance,
        "next_claim_time": now + timedelta(hours=24),
        "message": f"Day {new_streak} reward: ₹{reward} bonus coins!"
    }

@api_router.get("/daily-reward-status/{user_id}")
async def get_daily_reward_status(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    now = datetime.utcnow()
    last_claim = user.get("last_daily_claim")
    
    daily_rewards = {1: 50, 2: 75, 3: 100, 4: 150, 5: 200, 6: 300, 7: 500}
    
    if not last_claim:
        return {
            "can_claim": True,
            "streak_day": 1,
            "current_streak": 0,
            "next_reward": daily_rewards[1],
            "time_until_next": 0,
            "rewards_schedule": daily_rewards,
        }
    
    time_diff = now - last_claim
    can_claim = time_diff >= timedelta(hours=24)
    
    if can_claim:
        if time_diff < timedelta(hours=48):
            next_streak = min(user["daily_streak"] + 1, 7)
        else:
            next_streak = 1
    else:
        next_streak = min(user["daily_streak"] + 1, 7)
    
    time_until_next = 0 if can_claim else int((last_claim + timedelta(hours=24) - now).total_seconds())
    
    return {
        "can_claim": can_claim,
        "streak_day": next_streak,
        "current_streak": user["daily_streak"],
        "next_reward": daily_rewards.get(next_streak, 50),
        "time_until_next": max(0, time_until_next),
        "rewards_schedule": daily_rewards,
    }

# ============================================================================
# LEADERBOARD ROUTES
# ============================================================================

@api_router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    users = await db.users.find().sort("total_wins", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        leaderboard.append({
            "rank": rank,
            "username": user["username"],
            "total_wins": user["total_wins"],
            "biggest_win": user["biggest_win"],
            "level": user["level"],
        })
    
    return leaderboard

@api_router.get("/leaderboard/biggest-wins")
async def get_biggest_wins_leaderboard(limit: int = 10):
    users = await db.users.find().sort("biggest_win", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        leaderboard.append({
            "rank": rank,
            "username": user["username"],
            "total_wins": user["total_wins"],
            "biggest_win": user["biggest_win"],
            "level": user["level"],
        })
    
    return leaderboard

# ============================================================================
# TRANSACTION HISTORY
# ============================================================================

@api_router.get("/transactions/{user_id}")
async def get_transactions(user_id: str, limit: int = 30):
    transactions = await db.transactions.find({"user_id": user_id}).sort("timestamp", -1).limit(limit).to_list(limit)
    return transactions

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
