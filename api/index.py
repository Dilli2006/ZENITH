import os
import sys

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import uuid

app = FastAPI(
    title="Zenith Procurement ERP API",
    description="FastAPI Backend for Zenith ERP",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for demo
users = {}
vendors = {}
rfqs = {}
quotes = {}
orders = {}
inventory = {}

class User(BaseModel):
    id: str
    email: str
    password: str
    role: str
    companyName: Optional[str] = None
    verificationStatus: str = "pending"

class Vendor(BaseModel):
    id: str
    companyName: str
    gstNumber: str
    contactPerson: str
    phone: str
    email: str
    category: str
    address: str
    isBankVerified: bool = False
    verificationStatus: str = "pending"

class RFQ(BaseModel):
    id: str
    companyId: str
    title: str
    description: Optional[str] = None
    deadline: str
    status: str = "open"
    items: List[dict] = []

class Quote(BaseModel):
    id: str
    rfqId: str
    vendorId: str
    amount: float
    deliveryDays: int
    status: str = "pending"

class InventoryItem(BaseModel):
    id: str
    itemName: str
    quantity: float
    unit: str
    category: str = "General"
    minQuantity: float = 50.0
    unitPrice: float = 0.0

@app.get("/")
def root():
    return {"message": "Welcome to Zenith API"}

@app.get("/health")
def health():
    return {"status": "ok"}

# Auth endpoints
@app.post("/api/v1/auth/register")
def register(data: dict):
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": data.get("email"),
        "password": data.get("password"),
        "role": data.get("role", "vendor"),
        "companyName": data.get("companyName"),
        "verificationStatus": "pending"
    }
    users[user_id] = user
    return {"token": user_id, "user": user}

@app.post("/api/v1/auth/login")
def login(data: dict):
    for user in users.values():
        if user["email"] == data.get("email") and user["password"] == data.get("password"):
            return {"token": user["id"], "user": user}
    raise HTTPException(status_code=401, detail="Invalid credentials")

# Vendor endpoints
@app.get("/api/v1/procurement/vendors")
def get_vendors():
    return list(vendors.values())

@app.post("/api/v1/procurement/vendors")
def create_vendor(data: dict):
    vendor_id = str(uuid.uuid4())
    vendor = Vendor(id=vendor_id, **data)
    vendors[vendor_id] = vendor
    return vendor

# RFQ endpoints
@app.get("/api/v1/procurement/rfqs")
def get_rfqs():
    return list(rfqs.values())

@app.post("/api/v1/procurement/rfqs")
def create_rfq(data: dict):
    rfq_id = str(uuid.uuid4())
    rfq = RFQ(id=rfq_id, **data)
    rfqs[rfq_id] = rfq
    return rfq

# Quote endpoints
@app.post("/api/v1/procurement/quotes")
def create_quote(data: dict):
    quote_id = str(uuid.uuid4())
    quote = Quote(id=quote_id, **data)
    quotes[quote_id] = quote
    return quote

# Inventory endpoints
@app.get("/api/v1/procurement/inventory")
def get_inventory():
    return list(inventory.values())

@app.post("/api/v1/procurement/inventory")
def create_inventory(data: dict):
    item_id = str(uuid.uuid4())
    item = InventoryItem(id=item_id, **data)
    inventory[item_id] = item
    return item

@app.put("/api/v1/procurement/inventory/{item_id}")
def update_inventory(item_id: str, data: dict):
    if item_id in inventory:
        inventory[item_id] = {**inventory[item_id], **data}
        return inventory[item_id]
    raise HTTPException(status_code=404, detail="Item not found")

# Dashboard
@app.get("/api/v1/procurement/dashboard/company")
def company_dashboard():
    return {
        "totalVendors": len(vendors),
        "activeRFQs": len([r for r in rfqs.values() if r.status == "open"]),
        "pendingOrders": len([o for o in orders.values()]),
        "totalSpent": 0
    }

@app.get("/api/v1/procurement/dashboard/vendor")
def vendor_dashboard():
    return {
        "availableRFQs": len([r for r in rfqs.values() if r.status == "open"]),
        "submittedQuotes": len(quotes),
        "activeOrders": len([o for o in orders.values()])
    }

# AI endpoints (mock)
@app.post("/api/v1/ai/43bh")
def analyze_43bh(data: dict):
    return {
        "compliant": True,
        "analysis": "Invoice matches 43B compliance requirements",
        "confidence": 0.95
    }

@app.post("/api/v1/ai/supply-chain")
def analyze_supply_chain(data: dict):
    return {
        "riskLevel": "low",
        "factors": ["Stable supplier", "Multiple sources available"],
        "recommendation": "Continue current procurement strategy"
    }