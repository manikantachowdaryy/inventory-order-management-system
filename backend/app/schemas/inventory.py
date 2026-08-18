from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class InventoryBase(BaseModel):
    minimum_stock_level: int = Field(
        default=0,
        ge=0,
    )
    maximum_stock_level: int = Field(
        ...,
        gt=0,
    )


class InventoryCreate(InventoryBase):
    product_id: int
    current_stock: int = Field(
        default=0,
        ge=0,
    )


class InventoryUpdate(BaseModel):
    minimum_stock_level: int | None = Field(
        default=None,
        ge=0,
    )
    maximum_stock_level: int | None = Field(
        default=None,
        gt=0,
    )


class StockUpdate(BaseModel):
    quantity: int = Field(
        ...,
        gt=0,
    )


class InventoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    current_stock: int
    minimum_stock_level: int
    maximum_stock_level: int
    last_updated: datetime