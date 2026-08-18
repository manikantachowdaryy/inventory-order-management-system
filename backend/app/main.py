from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.category import router as category_router
from app.routers.product import router as product_router
from app.routers.inventory import router as inventory_router
from app.routers.order import router as order_router
from app.routers.payment import router as payment_router
from app.routers.review import router as review_router
from app.routers.notification import router as notification_router
from app.routers.dashboard import router as dashboard_router


app = FastAPI(
    title="Inventory & Order Management System",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(category_router)
app.include_router(product_router)
app.include_router(inventory_router)
app.include_router(order_router)
app.include_router(payment_router)
app.include_router(review_router)
app.include_router(notification_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {
        "message": "Inventory & Order Management System API is running"
    }