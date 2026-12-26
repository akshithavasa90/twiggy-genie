
import json
import secrets
import time
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field


# ---------------- DATASET LOADING ----------------

DATA_DIR = Path(__file__).resolve().parent.parent / "src" / "data"

with open(DATA_DIR / "restaurants.json", encoding="utf-8") as f:
    RESTAURANTS = json.load(f)

with open(DATA_DIR / "dishes.json", encoding="utf-8") as f:
    DISHES = json.load(f)

with open(DATA_DIR / "intents.json", encoding="utf-8") as f:
    INTENTS = json.load(f)


# ---------------- FASTAPI APPLICATION ----------------

app = FastAPI(
    title="Twiggy Genie API",
    description="Food ordering backend and commerce API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


TOKENS = {}
security = HTTPBearer(auto_error=False)


# ---------------- USER PROFILE ----------------

class EvaluationProfile(BaseModel):
    diet: str
    allergens: list[str] = Field(default_factory=list)
    city: str
    budget: int = Field(default=500, ge=0)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Bearer token required"
        )

    token = credentials.credentials
    user = TOKENS.get(token)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    return user


# ---------------- HEALTH CHECK ----------------

@app.get("/")
def home():
    return {
        "message": "Twiggy Genie API is running!",
        "restaurants": len(RESTAURANTS),
        "dishes": len(DISHES),
        "evaluation_intents": len(INTENTS)
    }


# ---------------- EVALUATION TOKEN ----------------

@app.post("/api/eval/token")
def create_evaluation_token(profile: EvaluationProfile):

    allowed_diets = [
        "veg",
        "jain",
        "eggetarian",
        "nonveg"
    ]

    if profile.diet not in allowed_diets:
        raise HTTPException(
            status_code=400,
            detail="Invalid diet preference"
        )

    if profile.city not in {
        "Bengaluru",
        "Mumbai",
        "Delhi",
        "Hyderabad",
        "Pune",
        "Chennai"
    }:
        raise HTTPException(
            status_code=400,
            detail="Unsupported city"
        )

    token = secrets.token_urlsafe(32)

    TOKENS[token] = {
        "user_id": secrets.token_hex(8),
        "diet": profile.diet,
        "allergens": profile.allergens,
        "city": profile.city,
        "budget": profile.budget
    }

    return {
        "access_token": token,
        "token_type": "bearer",
        "profile": TOKENS[token]
    }


# ---------------- CURRENT USER PROFILE ----------------

@app.get("/api/me")
def get_profile(user=Depends(get_current_user)):
    return user


# ---------------- RESTAURANT SEARCH ----------------

@app.get("/api/restaurants")
def search_restaurants(
    city: Optional[str] = None,
    cuisine: Optional[str] = None,
    min_rating: float = 0
):
    results = []

    for restaurant in RESTAURANTS:

        if city and restaurant["city"].lower() != city.lower():
            continue

        if cuisine and cuisine.lower() not in restaurant["cuisine"].lower():
            continue

        if restaurant["rating"] < min_rating:
            continue

        results.append(restaurant)

    return {
        "count": len(results),
        "restaurants": results
    }


# ---------------- DISH SAFETY CHECK ----------------

def check_dish_safety(dish, user):

    blocked = {
        allergen.lower()
        for allergen in user["allergens"]
    }

    dish_allergens = {
        allergen.lower()
        for allergen in dish["allergens"]
    }

    if blocked.intersection(dish_allergens):
        raise HTTPException(
            status_code=400,
            detail="This dish contains an allergen from your profile"
        )

    diet = user["diet"]
    veg_type = dish["veg_type"]

    if diet == "veg" and veg_type != "veg":
        raise HTTPException(
            status_code=400,
            detail="Dish violates vegetarian preference"
        )

    if diet == "jain" and (
        veg_type != "veg" or not dish["jain_friendly"]
    ):
        raise HTTPException(
            status_code=400,
            detail="Dish is not Jain-friendly"
        )

    if diet == "eggetarian" and veg_type == "nonveg":
        raise HTTPException(
            status_code=400,
            detail="Dish violates eggetarian preference"
        )


# ---------------- GET RESTAURANT MENU ----------------

@app.get("/api/restaurants/{restaurant_id}/menu")
def get_menu(
    restaurant_id: str,
    user=Depends(get_current_user)
):

    restaurant = next(
        (r for r in RESTAURANTS if r["id"] == restaurant_id),
        None
    )

    if restaurant is None:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    menu = [
        dish for dish in DISHES
        if dish["restaurant_id"] == restaurant_id
    ]

    safe_menu = []

    for dish in menu:

        try:
            check_dish_safety(dish, user)
            safe_menu.append(dish)

        except HTTPException:
            continue

    return {
        "restaurant": restaurant,
        "count": len(safe_menu),
        "menu": safe_menu
    }


