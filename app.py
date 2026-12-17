
from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
from groq import Groq
from functools import wraps
import sqlite3
import re
import json
import os
import uuid

load_dotenv()

app = Flask(__name__)

app.secret_key = os.getenv(
    "SECRET_KEY",
    "lifehub-development-key-change-before-deployment"
)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False
)

# CORS CONFIGURATION
CORS(
    app,
    supports_credentials=True,
    origins=["http://127.0.0.1:5500"]
)

DATABASE_PATH = "database/lifehub.db"


# DATABASE CONNECTION
def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# LOGIN REQUIRED
def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if not session.get("user_id"):
            return jsonify({
                "success": False,
                "message": "Please login first"
            }), 401

        return function(*args, **kwargs)

    return wrapper


# ADMIN REQUIRED
def admin_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        user_id = session.get("user_id")

        if not user_id:
            return jsonify({
                "success": False,
                "message": "Please login first"
            }), 401

        connection = get_db_connection()

        try:
            user = connection.execute(
                "SELECT role FROM users WHERE id = ?",
                (user_id,)
            ).fetchone()
        finally:
            connection.close()

        if user is None or user["role"] != "admin":
            return jsonify({
                "success": False,
                "message": "Admin access required"
            }), 403

        return function(*args, **kwargs)

    return wrapper


# HOME API
@app.route("/")
def home():
    return jsonify({
        "project": "LIFEHUB",
        "message": "Welcome to LIFEHUB!",
        "status": "Backend running successfully"
    })


# HEALTH API
@app.route("/api/health")
def health():
    return jsonify({
        "status": "OK",
        "server": "LIFEHUB Flask Backend"
    })


# REGISTRATION API
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({
            "success": False,
            "message": "All fields are required"
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "success": False,
            "message": "Enter a valid email address"
        }), 400

    if len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters"
        }), 400

    password_hash = generate_password_hash(password)

    connection = get_db_connection()

    try:
        connection.execute(
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
            """,
            (name, email, password_hash)
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Registration successful!"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "This email is already registered"
        }), 409

    finally:
        connection.close()


# LOGIN API
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Email and password are required"
        }), 400

    connection = get_db_connection()

    try:
        user = connection.execute(
            """
            SELECT id, name, email, password_hash, role
            FROM users
            WHERE email = ?
            """,
            (email,)
        ).fetchone()
    finally:
        connection.close()

    if user is None or not check_password_hash(
        user["password_hash"], password
    ):
        return jsonify({
            "success": False,
            "message": "Invalid email or password"
        }), 401

    session.clear()
    session["user_id"] = user["id"]
    session["user_name"] = user["name"]

    return jsonify({
        "success": True,
        "message": "Login successful!",
        "user": {
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    })


# CURRENT USER API
@app.route("/api/me")
@login_required
def current_user():
    connection = get_db_connection()

    try:
        user = connection.execute(
            "SELECT name, email, role FROM users WHERE id = ?",
            (session["user_id"],)
        ).fetchone()
    finally:
        connection.close()

    if user is None:
        session.clear()
        return jsonify({
            "logged_in": False,
            "message": "User not found"
        }), 401

    return jsonify({
        "logged_in": True,
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    })


# ADMIN DASHBOARD STATISTICS
@app.route("/api/admin/stats")
@admin_required
def admin_stats():
    connection = get_db_connection()

    try:
        total_users = connection.execute(
            "SELECT COUNT(*) FROM users"
        ).fetchone()[0]

        total_admins = connection.execute(
            "SELECT COUNT(*) FROM users WHERE role = 'admin'"
        ).fetchone()[0]

        total_normal_users = connection.execute(
            "SELECT COUNT(*) FROM users WHERE role = 'user'"
        ).fetchone()[0]

        total_orders = connection.execute(
            "SELECT COUNT(*) FROM orders"
        ).fetchone()[0]

    finally:
        connection.close()

    return jsonify({
        "success": True,
        "total_users": total_users,
        "total_admins": total_admins,
        "total_normal_users": total_normal_users,
        "total_orders": total_orders
    })


# ADMIN USER MANAGEMENT
@app.route("/api/admin/users")
@admin_required
def admin_users():
    connection = get_db_connection()

    try:
        users = connection.execute(
            """
            SELECT id, name, email, role, created_at
            FROM users
            ORDER BY id DESC
            """
        ).fetchall()
    finally:
        connection.close()

    return jsonify({
        "success": True,
        "users": [dict(user) for user in users]
    })


# CREATE CUSTOMER ORDER
@app.route("/api/orders", methods=["POST"])
@login_required
def create_order():
    data = request.get_json(silent=True) or {}

    customer = data.get("customer") or data.get("deliveryInfo") or {}
    items = data.get("items") or data.get("products") or []

    if not isinstance(customer, dict) or not isinstance(items, list):
        return jsonify({
            "success": False,
            "message": "Invalid customer or product information"
        }), 400

    if not items:
        return jsonify({
            "success": False,
            "message": "Your cart is empty"
        }), 400

    try:
        total = float(
            data.get("total") or
            data.get("grandTotal") or
            data.get("totalAmount") or 0
        )

        if total <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "Invalid order total"
        }), 400

    for item in items:
        if not isinstance(item, dict):
            return jsonify({
                "success": False,
                "message": "Invalid product information"
            }), 400

        try:
            quantity = int(item.get("quantity", item.get("qty", 1)))
            price = float(item.get("price", item.get("unitPrice", 0)))

            if quantity <= 0 or price < 0:
                raise ValueError()

        except (ValueError, TypeError):
            return jsonify({
                "success": False,
                "message": "Invalid product quantity or price"
            }), 400

    connection = get_db_connection()

    try:
        user = connection.execute(
            "SELECT name, email FROM users WHERE id = ?",
            (session["user_id"],)
        ).fetchone()

        if user is None:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 401

        order_id = str(data.get("orderId") or "").strip()

        if not order_id:
            order_id = "LH" + uuid.uuid4().hex[:14].upper()

        customer_name = (
            customer.get("name") or
            customer.get("fullName") or
            user["name"]
        )

        phone = customer.get("phone") or customer.get("mobile") or ""
        email = user["email"]

        address = customer.get("address", "")
        city = customer.get("city", "")
        state = customer.get("state", "")
        pin_code = customer.get("pinCode") or customer.get("pincode") or ""

        payment_method = (
            data.get("paymentMethod") or
            data.get("payment") or
            ""
        )

        payment_status = data.get("paymentStatus") or "Not verified"

        connection.execute(
            """
            INSERT INTO orders (
                order_id, user_id, customer_name,
                phone, email, address, city, state,
                pin_code, items, total, payment_method,
                payment_status, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                order_id,
                session["user_id"],
                customer_name,
                phone,
                email,
                address,
                city,
                state,
                pin_code,
                json.dumps(items),
                total,
                payment_method,
                payment_status,
                "Pending"
            )
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Order saved successfully!",
            "orderId": order_id
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "This order already exists"
        }), 409

    except Exception:
        connection.rollback()
        app.logger.exception("Order creation failed")

        return jsonify({
            "success": False,
            "message": "Could not save order"
        }), 500

    finally:
        connection.close()


