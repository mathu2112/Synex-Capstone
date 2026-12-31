
from pydantic import BaseModel
from typing import Optional, List


# Model for agent-to-agent interaction requests
class AgentRequest(BaseModel):
    sender_agent: str
    receiver_agent: str
    api_key: str
    action: str
    resource: str
    payload: Optional[str] = None


# Model for registering a new AI agent
class AgentRegistration(BaseModel):
    agent_id: str
    instructions: Optional[str] = ""
    actions: List[str]
    resources: List[str]


# Model for updating an existing AI agent
class AgentUpdate(BaseModel):
    instructions: Optional[str] = ""
    actions: List[str]
    resources: List[str]

