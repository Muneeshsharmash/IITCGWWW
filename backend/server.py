from fastapi import FastAPI, APIRouter, HTTPException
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

# Create the main app without a prefix
app = FastAPI(title="Lucky Chakra - Royal Spin of India")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============================================================================
# SYMBOL CONFIGURATION - Indian Royal Theme
# ============================================================================
SYMBOLS = {
    "coin": {"id": 1, "name": "Coin", "weight": 30, "payout": 1, "emoji": "🪙"},
    "lotus": {"id": 2, "name": "Lotus", "weight": 25, "payout": 2, "emoji": "🪷"},
    "bell": {"id": 3, "name": "Bell", "weight": 20, "payout": 3, "emoji": "🔔"},
    "elephant": {"id": 4, "name": "Elephant", "weight": 15, "payout": 5, "emoji": "🐘"},
    "diamond": {"id": 5, "name": "Diamond", "weight": 8, "payout": 10, "emoji": "💎"},
    "chakra": {"id": 6, "name": "Chakra", "weight": 2, "payout": 50, "emoji": "☸️"},
}

# Payline configurations (5 reels, 3 rows = 15 positions)
# Positions: [0,1,2,3,4] = top row, [5,6,7,8,9] = middle row, [10,11,12,13,14] = bottom row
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
    "base_bet": 100,
    "target_rtp": 0.90,  # 90% Return to Player
    "min_bet": 50,
    "max_bet": 10000,
    "starting_coins": 10000,
    "daily_reward_base": 1000,
    "daily_reward_streak_bonus": 200,
}

# ============================================================================
# PYDANTIC MODELS
# ============================================================================

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    coins: int
    gems: int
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
    bet_amount: int = 100

class SpinResult(BaseModel):
    id: str
    user_id: str
    bet_amount: int
    reels: List[List[str]]  # 5 reels x 3 symbols each
    paylines_hit: List[Dict[str, Any]]
    total_win: int
    new_balance: int
    xp_earned: int
    level_up: bool
    jackpot_hit: bool
    timestamp: datetime

class DailyRewardResponse(BaseModel):
    success: bool
    reward_amount: int
    streak_day: int
    new_balance: int
    next_claim_time: Optional[datetime] = None
    message: str

class LeaderboardEntry(BaseModel):
    rank: int
    username: str
    total_wins: int
    biggest_win: int
    level: int

class TransactionResponse(BaseModel):
    id: str
    user_id: str
    type: str
    amount: int
    balance_after: int
    description: str
    timestamp: datetime

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def hash_password(password: str) -> str:
    """Simple password hashing"""
    return hashlib.sha256(password.encode()).hexdigest()

def create_weighted_reel() -> List[str]:
    """Create a virtual reel strip with weighted symbols"""
    reel = []
    for symbol_key, symbol_data in SYMBOLS.items():
        count = int((symbol_data["weight"] / 100) * GAME_CONFIG["virtual_stops"])
        reel.extend([symbol_key] * count)
    
    # Fill remaining spots with common symbol
    while len(reel) < GAME_CONFIG["virtual_stops"]:
        reel.append("coin")
    
    random.shuffle(reel)
    return reel

def spin_reels() -> List[List[str]]:
    """Spin all 5 reels and return 3 visible symbols per reel"""
    result = []
    for _ in range(GAME_CONFIG["reel_count"]):
        reel = create_weighted_reel()
        start_pos = random.randint(0, len(reel) - GAME_CONFIG["row_count"])
        visible_symbols = reel[start_pos:start_pos + GAME_CONFIG["row_count"]]
        result.append(visible_symbols)
    return result

def flatten_reels(reels: List[List[str]]) -> List[str]:
    """Convert 5x3 reels to flat 15-position array for payline checking"""
    # reels[reel_index][row_index]
    # We want: [top_row, middle_row, bottom_row]
    flat = []
    for row in range(GAME_CONFIG["row_count"]):
        for reel in range(GAME_CONFIG["reel_count"]):
            flat.append(reels[reel][row])
    return flat

def check_payline(flat_symbols: List[str], payline: Dict) -> Optional[Dict]:
    """Check if a payline has winning combination"""
    positions = payline["positions"]
    symbols_on_line = [flat_symbols[pos] for pos in positions]
    
    # Count consecutive matching symbols from left
    first_symbol = symbols_on_line[0]
    match_count = 1
    
    for i in range(1, len(symbols_on_line)):
        if symbols_on_line[i] == first_symbol:
            match_count += 1
        else:
            break
    
    # Need at least 3 matching symbols for a win
    if match_count >= 3:
        symbol_data = SYMBOLS[first_symbol]
        base_payout = symbol_data["payout"]
        
        # Payout increases with more matches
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
    """Calculate total winnings from a spin"""
    flat_symbols = flatten_reels(reels)
    paylines_hit = []
    total_multiplier = 0
    jackpot_hit = False
    
    for payline in PAYLINES:
        result = check_payline(flat_symbols, payline)
        if result:
            paylines_hit.append(result)
            total_multiplier += result["payout_multiplier"]
            
            # Check for jackpot (5 chakras)
            if result["symbol"] == "chakra" and result["match_count"] == 5:
                jackpot_hit = True
    
    total_win = int(bet_amount * total_multiplier)
    
    return {
        "paylines_hit": paylines_hit,
        "total_win": total_win,
        "jackpot_hit": jackpot_hit,
    }

