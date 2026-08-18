from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    description: str | None = None
    category_id: int = Field(..., gt=0)
    price: Decimal = Field(..., gt=0)
    sku: str = Field(..., min_length=2, max_length=100)
    stock_quantity: int = Field(default=0, ge=0)
    status: bool = True


class ProductUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    description: str | None = None
    category_id: int | None = Field(default=None, gt=0)
    price: Decimal | None = Field(default=None, gt=0)
    sku: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )
    stock_quantity: int | None = Field(default=None, ge=0)
    status: bool | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    description: str | None
    category_id: int
    price: Decimal
    sku: str
    stock_quantity: int
    status: bool
    image_url: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True