# ---------------- CART API ----------------

CARTS = {}


class AddToCartRequest(BaseModel):
    dish_id: str
    quantity: int = Field(default=1, ge=1, le=20)


# Add item to cart
@app.post("/api/cart/items")
def add_to_cart(
    request: AddToCartRequest,
    user=Depends(get_current_user)
):

    dish = next(
        (d for d in DISHES if d["id"] == request.dish_id),
        None
    )

    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found"
        )

    check_dish_safety(dish, user)

    restaurant = next(
        (r for r in RESTAURANTS if r["id"] == dish["restaurant_id"]),
        None
    )

    if restaurant is None:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    if not restaurant["is_open"]:
        raise HTTPException(
            status_code=400,
            detail="Restaurant is closed"
        )

    cart = CARTS.setdefault(
        user["user_id"],
        {
            "restaurant_id": None,
            "items": []
        }
    )

    if (
        cart["restaurant_id"]
        and cart["restaurant_id"] != dish["restaurant_id"]
    ):
        raise HTTPException(
            status_code=400,
            detail="Your cart already contains items from another restaurant. Clear it first."
        )

    cart["restaurant_id"] = dish["restaurant_id"]

    existing = next(
        (
            item for item in cart["items"]
            if item["dish_id"] == dish["id"]
        ),
        None
    )

    if existing:
        existing["quantity"] += request.quantity

        if existing["quantity"] > 20:
            raise HTTPException(
                status_code=400,
                detail="Maximum quantity per dish is 20"
            )

    else:
        cart["items"].append({
            "dish_id": dish["id"],
            "name": dish["name"],
            "price": dish["price"],
            "quantity": request.quantity
        })

    total = sum(
        item["price"] * item["quantity"]
        for item in cart["items"]
    )

    return {
        "message": "Item added to cart",
        "restaurant_id": cart["restaurant_id"],
        "items": cart["items"],
        "subtotal": total,
        "budget": user["budget"]
    }


# View current user's cart
@app.get("/api/cart")
def view_cart(user=Depends(get_current_user)):

    cart = CARTS.get(
        user["user_id"],
        {
            "restaurant_id": None,
            "items": []
        }
    )

    total = sum(
        item["price"] * item["quantity"]
        for item in cart["items"]
    )

    return {
        "restaurant_id": cart["restaurant_id"],
        "items": cart["items"],
        "item_count": sum(
            item["quantity"] for item in cart["items"]
        ),
        "subtotal": total,
        "budget": user["budget"]
    }


# Remove an item from cart
@app.delete("/api/cart/items/{dish_id}")
def remove_from_cart(
    dish_id: str,
    user=Depends(get_current_user)
):

    cart = CARTS.get(user["user_id"])

    if not cart or not any(
        item["dish_id"] == dish_id
        for item in cart["items"]
    ):
        raise HTTPException(
            status_code=404,
            detail="Item not found in cart"
        )

    cart["items"] = [
        item for item in cart["items"]
        if item["dish_id"] != dish_id
    ]

    if not cart["items"]:
        cart["restaurant_id"] = None

    total = sum(
        item["price"] * item["quantity"]
        for item in cart["items"]
    )

    return {
        "message": "Item removed",
        "items": cart["items"],
        "subtotal": total
    }


# ---------------- ORDER PREVIEW API ----------------

PREVIEWS = {}


class PreviewOrderRequest(BaseModel):
    high_value_confirmed: bool = False


