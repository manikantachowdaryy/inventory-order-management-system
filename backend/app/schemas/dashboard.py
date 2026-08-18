from decimal import Decimal

from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_users: int
    total_products: int
    total_categories: int
    total_orders: int
    total_revenue: Decimal
    pending_orders: int
    delivered_orders: int
    total_payments: int
    low_stock_products: int