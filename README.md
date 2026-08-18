# Inventory Order Management System

A full-stack Inventory and Order Management System built with **FastAPI**, **React.js**, **SQLAlchemy**, and **PostgreSQL/MySQL**.

The system provides separate functionality for customers, staff, and administrators, including product management, inventory management, orders, payments, notifications, and user management.

---

## Features

### Authentication
- User registration
- User login
- JWT-based authentication
- User profile
- Change password
- Role-based access control
- Customer, staff, and admin roles

### Customer Features
- Customer dashboard
- View available products
- View product details
- Create orders
- View orders and order status
- View payments
- View notifications
- Mark notifications as read
- Logout

### Admin Features
- Admin dashboard
- View total users
- View total products
- View categories
- View orders
- View revenue
- View payment statistics
- View pending and delivered orders
- View low-stock products
- Manage users
- Create users with different roles
- Update user roles
- Activate/deactivate users
- Manage products
- Manage categories
- Manage inventory
- Manage orders
- Manage payments and refunds

### Inventory Management
- Create inventory records
- View inventory
- View low-stock products
- Add stock
- Remove stock
- Configure minimum and maximum stock levels
- Automatic low-stock notifications

### Order Management
- Create orders
- Validate product availability
- Validate stock quantity
- Automatic stock deduction
- Order status management
- Order cancellation
- Stock restoration when an order is cancelled

### Payment Management
- Create payments
- View payments
- Payment status tracking
- Refund payments
- Payment completion notifications

### Notifications
- User notifications
- Payment notifications
- Low-stock notifications
- Mark notifications as read

---

## Tech Stack

### Frontend
- React.js
- React Router
- Axios
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication
- Uvicorn

### Database
- Relational database
- SQLAlchemy ORM

### API Testing
- Swagger / OpenAPI
- Postman

### Version Control
- Git
- GitHub

---

## Project Structure

```text
Inventory-System/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── venv/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── ...
│
├── screenshots/
│
├── Inventory-Order-Management.postman_collection.json
├── README.md
└── .gitignore