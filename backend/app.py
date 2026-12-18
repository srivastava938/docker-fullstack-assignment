from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

submissions = []

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "flask-backend"}), 200

@app.route("/submit", methods=["POST"])
def submit():
    data = request.get_json(silent=True) or request.form.to_dict()
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    note = (data.get("note") or "").strip()

    if not name or not email:
        return jsonify({"error": "Name and email are required."}), 400

    record = {
        "id": len(submissions) + 1,
        "name": name,
        "email": email,
        "note": note,
        "processed_summary": f"{name} ({email}) submitted: {note or 'No note'}"
    }
    submissions.append(record)
    return jsonify({"message": "Submitted successfully", "record": record}), 201

@app.route("/submissions", methods=["GET"])
def list_submissions():
    return jsonify({"count": len(submissions), "submissions": submissions}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
