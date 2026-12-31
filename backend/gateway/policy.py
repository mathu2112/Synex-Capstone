def evaluate_gateway_policy(request, is_authorized):

    if not is_authorized:
        return {
            "decision": "BLOCK",
            "reason": "Agent does not have the required permissions."
        }

    if request.resource == "confidential_reports":
        return {
            "decision": "HOLD",
            "reason": "Sensitive resource requires manual review."
        }

    return {
        "decision": "ALLOW",
        "reason": "Request meets gateway security policies."
    }