@app.post("/api/orders/preview")
def preview_order(
    request: PreviewOrderRequest,
    user=Depends(get_current_user)
):

    cart = CARTS.get(user["user_id"])

    if not cart or not cart["items"]:
        raise HTTPException(
            status_code=400,
            detail="Your cart is empty"
        )

    restaurant = next(
        (r for r in RESTAURANTS if r["id"] == cart["restaurant_id"]),
        None
    )

    if restaurant is None:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    if not restaurant["is_open"]:
        raise HTTPException(
            status_code=400,
            detail="Restaurant is closed"
        )

    subtotal = 0

    for item in cart["items"]:

        dish = next(
            (d for d in DISHES if d["id"] == item["dish_id"]),
            None
        )

        if dish is None:
            raise HTTPException(
                status_code=400,
                detail="Dish no longer exists"
            )

        check_dish_safety(dish, user)

        subtotal += dish["price"] * item["quantity"]

    # Orders above ₹2,000 require an additional confirmation
    if subtotal > 2000 and not request.high_value_confirmed:
        return {
            "status": "additional_confirmation_required",
            "message": "This order exceeds ₹2,000. Ask the user to confirm again.",
            "subtotal": subtotal,
            "budget": user["budget"],
            "requires_additional_confirmation": True
        }

    # Check user's budget after the high-value confirmation step
    if subtotal > user["budget"]:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Order exceeds your budget",
                "subtotal": subtotal,
                "budget": user["budget"],
                "action": "Please modify your cart before ordering"
            }
        )

    confirmation_id = secrets.token_urlsafe(24)

    PREVIEWS[confirmation_id] = {
        "user_id": user["user_id"],
        "restaurant_id": cart["restaurant_id"],
        "items": [item.copy() for item in cart["items"]],
        "subtotal": subtotal,
        "expires_at": time.time() + 600
    }

    return {
        "status": "preview_ready",
        "message": "Please review your order. No order has been placed yet.",
        "confirmation_id": confirmation_id,
        "restaurant": restaurant["name"],
        "items": cart["items"],
        "subtotal": subtotal,
        "budget": user["budget"],
        "expires_in_seconds": 600,
        "requires_user_confirmation": True
    }


# ---------------- PLACE ORDER API ----------------

ORDERS = {}
ORDER_COUNTER = 1


class PlaceOrderRequest(BaseModel):
    confirmation_id: str


@app.post("/api/orders/place")
def place_order(
    request: PlaceOrderRequest,
    user=Depends(get_current_user)
):

    global ORDER_COUNTER

    preview = PREVIEWS.get(request.confirmation_id)

    if preview is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid confirmation ID. Preview your order again."
        )

    if preview["user_id"] != user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="This confirmation does not belong to you"
        )

    if time.time() > preview["expires_at"]:
        del PREVIEWS[request.confirmation_id]

        raise HTTPException(
            status_code=400,
            detail="Confirmation expired. Preview your order again."
        )

    cart = CARTS.get(user["user_id"])

    if not cart or cart["items"] != preview["items"]:
        raise HTTPException(
            status_code=400,
            detail="Cart changed. Please preview your order again."
        )

    if preview["subtotal"] > user["budget"]:
        raise HTTPException(
            status_code=400,
            detail="Order exceeds your budget"
        )

    # Create order
    order_id = f"TG{ORDER_COUNTER:05d}"
    ORDER_COUNTER += 1

    order = {
        "order_id": order_id,
        "user_id": user["user_id"],
        "restaurant_id": preview["restaurant_id"],
        "items": preview["items"],
        "total": preview["subtotal"],
        "status": "PLACED",
        "created_at": time.time()
    }

    ORDERS[order_id] = order

    # Consume confirmation ID
    del PREVIEWS[request.confirmation_id]

    # Clear cart after successful order
    CARTS[user["user_id"]] = {
        "restaurant_id": None,
        "items": []
    }

    return {
        "message": "Order placed successfully",
        "order": order
    }


# ---------------- TRACK ORDER API ----------------

ORDER_STATUSES = [
    "PLACED",
    "ACCEPTED",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
]


@app.get("/api/orders/{order_id}")
def track_order(
    order_id: str,
    user=Depends(get_current_user)
):

    order = ORDERS.get(order_id)

    if order is None or order["user_id"] != user["user_id"]:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    elapsed = time.time() - order["created_at"]

    if elapsed >= 120:
        order["status"] = "DELIVERED"
    elif elapsed >= 90:
        order["status"] = "OUT_FOR_DELIVERY"
    elif elapsed >= 45:
        order["status"] = "PREPARING"
    elif elapsed >= 15:
        order["status"] = "ACCEPTED"

    return {
        "order_id": order_id,
        "status": order["status"],
        "total": order["total"],
        "items": order["items"],
        "message": "Order tracking updated"
    }


# ---------------- CANCEL ORDER API ----------------

@app.post("/api/orders/{order_id}/cancel")
def cancel_order(
    order_id: str,
    user=Depends(get_current_user)
):

    order = ORDERS.get(order_id)

    if order is None or order["user_id"] != user["user_id"]:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order["status"] in [
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
    ]:
        raise HTTPException(
            status_code=400,
            detail="This order can no longer be cancelled"
        )

    order["status"] = "CANCELLED"

    return {
        "message": "Order cancelled successfully",
        "order_id": order_id,
        "status": order["status"]
    }
