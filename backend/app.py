
import os
from pathlib import Path
from contextlib import closing

from flask import Flask, jsonify, request, session
from werkzeug.security import generate_password_hash, check_password_hash
import re
from dotenv import load_dotenv
import mysql.connector

load_dotenv(
    Path(__file__).with_name(".env"),
    interpolate=False
)

app = Flask(__name__)

app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Strict"


def get_db_connection():
    return mysql.connector.connect(
        host=os.environ["DB_HOST"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        database=os.environ["DB_NAME"],
        connection_timeout=5
    )


@app.route("/")
def home():
    return jsonify({
        "application": "FocusLens",
        "message": "FocusLens backend is running",
        "status": "success"
    })


@app.route("/api/health")
def health():
    try:
        with closing(get_db_connection()) as connection:
            with closing(connection.cursor()) as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()

        return jsonify({
            "application": "FocusLens",
            "backend": "Running",
            "database": "Connected",
            "status": "success"
        })

    except mysql.connector.Error:
        app.logger.exception("Database connection failed")

        return jsonify({
            "backend": "Running",
            "database": "Connection failed",
            "status": "error"
        }), 503


# USER AUTHENTICATION

def public_user(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"]
    }


@app.before_request
def protect_api():
    if request.path.startswith("/api/") and request.method in (
        "POST", "PUT", "PATCH", "DELETE"
    ):
        if request.headers.get("X-FocusLens-Request") != "1":
            return jsonify({"error": "Invalid request"}), 403


@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid registration data"}), 400

    name = data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    if not all(isinstance(v, str) for v in (name, email, password)):
        return jsonify({"error": "Invalid registration data"}), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or len(name) > 100:
        return jsonify({"error": "Enter a valid name"}), 400

    if len(email) > 255 or not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+", email
    ):
        return jsonify({"error": "Enter a valid email address"}), 400

    if not 8 <= len(password) <= 128:
        return jsonify({
            "error": "Password must contain 8 to 128 characters"
        }), 400

    password_hash = generate_password_hash(password)

    try:
        with closing(get_db_connection()) as connection:
            with closing(connection.cursor()) as cursor:

                cursor.execute(
                    """
                    INSERT INTO users (name, email, password_hash)
                    VALUES (%s, %s, %s)
                    """,
                    (name, email, password_hash)
                )

                user_id = cursor.lastrowid
                connection.commit()

    except mysql.connector.IntegrityError as error:
        if error.errno == 1062:
            return jsonify({
                "error": "An account with this email already exists"
            }), 409
        raise

    session.clear()
    session["user_id"] = user_id

    return jsonify({
        "message": "Account created successfully",
        "user": {
            "id": user_id,
            "name": name,
            "email": email
        }
    }), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid login data"}), 400

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"error": "Invalid login data"}), 400

    email = email.strip().lower()

    if not email or not password or len(password) > 128:
        return jsonify({
            "error": "Enter your email and password"
        }), 400

    with closing(get_db_connection()) as connection:
        with closing(connection.cursor(dictionary=True)) as cursor:

            cursor.execute(
                """
                SELECT id, name, email, password_hash
                FROM users
                WHERE email = %s
                """,
                (email,)
            )

            user = cursor.fetchone()

    if not user or not check_password_hash(
        user["password_hash"], password
    ):
        return jsonify({
            "error": "Incorrect email or password"
        }), 401

    session.clear()
    session["user_id"] = user["id"]

    return jsonify({
        "message": "Login successful",
        "user": public_user(user)
    })


@app.route("/api/auth/me", methods=["GET"])
def current_user():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"user": None})

    with closing(get_db_connection()) as connection:
        with closing(connection.cursor(dictionary=True)) as cursor:

            cursor.execute(
                """
                SELECT id, name, email
                FROM users
                WHERE id = %s
                """,
                (user_id,)
            )

            user = cursor.fetchone()

    if not user:
        session.clear()
        return jsonify({"user": None})

    return jsonify({"user": public_user(user)})


@app.route("/api/auth/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "message": "Logged out successfully"
    })



# STUDY DATA MANAGEMENT

from uuid import UUID


def serialize_session(row, distractions):
    return {
        "id": row["id"],
        "subject": row["subject"],
        "topic": row["topic"] or "",
        "plannedMinutes": row["planned_minutes"],
        "startedAt": row["started_at_ms"],
        "endedAt": row["ended_at_ms"],
        "focusMs": row["focus_ms"],
        "distractionMs": row["distraction_ms"],
        "totalMs": row["total_ms"],
        "focusScore": (
            float(row["focus_score"])
            if row["focus_score"] is not None
            else None
        ),
        "mode": "completed",
        "distractions": distractions
    }


def load_study_sessions(cursor, user_id):
    cursor.execute(
        """
        SELECT * FROM study_sessions
        WHERE user_id = %s
        ORDER BY ended_at_ms DESC
        """,
        (user_id,)
    )

    records = cursor.fetchall()

    cursor.execute(
        """
        SELECT session_id, category,
               started_at_ms, duration_ms
        FROM distractions
        WHERE user_id = %s
        ORDER BY started_at_ms, id
        """,
        (user_id,)
    )

    grouped = {}

    for item in cursor.fetchall():
        grouped.setdefault(
            item["session_id"], []
        ).append({
            "category": item["category"],
            "startedAt": item["started_at_ms"],
            "durationMs": item["duration_ms"]
        })

    return [
        serialize_session(
            row,
            grouped.get(row["id"], [])
        )
        for row in records
    ]


