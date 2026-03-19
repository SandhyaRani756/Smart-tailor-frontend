import sqlite3
from flask import Flask, render_template, request, jsonify
from database.db import (
    create_tables, register_tailor, login_tailor, get_all_tailors,
    register_customer, login_customer, get_customers, register_customer,
    add_order, get_tailor_orders, get_customer_orders
)

app = Flask(__name__)

# Ensure tables exist for v2 database
create_tables()

@app.route('/')
def index():
    return render_template('index.html')

# --- AUTH ROUTES ---
@app.route('/api/auth/register-tailor', methods=['POST'])
def handle_register_tailor():
    data = request.json
    success = register_tailor(data['shop_name'], data['phone'], data['password'], data.get('city', ''), data.get('services', ''), data.get('price_range', ''))
    if success:
        return jsonify({"success": True, "message": "Tailor registered successfully"}), 201
    return jsonify({"success": False, "message": "Phone number already exists"}), 400

@app.route('/api/auth/login-tailor', methods=['POST'])
def handle_login_tailor():
    data = request.json
    tailor = login_tailor(data['phone'], data['password'])
    if tailor:
        return jsonify({"success": True, "user": {"id": tailor[0], "shop_name": tailor[1], "phone": tailor[2], "role": "tailor"}})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

@app.route('/api/auth/register-customer', methods=['POST'])
def handle_register_customer():
    data = request.json
    success = register_customer(data['name'], data['phone'], data['password'], data.get('address', ''))
    if success:
        return jsonify({"success": True, "message": "Customer registered successfully"}), 201
    return jsonify({"success": False, "message": "Phone number already exists"}), 400

@app.route('/api/auth/login-customer', methods=['POST'])
def handle_login_customer():
    data = request.json
    customer = login_customer(data['phone'], data['password'])
    if customer:
        return jsonify({"success": True, "user": {"id": customer[0], "name": customer[1], "phone": customer[2], "role": "customer"}})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

# --- DATA ROUTES ---
@app.route('/api/tailors', methods=['GET'])
def handle_tailors():
    tailors = get_all_tailors()
    tailor_list = [{"id": t[0], "shop_name": t[1], "phone": t[2], "city": t[3], "services": t[4], "price_range": t[5]} for t in tailors]
    return jsonify(tailor_list)

@app.route('/api/customers', methods=['GET', 'POST'])
def handle_customers():
    if request.method == 'POST':
        # Used by tailor to walk-in register a customer (no password)
        data = request.json
        success = register_customer(data['name'], data['phone'], None, data.get('address', ''))
        return jsonify({"success": success})
    
    customers = get_customers()
    customer_list = [{"id": c[0], "name": c[1], "phone": c[2], "address": c[4]} for c in customers]
    return jsonify(customer_list)

@app.route('/api/orders', methods=['GET', 'POST'])
def handle_orders():
    if request.method == 'POST':
        data = request.json
        add_order(
            data.get('tailor_id'),
            data.get('customer_id'),
            data.get('dress_type'),
            data.get('measurement', ''),
            data.get('delivery_date'),
            data.get('status', 'Pending')
        )
        return jsonify({"message": "Order added successfully"}), 201
    
    t_id = request.args.get('tailor_id')
    c_id = request.args.get('customer_id')
    order_list = []

    if t_id:
        orders = get_tailor_orders(t_id)
        for o in orders:
            order_list.append({
                "order_id": o[0], "customer_name": o[1], "dress_type": o[2],
                "measurement": o[3], "delivery_date": o[4], "status": o[5], "customer_id": o[6]
            })
    elif c_id:
        orders = get_customer_orders(c_id)
        for o in orders:
            order_list.append({
                "order_id": o[0], "shop_name": o[1], "dress_type": o[2],
                "measurement": o[3], "delivery_date": o[4], "status": o[5]
            })
            
    return jsonify(order_list)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