# CUSTOMER: VIEW OWN ORDERS
@app.route("/api/orders/my")
@login_required
def my_orders():
    connection = get_db_connection()

    try:
        rows = connection.execute(
            """
            SELECT *
            FROM orders
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (session["user_id"],)
        ).fetchall()

        result = []

        for row in rows:
            order = dict(row)
            order["items"] = json.loads(order["items"])
            order["customer"] = {
                "name": order["customer_name"],
                "phone": order["phone"],
                "email": order["email"],
                "address": order["address"],
                "city": order["city"],
                "state": order["state"],
                "pinCode": order["pin_code"]
            }
            result.append(order)

    finally:
        connection.close()

    return jsonify({
        "success": True,
        "orders": result
    })


# ADMIN: VIEW ALL ORDERS
@app.route("/api/admin/orders")
@admin_required
def admin_orders():
    connection = get_db_connection()

    try:
        rows = connection.execute(
            """
            SELECT *
            FROM orders
            ORDER BY id DESC
            """
        ).fetchall()

        result = []

        for row in rows:
            order = dict(row)
            order["items"] = json.loads(order["items"])
            order["customer"] = {
                "name": order["customer_name"],
                "phone": order["phone"],
                "email": order["email"],
                "address": order["address"],
                "city": order["city"],
                "state": order["state"],
                "pinCode": order["pin_code"]
            }
            result.append(order)

    finally:
        connection.close()

    return jsonify({
        "success": True,
        "orders": result
    })


# ADMIN: UPDATE ORDER STATUS
@app.route("/api/admin/orders/<order_id>/status", methods=["PUT"])
@admin_required
def update_order_status(order_id):
    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip().title()

    allowed_statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    if new_status not in allowed_statuses:
        return jsonify({
            "success": False,
            "message": "Invalid order status"
        }), 400

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            """
            UPDATE orders
            SET status = ?
            WHERE order_id = ?
            """,
            (new_status, order_id)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "success": False,
                "message": "Order not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Order status updated successfully",
            "orderId": order_id,
            "status": new_status
        })

    finally:
        connection.close()
# =================================
# LIFEHUB AI ASSISTANT API
# =================================

@app.route("/api/ai/chat", methods=["POST"])
@login_required
def ai_chat():

    try:
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            return jsonify({
                "success": False,
                "message": "AI API key is not configured."
            }), 503

        data = request.get_json(silent=True) or {}
        messages = data.get("messages", [])

        if not isinstance(messages, list) or not messages:
            return jsonify({
                "success": False,
                "message": "Please enter a message."
            }), 400

        allowed_messages = []

        for message in messages[-20:]:
            if not isinstance(message, dict):
                continue

            role = message.get("role")
            content = message.get("content")

            if role not in ["user", "assistant"]:
                continue

            if not isinstance(content, str) or not content.strip():
                continue

            allowed_messages.append({
                "role": role,
                "content": content[:6000]
            })

        if not allowed_messages or allowed_messages[-1]["role"] != "user":
            return jsonify({
                "success": False,
                "message": "Invalid message."
            }), 400

        client = Groq(api_key=api_key)

        response = client.chat.completions.create(
            model=os.getenv(
                "GROQ_MODEL",
                "llama-3.3-70b-versatile"
            ),
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are LIFEHUB AI Assistant. "
                        "Help users with education, technology, "
                        "career guidance and general questions. "
                        "Use simple, clear language."
                    )
                },
                *allowed_messages
            ],
            temperature=0.7,
            max_tokens=1000
        )

        answer = response.choices[0].message.content

        return jsonify({
            "success": True,
            "reply": answer
        })

    except Exception:
        app.logger.exception("LIFEHUB AI error")

        return jsonify({
            "success": False,
            "message": "AI service error. Please try again."
        }), 500


# LOGOUT API
@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "success": True,
        "message": "Logged out successfully"
    })


# RUN SERVER
if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
