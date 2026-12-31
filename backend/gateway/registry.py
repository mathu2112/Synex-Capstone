
import json

from database import create_database_connection


# The two predefined Synex agents
DEFAULT_AGENTS = {
    "Agent_A": {
        "agent_id": "Agent_A",
        "api_key": "synex-key-agent-a",
        "status": "active",
        "permissions": {
            "actions": ["read"],
            "resources": ["customer_data", "reports"]
        }
    },

    "Agent_B": {
        "agent_id": "Agent_B",
        "api_key": "synex-key-agent-b",
        "status": "active",
        "permissions": {
            "actions": ["read", "write"],
            "resources": [
                "reports",
                "internal_logs",
                "confidential_reports"
            ]
        }
    }
}


# In-memory agent registry
AGENT_REGISTRY = {}


# Load the two predefined agents from MySQL
def load_agents_from_database():

    connection = create_database_connection()

    if connection is None:
        raise RuntimeError("Could not connect to the Synex database.")

    try:
        cursor = connection.cursor(dictionary=True)

        for agent in DEFAULT_AGENTS.values():

            cursor.execute(
                """
                INSERT INTO registered_agents
                (agent_id, api_key, status, actions, resources, instructions)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    api_key = VALUES(api_key),
                    status = VALUES(status),
                    actions = VALUES(actions),
                    resources = VALUES(resources),
                    instructions = VALUES(instructions)
                """,
                (
                    agent["agent_id"],
                    agent["api_key"],
                    agent["status"],
                    json.dumps(agent["permissions"]["actions"]),
                    json.dumps(agent["permissions"]["resources"]),
                    ""
                )
            )

        connection.commit()

        # Load only Agent_A and Agent_B
        cursor.execute(
            """
            SELECT * FROM registered_agents
            WHERE agent_id IN ('Agent_A', 'Agent_B')
            """
        )

        agents = cursor.fetchall()

        AGENT_REGISTRY.clear()

        for agent in agents:

            AGENT_REGISTRY[agent["agent_id"]] = {
                "agent_id": agent["agent_id"],
                "api_key": agent["api_key"],
                "status": agent["status"],
                "permissions": {
                    "actions": json.loads(agent["actions"] or "[]"),
                    "resources": json.loads(agent["resources"] or "[]")
                }
            }

        cursor.close()

    finally:
        connection.close()


# Authenticate sender agent
def authenticate_agent(agent_id, api_key):

    agent = AGENT_REGISTRY.get(agent_id)

    if agent is None:
        return False

    if agent["api_key"] != api_key:
        return False

    if agent["status"] != "active":
        return False

    return True


# Check sender permissions
def authorize_agent(agent_id, action, resource):

    agent = AGENT_REGISTRY.get(agent_id)

    if agent is None:
        return False

    permissions = agent["permissions"]

    if action not in permissions["actions"]:
        return False

    if resource not in permissions["resources"]:
        return False

    return True


# Validate receiver agent
def validate_receiver_agent(agent_id):

    agent = AGENT_REGISTRY.get(agent_id)

    if agent is None:
        return False

    if agent["status"] != "active":
        return False

    return True



