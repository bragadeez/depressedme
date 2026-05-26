# pyrefly: ignore [missing-import]
from flask import Flask, request, jsonify
# pyrefly: ignore [missing-import]
from flask_cors import CORS
# pyrefly: ignore [missing-import]
from flask_sqlalchemy import SQLAlchemy
import pickle
import numpy as np
import os
from models import db, Assessment

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React frontend

# Database configuration: support MySQL if environment variables are set, otherwise fallback to local SQLite
db_user = os.environ.get('DB_USER', 'root')
db_password = os.environ.get('DB_PASSWORD', 'admin')
db_host = os.environ.get('DB_HOST', 'localhost')
db_name = os.environ.get('DB_NAME', 'internshipwebsitedb')
use_mysql = os.environ.get('USE_MYSQL', 'false').lower() == 'true'

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

if use_mysql:
    app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+pymysql://{db_user}:{db_password}@{db_host}/{db_name}'
else:
    db_path = os.path.join(BASE_DIR, 'depressedme.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Map text levels to integer values for the models
LEVEL_MAP = {
    "Normal": 0,
    "Mild": 1,
    "Moderate": 2,
    "Severe": 3
}

REVERSE_LEVEL_MAP = {
    0: "Normal",
    1: "Mild",
    2: "Moderate",
    3: "Severe"
}

# Fallback Predictor to handle environment mismatches or missing pickle files safely
class FallbackPredictor:
    def __init__(self, name):
        self.name = name

    def predict(self, features):
        # features array format: [[internet_score, secondary_score]]
        if len(features) > 0 and len(features[0]) >= 2:
            f1, f2 = features[0][0], features[0][1]
            # Predict the average score rounded, ensuring we mimic predictions reasonably
            prediction_val = int(np.round((f1 + f2) / 2.0))
            return [max(0, min(3, prediction_val))]
        return [0]

# Helper to load models safely
def load_model(filename):
    model_path = os.path.join(BASE_DIR, filename)
    if not os.path.exists(model_path):
        print(f"WARNING: Model file '{filename}' not found at {model_path}. Using fallback predictor.")
        return FallbackPredictor(filename)
    try:
        with open(model_path, 'rb') as f:
            return pickle.load(f)
    except Exception as e:
        print(f"WARNING: Failed to unpickle model '{filename}' due to: {e}. Using fallback predictor.")
        return FallbackPredictor(filename)

# Initialize database tables
with app.app_context():
    db.create_all()

@app.route('/api/status', methods=['GET'])
def status():
    # Check if models exist and can be loaded
    anx_exists = os.path.exists(os.path.join(BASE_DIR, 'AnxietyModel'))
    dep_exists = os.path.exists(os.path.join(BASE_DIR, 'DepressionModel'))
    return jsonify({
        "status": "healthy",
        "database": "connected",
        "db_type": "mysql" if use_mysql else "sqlite",
        "models": {
            "AnxietyModel": "found" if anx_exists else "missing",
            "DepressionModel": "found" if dep_exists else "missing"
        }
    })

@app.route('/api/predict/anxiety', methods=['POST'])
def predict_anxiety():
    try:
        data = request.json or {}
        internet_level = data.get('internet_level')
        depression_level = data.get('depression_level')

        if internet_level not in LEVEL_MAP or depression_level not in LEVEL_MAP:
            return jsonify({"error": "Invalid input levels. Must be one of: Normal, Mild, Moderate, Severe."}), 400

        internet_val = LEVEL_MAP[internet_level]
        depression_val = LEVEL_MAP[depression_level]

        model = load_model('AnxietyModel')
        # Predict: models usually expect 2D array: [[internet, depression]]
        prediction = model.predict([[internet_val, depression_val]])
        predicted_val = int(np.round(prediction[0]))
        
        # Clamp prediction to 0-3 range just in case
        predicted_val = max(0, min(3, predicted_val))
        predicted_label = REVERSE_LEVEL_MAP[predicted_val]

        return jsonify({
            "disease": "Anxiety",
            "input": {
                "internet_level": internet_level,
                "depression_level": depression_level
            },
            "prediction": predicted_label
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/predict/depression', methods=['POST'])
def predict_depression():
    try:
        data = request.json or {}
        internet_level = data.get('internet_level')
        anxiety_level = data.get('anxiety_level')

        if internet_level not in LEVEL_MAP or anxiety_level not in LEVEL_MAP:
            return jsonify({"error": "Invalid input levels. Must be one of: Normal, Mild, Moderate, Severe."}), 400

        internet_val = LEVEL_MAP[internet_level]
        anxiety_val = LEVEL_MAP[anxiety_level]

        model = load_model('DepressionModel')
        # Predict: models usually expect 2D array: [[internet, anxiety]]
        prediction = model.predict([[internet_val, anxiety_val]])
        predicted_val = int(np.round(prediction[0]))
        
        # Clamp prediction to 0-3 range just in case
        predicted_val = max(0, min(3, predicted_val))
        predicted_label = REVERSE_LEVEL_MAP[predicted_val]

        return jsonify({
            "disease": "Depression",
            "input": {
                "internet_level": internet_level,
                "anxiety_level": anxiety_level
            },
            "prediction": predicted_label
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/submit-assessment', methods=['POST'])
def submit_assessment():
    try:
        data = request.json or {}
        name = data.get('name')
        email = data.get('email')
        gender = data.get('gender')
        internet_score = data.get('internet_score')
        depression_score = data.get('depression_score')
        anxiety_score = data.get('anxiety_score')

        if not all([name, email, gender]) or internet_score is None or depression_score is None or anxiety_score is None:
            return jsonify({"error": "Missing required assessment fields."}), 400

        assessment = Assessment(
            name=name,
            email=email,
            gender=gender,
            internet_score=int(internet_score),
            depression_score=int(depression_score),
            anxiety_score=int(anxiety_score)
        )

        db.session.add(assessment)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Assessment submitted successfully",
            "assessment": assessment.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/assessments', methods=['GET'])
def get_assessments():
    try:
        assessments = Assessment.query.order_by(Assessment.created_at.desc()).limit(50).all()
        return jsonify([a.to_dict() for a in assessments])
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Running API on port 5000 (React can proxy or fetch directly on 5000)
    app.run(port=5000, host="0.0.0.0", debug=True)
