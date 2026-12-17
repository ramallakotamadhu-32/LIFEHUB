
import sqlite3
from werkzeug.security import generate_password_hash
from getpass import getpass

DATABASE_PATH = "database/lifehub.db"

print("\n===== LIFEHUB ADMIN REGISTRATION =====")

name = input("Enter admin name: ").strip()
email = input("Enter admin email: ").strip().lower()
password = getpass("Create admin password: ")
confirm_password = getpass("Confirm admin password: ")

if not name or not email or not password:
    print("All fields are required!")

elif len(password) < 8:
    print("Password must contain at least 8 characters!")

elif password != confirm_password:
    print("Passwords do not match!")

else:
    connection = sqlite3.connect(DATABASE_PATH)
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id FROM users WHERE email = ?",
        (email,)
    )

    existing_user = cursor.fetchone()

    if existing_user:
        print("This email is already registered!")
    else:
        password_hash = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO users (name, email, password_hash, role)
            VALUES (?, ?, ?, 'admin')
        """, (name, email, password_hash))

        connection.commit()
        print("\nAdmin account created successfully!")
        print("Name:", name)
        print("Email:", email)
        print("Role: admin")

    connection.close()
