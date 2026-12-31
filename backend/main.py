
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from gateway.models import AgentRequest

from gateway.registry import (
    AGENT_REGISTRY,
    load_agents_from_database,
    authenticate_agent,
    authorize_agent,
    validate_receiver_agent
)

from gateway.policy import evaluate_gateway_policy

from gateway.logs import (
    log_interaction,
    log_authentication_failure,
    get_interaction_logs
)


# Creating FastAPI application
app = FastAPI(
    title="Synex Security Gateway",
    description="Security gateway for monitoring and controlling AI agent interactions.",
    version="1.0.0"
)


# Load predefined agents when the backend starts
@app.on_event("startup")
def startup_event():
    load_agents_from_database()
    print("Predefined agents loaded successfully.")


# Allow the frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "null",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Safely save interaction logs
def save_interaction_log(request, decision, reason):

    try:
        log_interaction(request, decision, reason)

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail="Gateway could not save the interaction log. Request was not processed."
        ) from error


# Welcome endpoint
@app.get("/")
def home():
    return {
        "system": "Synex Security Gateway",
        "status": "running",
        "message": "Welcome to Synex"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "security_gateway"
    }


# Retrieve the two predefined agents
@app.get("/gateway/agents")
def get_agents():

    agents = []

    for agent_id, agent_details in AGENT_REGISTRY.items():

        agents.append({
            "agent_id": agent_id,
            "status": agent_details["status"],
            "permissions": agent_details["permissions"]
        })

    return {
        "total_agents": len(agents),
        "agents": agents
    }


# Receive and evaluate agent requests
@app.post("/gateway/request")
def receive_request(request: AgentRequest):

    # Step 1: Authenticate the sending agent
    is_authenticated = authenticate_agent(
        request.sender_agent,
        request.api_key
    )

    if not is_authenticated:

        try:
            log_authentication_failure(
                request.sender_agent,
                request.receiver_agent,
                "Authentication failed: Unknown agent, invalid API key, or inactive agent."
            )

        except Exception as error:
            raise HTTPException(
                status_code=503,
                detail="Authentication failed, and the failure could not be logged."
            ) from error

        raise HTTPException(
            status_code=401,
            detail="Authentication failed."
        )

    # Step 2: Validate the receiving agent
    is_receiver_valid = validate_receiver_agent(
        request.receiver_agent
    )

    if not is_receiver_valid:

        save_interaction_log(
            request,
            "BLOCK",
            "Receiver agent does not exist or is inactive."
        )

        raise HTTPException(
            status_code=400,
            detail="Receiver agent does not exist or is inactive."
        )

    # Step 3: Check sender permissions
    is_authorized = authorize_agent(
        request.sender_agent,
        request.action,
        request.resource
    )

    # Step 4: Evaluate gateway policies
    policy_result = evaluate_gateway_policy(
        request,
        is_authorized
    )

    decision = policy_result["decision"]
    reason = policy_result["reason"]

    # Step 5: Save interaction to MySQL
    save_interaction_log(request, decision, reason)

    # Step 6: Apply policy decision
    if decision == "BLOCK":
        raise HTTPException(
            status_code=403,
            detail=reason
        )

    if decision == "HOLD":
        return {
            "decision": "HOLD",
            "message": reason,
            "forwarded": False,
            "request_details": request.model_dump(exclude={"api_key"})
        }

    # Step 7: Allow request
    return {
        "decision": "ALLOW",
        "message": "Agent request approved.",
        "authentication": "successful",
        "receiver_validation": "successful",
        "authorisation": "successful",
        "forwarded": False,
        "request_details": request.model_dump(exclude={"api_key"})
    }


# View interaction logs stored in MySQL
@app.get("/gateway/logs")
def get_logs():

    try:
        logs = get_interaction_logs()

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve interaction logs from the database."
        ) from error

    return {
        "total_interactions": len(logs),
        "logs": logs
    }