@app.route("/api/workspace", methods=["GET"])
def get_workspace():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Please sign in"}), 401

    with closing(get_db_connection()) as connection:
        with closing(
            connection.cursor(dictionary=True)
        ) as cursor:

            records = load_study_sessions(
                cursor, user_id
            )

            cursor.execute(
                """
                SELECT target_hours
                FROM weekly_goals
                WHERE user_id = %s
                """,
                (user_id,)
            )

            goal = cursor.fetchone()

    return jsonify({
        "sessions": records,
        "weeklyGoal": goal["target_hours"] if goal else 0
    })


@app.route("/api/sessions", methods=["POST"])
def create_study_session():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Please sign in"}), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid session data"}), 400

    categories = {
        "Phone",
        "Social Media",
        "Talking",
        "Mind Wandering",
        "Other"
    }

    try:
        session_id = str(UUID(data["id"]))
        subject = data["subject"].strip()
        topic = data.get("topic", "").strip()

        planned = data["plannedMinutes"]
        started = data["startedAt"]
        ended = data["endedAt"]
        focus = data["focusMs"]
        distracted = data["distractionMs"]

        events = data["distractions"]

        numbers = [
            planned, started, ended,
            focus, distracted
        ]

        if not all(type(n) is int for n in numbers):
            raise ValueError()

        if not subject or len(subject) > 100:
            raise ValueError()

        if len(topic) > 100:
            raise ValueError()

        if not 1 <= planned <= 480:
            raise ValueError()

        if not 0 < started <= ended <= 9007199254740991:
            raise ValueError()

        if focus < 0 or distracted < 0:
            raise ValueError()

        total = focus + distracted

        if total > ended - started:
            raise ValueError()

        if not isinstance(events, list):
            raise ValueError()

        recorded_duration = 0

        for event in events:
            if event["category"] not in categories:
                raise ValueError()

            event_start = event["startedAt"]
            duration = event["durationMs"]

            if type(event_start) is not int:
                raise ValueError()

            if type(duration) is not int:
                raise ValueError()

            if duration < 0:
                raise ValueError()

            if not started <= event_start <= ended:
                raise ValueError()

            if event_start + duration > ended:
                raise ValueError()

            recorded_duration += duration

        if recorded_duration != distracted:
            raise ValueError()

    except (
        KeyError, TypeError, ValueError,
        AttributeError, OverflowError
    ):
        return jsonify({
            "error": "Invalid study session details"
        }), 400

    score = round(focus / total * 100, 1) if total else None

    with closing(get_db_connection()) as connection:
        with closing(connection.cursor()) as cursor:

            try:
                cursor.execute(
                    """
                    INSERT INTO study_sessions (
                        id, user_id, subject, topic,
                        planned_minutes,
                        started_at_ms, ended_at_ms,
                        focus_ms, distraction_ms,
                        total_ms, focus_score
                    )
                    VALUES (
                        %s, %s, %s, %s, %s,
                        %s, %s, %s, %s, %s, %s
                    )
                    """,
                    (
                        session_id, user_id,
                        subject, topic, planned,
                        started, ended,
                        focus, distracted,
                        total, score
                    )
                )

                for event in events:
                    cursor.execute(
                        """
                        INSERT INTO distractions (
                            user_id, session_id,
                            category, started_at_ms,
                            duration_ms
                        )
                        VALUES (%s, %s, %s, %s, %s)
                        """,
                        (
                            user_id,
                            session_id,
                            event["category"],
                            event["startedAt"],
                            event["durationMs"]
                        )
                    )

                connection.commit()

            except mysql.connector.IntegrityError as error:
                connection.rollback()

                if error.errno != 1062:
                    raise

        with closing(
            connection.cursor(dictionary=True)
        ) as cursor:

            records = load_study_sessions(
                cursor, user_id
            )

    saved = next(
        (
            record for record in records
            if record["id"] == session_id
        ),
        None
    )

    if saved is None:
        return jsonify({
            "error": "Unable to save session"
        }), 500

    return jsonify({
        "message": "Study session saved successfully",
        "session": saved
    })


@app.route("/api/goals", methods=["PUT"])
def update_weekly_goal():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Please sign in"}), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid goal data"}), 400

    hours = data.get("hours")

    if type(hours) is not int or not 1 <= hours <= 168:
        return jsonify({
            "error": "Enter a goal between 1 and 168 hours"
        }), 400

    with closing(get_db_connection()) as connection:
        with closing(connection.cursor()) as cursor:

            cursor.execute(
                """
                INSERT INTO weekly_goals (
                    user_id, target_hours
                )
                VALUES (%s, %s)
                ON DUPLICATE KEY UPDATE
                    target_hours = %s
                """,
                (user_id, hours, hours)
            )

            connection.commit()

    return jsonify({
        "message": "Weekly goal saved successfully",
        "weeklyGoal": hours
    })




if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5001,
        debug=False
    )
