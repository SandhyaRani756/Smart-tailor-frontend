import sqlite3

DB_FILE = "smart_tailor_v2.db"

def get_connection():
    return sqlite3.connect(DB_FILE, check_same_thread=False)

def create_tables():
    conn = get_connection()
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS Tailors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shop_name TEXT NOT NULL,
            phone TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            city TEXT,
            services TEXT,
            price_range TEXT
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS Customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL UNIQUE,
            password TEXT,
            address TEXT
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS Orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tailor_id INTEGER,
            customer_id INTEGER,
            dress_type TEXT,
            measurement TEXT,
            delivery_date TEXT,
            status TEXT,
            FOREIGN KEY (tailor_id) REFERENCES Tailors(id),
            FOREIGN KEY (customer_id) REFERENCES Customers(id)
        )
    ''')
    conn.commit()
    conn.close()

def register_tailor(shop_name, phone, password, city, services, price_range):
    conn = get_connection()
    c = conn.cursor()
    try:
        c.execute('''INSERT INTO Tailors (shop_name, phone, password, city, services, price_range) 
                     VALUES (?, ?, ?, ?, ?, ?)''', (shop_name, phone, password, city, services, price_range))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def login_tailor(phone, password):
    conn = get_connection()
    c = conn.cursor()
    c.execute('SELECT * FROM Tailors WHERE phone = ? AND password = ?', (phone, password))
    tailor = c.fetchone()
    conn.close()
    return tailor

def get_all_tailors():
    conn = get_connection()
    c = conn.cursor()
    c.execute('SELECT id, shop_name, phone, city, services, price_range FROM Tailors')
    tailors = c.fetchall()
    conn.close()
    return tailors

def register_customer(name, phone, password, address):
    conn = get_connection()
    c = conn.cursor()
    try:
        c.execute('INSERT INTO Customers (name, phone, password, address) VALUES (?, ?, ?, ?)', (name, phone, password, address))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def login_customer(phone, password):
    conn = get_connection()
    c = conn.cursor()
    c.execute('SELECT * FROM Customers WHERE phone = ? AND password = ?', (phone, password))
    customer = c.fetchone()
    conn.close()
    return customer

def get_customers():
    # Return all customers for tailor dropdown
    conn = get_connection()
    c = conn.cursor()
    c.execute('SELECT id, name, phone, address FROM Customers')
    data = c.fetchall()
    conn.close()
    return data

def add_order(tailor_id, customer_id, dress_type, measurement, delivery_date, status):
    conn = get_connection()
    c = conn.cursor()
    c.execute('''
        INSERT INTO Orders (tailor_id, customer_id, dress_type, measurement, delivery_date, status)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (tailor_id, customer_id, dress_type, measurement, delivery_date, status))
    conn.commit()
    conn.close()

def get_tailor_orders(tailor_id):
    conn = get_connection()
    c = conn.cursor()
    c.execute('''
        SELECT o.id, c.name, o.dress_type, o.measurement, o.delivery_date, o.status, c.id
        FROM Orders o JOIN Customers c ON o.customer_id = c.id
        WHERE o.tailor_id = ?
    ''', (tailor_id,))
    data = c.fetchall()
    conn.close()
    return data

def get_customer_orders(customer_id):
    conn = get_connection()
    c = conn.cursor()
    c.execute('''
        SELECT o.id, t.shop_name, o.dress_type, o.measurement, o.delivery_date, o.status
        FROM Orders o JOIN Tailors t ON o.tailor_id = t.id
        WHERE o.customer_id = ?
    ''', (customer_id,))
    data = c.fetchall()
    conn.close()
    return data