def calculate_xp(bet_amount: int, win_amount: int) -> int:
    """Calculate XP earned from spin"""
    base_xp = bet_amount // 10
    win_bonus = win_amount // 50
    return base_xp + win_bonus

def calculate_level(xp: int) -> int:
    """Calculate level from XP"""
    # Each level requires progressively more XP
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
    return {"message": "Welcome to Lucky Chakra - Royal Spin of India!"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "game": "Lucky Chakra"}

@api_router.get("/config")
async def get_game_config():
    """Get game configuration"""
    return {
        "symbols": SYMBOLS,
        "paylines": len(PAYLINES),
        "min_bet": GAME_CONFIG["min_bet"],
        "max_bet": GAME_CONFIG["max_bet"],
        "reel_count": GAME_CONFIG["reel_count"],
        "row_count": GAME_CONFIG["row_count"],
    }

# ============================================================================
# AUTH ROUTES
# ============================================================================

@api_router.post("/auth/register", response_model=UserResponse)
async def register_user(user_data: UserCreate):
    """Register a new user"""
    # Check if username exists
    existing = await db.users.find_one({"username": user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user = {
        "id": str(uuid.uuid4()),
        "username": user_data.username,
        "password_hash": hash_password(user_data.password),
        "coins": GAME_CONFIG["starting_coins"],
        "gems": 0,
        "level": 1,
        "xp": 0,
        "total_spins": 0,
        "total_wins": 0,
        "biggest_win": 0,
        "daily_streak": 0,
        "created_at": datetime.utcnow(),
        "last_daily_claim": None,
    }
    
    await db.users.insert_one(user)
    
    # Create welcome transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "type": "welcome_bonus",
        "amount": GAME_CONFIG["starting_coins"],
        "balance_after": user["coins"],
        "description": "Welcome bonus for new player!",
        "timestamp": datetime.utcnow(),
    }
    await db.transactions.insert_one(transaction)
    
    return UserResponse(**user)

@api_router.post("/auth/login", response_model=UserResponse)
async def login_user(user_data: UserLogin):
    """Login user"""
    user = await db.users.find_one({"username": user_data.username})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user["password_hash"] != hash_password(user_data.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update last login
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )
    
    return UserResponse(**user)

@api_router.get("/user/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    """Get user profile"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)

# ============================================================================
# SPIN ROUTES
# ============================================================================

@api_router.post("/spin", response_model=SpinResult)
async def execute_spin(spin_request: SpinRequest):
    """Execute a spin"""
    user = await db.users.find_one({"id": spin_request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    bet_amount = spin_request.bet_amount
    
    # Validate bet
    if bet_amount < GAME_CONFIG["min_bet"]:
        raise HTTPException(status_code=400, detail=f"Minimum bet is {GAME_CONFIG['min_bet']} coins")
    if bet_amount > GAME_CONFIG["max_bet"]:
        raise HTTPException(status_code=400, detail=f"Maximum bet is {GAME_CONFIG['max_bet']} coins")
    if user["coins"] < bet_amount:
        raise HTTPException(status_code=400, detail="Insufficient coins")
    
    # Spin the reels
    reels = spin_reels()
    result = calculate_spin_result(reels, bet_amount)
    
    # Calculate new balance
    new_balance = user["coins"] - bet_amount + result["total_win"]
    
    # Calculate XP
    xp_earned = calculate_xp(bet_amount, result["total_win"])
    new_xp = user["xp"] + xp_earned
    old_level = user["level"]
    new_level = calculate_level(new_xp)
    level_up = new_level > old_level
    
    # Update user stats
    update_data = {
        "coins": new_balance,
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
        "reels": reels,
        "paylines_hit": result["paylines_hit"],
        "total_win": result["total_win"],
        "new_balance": new_balance,
        "xp_earned": xp_earned,
        "level_up": level_up,
        "jackpot_hit": result["jackpot_hit"],
        "timestamp": datetime.utcnow(),
    }
    await db.spins.insert_one(spin_record)
    
    # Record transaction
    if result["total_win"] > 0:
        transaction = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "spin_win",
            "amount": result["total_win"] - bet_amount,
            "balance_after": new_balance,
            "description": f"Won {result['total_win']} coins on spin!",
            "timestamp": datetime.utcnow(),
        }
        await db.transactions.insert_one(transaction)
    else:
        transaction = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "spin_loss",
            "amount": -bet_amount,
            "balance_after": new_balance,
            "description": f"Spin bet of {bet_amount} coins",
            "timestamp": datetime.utcnow(),
        }
        await db.transactions.insert_one(transaction)
    
    return SpinResult(**spin_record)

# ============================================================================
# DAILY REWARD ROUTES
# ============================================================================

@api_router.post("/daily-reward/{user_id}", response_model=DailyRewardResponse)
async def claim_daily_reward(user_id: str):
    """Claim daily reward"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    now = datetime.utcnow()
    last_claim = user.get("last_daily_claim")
    
    if last_claim:
        # Check if 24 hours have passed
        time_diff = now - last_claim
        if time_diff < timedelta(hours=24):
            next_claim = last_claim + timedelta(hours=24)
            return DailyRewardResponse(
                success=False,
                reward_amount=0,
                streak_day=user["daily_streak"],
                new_balance=user["coins"],
                next_claim_time=next_claim,
                message=f"Daily reward already claimed. Come back in {int((next_claim - now).total_seconds() // 3600)} hours!"
            )
        
        # Check if streak continues (within 48 hours)
        if time_diff < timedelta(hours=48):
            new_streak = user["daily_streak"] + 1
        else:
            new_streak = 1  # Reset streak
    else:
        new_streak = 1
    
    # Calculate reward with streak bonus
    base_reward = GAME_CONFIG["daily_reward_base"]
    streak_bonus = GAME_CONFIG["daily_reward_streak_bonus"] * (new_streak - 1)
    total_reward = base_reward + streak_bonus
    
    # Cap streak bonus at day 7
    if new_streak > 7:
        total_reward = base_reward + (GAME_CONFIG["daily_reward_streak_bonus"] * 6)
    
    new_balance = user["coins"] + total_reward
    
    # Update user
    await db.users.update_one(
        {"id": user_id},
        {"$set": {
            "coins": new_balance,
            "daily_streak": min(new_streak, 7),
            "last_daily_claim": now,
        }}
    )
    
    # Record transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "type": "daily_reward",
        "amount": total_reward,
        "balance_after": new_balance,
        "description": f"Day {new_streak} daily reward!",
        "timestamp": now,
    }
    await db.transactions.insert_one(transaction)
    
    return DailyRewardResponse(
        success=True,
        reward_amount=total_reward,
        streak_day=new_streak,
        new_balance=new_balance,
        next_claim_time=now + timedelta(hours=24),
        message=f"Congratulations! Day {new_streak} reward claimed!"
    )

@api_router.get("/daily-reward-status/{user_id}")
async def get_daily_reward_status(user_id: str):
    """Check daily reward status"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    now = datetime.utcnow()
    last_claim = user.get("last_daily_claim")
    
    if not last_claim:
        return {
            "can_claim": True,
            "streak_day": 1,
            "next_reward": GAME_CONFIG["daily_reward_base"],
            "time_until_next": 0,
        }
    
    time_diff = now - last_claim
    can_claim = time_diff >= timedelta(hours=24)
    
    if can_claim:
        # Check if streak continues
        if time_diff < timedelta(hours=48):
            next_streak = user["daily_streak"] + 1
        else:
            next_streak = 1
    else:
        next_streak = user["daily_streak"] + 1
    
    next_reward = GAME_CONFIG["daily_reward_base"] + (GAME_CONFIG["daily_reward_streak_bonus"] * min(next_streak - 1, 6))
    
    time_until_next = 0 if can_claim else int((last_claim + timedelta(hours=24) - now).total_seconds())
    
    return {
        "can_claim": can_claim,
        "streak_day": next_streak,
        "current_streak": user["daily_streak"],
        "next_reward": next_reward,
        "time_until_next": max(0, time_until_next),
    }

# ============================================================================
# LEADERBOARD ROUTES
# ============================================================================

@api_router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(limit: int = 10):
    """Get top players leaderboard"""
    users = await db.users.find().sort("total_wins", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        leaderboard.append(LeaderboardEntry(
            rank=rank,
            username=user["username"],
            total_wins=user["total_wins"],
            biggest_win=user["biggest_win"],
            level=user["level"],
        ))
    
    return leaderboard

@api_router.get("/leaderboard/biggest-wins", response_model=List[LeaderboardEntry])
async def get_biggest_wins_leaderboard(limit: int = 10):
    """Get biggest single wins leaderboard"""
    users = await db.users.find().sort("biggest_win", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        leaderboard.append(LeaderboardEntry(
            rank=rank,
            username=user["username"],
            total_wins=user["total_wins"],
            biggest_win=user["biggest_win"],
            level=user["level"],
        ))
    
    return leaderboard

# ============================================================================
# TRANSACTION HISTORY
# ============================================================================

@api_router.get("/transactions/{user_id}", response_model=List[TransactionResponse])
async def get_transactions(user_id: str, limit: int = 20):
    """Get user transaction history"""
    transactions = await db.transactions.find({"user_id": user_id}).sort("timestamp", -1).limit(limit).to_list(limit)
    return [TransactionResponse(**t) for t in transactions]

# ============================================================================
# SPIN HISTORY
# ============================================================================

@api_router.get("/spin-history/{user_id}")
async def get_spin_history(user_id: str, limit: int = 10):
    """Get user spin history"""
    spins = await db.spins.find({"user_id": user_id}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    return spins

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
