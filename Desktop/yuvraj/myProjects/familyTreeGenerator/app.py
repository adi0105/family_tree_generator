import sqlite3
from flask import Flask, request, jsonify, render_template, redirect

app = Flask(__name__)

def init_db():
    with sqlite3.connect("family.db") as conn:
        cursor = conn.cursor()
        cursor.execute('''CREATE TABLE IF NOT EXISTS family_member (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            parent_id INTEGER,
            FOREIGN KEY (parent_id) REFERENCES family_member(id)
        )''')
        conn.commit()

init_db()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/add', methods=['POST'])
def add_member():
    name = request.form.get('name')
    parent_id = request.form.get('parent_id')

    print(f"Received name: {name}, Parent ID: {parent_id}")

    # Normalize parent_id: convert empty string to None and cast to int when possible
    if parent_id is None or parent_id == '':
        parent_id = None
    else:
        try:
            parent_id = int(parent_id)
        except (ValueError, TypeError):
            parent_id = None

    if name:
        with sqlite3.connect("family.db") as conn:
            cursor = conn.cursor()
            cursor.execute("INSERT INTO family_member (name, parent_id) VALUES (?, ?)", (name, parent_id))
            conn.commit()

    return redirect('/')

@app.route('/data')
def get_data():
    with sqlite3.connect("family.db") as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, parent_id FROM family_member")
        members = [{"id": row[0], "name": row[1], "parent": row[2]} for row in cursor.fetchall()]
    
    return jsonify(members)

if __name__ == '__main__':
    app.run(debug=True)
