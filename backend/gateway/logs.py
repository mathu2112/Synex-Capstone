
from datetime import datetime
from zoneinfo import ZoneInfo

from database import create_database_connection


# Save a log entry to MySQL
def save_log(sender_agent, receiver_agent, action, resource, decision, reason):

    connection = create_database_connection()

    if connection is None:
        raise RuntimeError(
            "Could not connect to Synex database. Log was not saved."
        )

    cursor = None

    try:
        cursor = connection.cursor()

        query = """
            INSERT INTO interaction_logs
            (timestamp, sender_agent, receiver_agent, action, resource, decision, reason)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        # Get current UAE time
        current_time = datetime.now(
            ZoneInfo("Asia/Dubai")
        ).replace(tzinfo=None)

        values = (
            current_time,
            sender_agent,
            receiver_agent,
            action,
            resource,
            decision,
            reason
        )

        cursor.execute(query, values)
        connection.commit()

        print("Log successfully saved to MySQL.")
        print("Saved timestamp:", current_time)

    except Exception as error:

     connection.rollback()

     print("\n========== MYSQL ERROR ==========")
     print("Error type:", type(error).__name__)
     print("Error message:", str(error))
     print("Full error:", repr(error))
     print("=================================\n")

     raise

    finally:

        if cursor is not None:
            cursor.close()

        connection.close()


# Save normal agent interactions
def log_interaction(request, decision, reason):

    save_log(
        request.sender_agent,
        request.receiver_agent,
        request.action,
        request.resource,
        decision,
        reason
    )


# Save authentication failures
def log_authentication_failure(sender_agent, receiver_agent, reason):

    save_log(
        sender_agent,
        receiver_agent,
        "AUTHENTICATION",
        "N/A",
        "BLOCK",
        reason
    )


# Retrieve all interaction logs from MySQL
def get_interaction_logs():

    connection = create_database_connection()

    if connection is None:
        raise RuntimeError("Could not connect to Synex database.")

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT *
            FROM interaction_logs
            ORDER BY id DESC
        """

        cursor.execute(query)

        logs = cursor.fetchall()

        for log in logs:
            if log["timestamp"]:
                log["timestamp"] = log["timestamp"].isoformat()

        return logs

    finally:

        if cursor is not None:
            cursor.close()

        connection.close()

