
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../frontend")));


// =========================================
// HARDCODED SAMPLE AGENTS
// =========================================

let agents = [
    {
        agentId: "AGT-001",
        agentName: "Researcher",
        connectionDetails: "gateway://research-v1",
        status: "Active",
        registeredDate: "2025-01-12",
        lastCommunication: "2025-06-18T14:42:00"
    },
    {
        agentId: "AGT-002",
        agentName: "Planner",
        connectionDetails: "gateway://planner-v1",
        status: "Active",
        registeredDate: "2025-01-15",
        lastCommunication: "2025-06-18T14:35:00"
    },
    {
        agentId: "AGT-003",
        agentName: "Executor",
        connectionDetails: "gateway://executor-v1",
        status: "Active",
        registeredDate: "2025-02-01",
        lastCommunication: "2025-06-18T14:20:00"
    },
    {
        agentId: "AGT-004",
        agentName: "Analyst",
        connectionDetails: "gateway://analyst-v1",
        status: "Inactive",
        registeredDate: "2025-02-10",
        lastCommunication: "2025-06-17T16:10:00"
    }
];


// =========================================
// GET ALL AGENTS
// =========================================

app.get("/api/agents", (req, res) => {
    res.json(agents);
});


// =========================================
// GET AGENT STATISTICS
// =========================================

app.get("/api/agents/stats", (req, res) => {
    res.json({
        totalAgents: agents.length,

        activeAgents: agents.filter(
            a => a.status === "Active"
        ).length,

        inactiveAgents: agents.filter(
            a => a.status === "Inactive"
        ).length
    });
});


// =========================================
// GET ONE AGENT
// =========================================

app.get("/api/agents/:agentId", (req, res) => {

    const agent = agents.find(
        a => a.agentId === req.params.agentId
    );

    if (!agent) {
        return res.status(404).json({
            message: "Agent not found"
        });
    }

    res.json(agent);
});


// =========================================
// REGISTER A NEW AGENT
// =========================================

app.post("/api/agents", (req, res) => {

    const {
        agentName,
        agentId,
        connectionDetails,
        status
    } = req.body;

    if (
        !agentName ||
        !agentId ||
        !connectionDetails ||
        !status
    ) {
        return res.status(400).json({
            message: "Please provide all required agent details."
        });
    }

    if (agents.some(a => a.agentId === agentId)) {
        return res.status(409).json({
            message: "This Agent ID already exists."
        });
    }

    const agent = {
        agentId,
        agentName,
        connectionDetails,
        status,
        registeredDate: new Date().toISOString().split("T")[0],
        lastCommunication: "Not connected"
    };

    agents.push(agent);

    res.status(201).json({
        message: "Agent registered successfully",
        agent
    });
});


// =========================================
// UPDATE AN AGENT
// =========================================

app.put("/api/agents/:agentId", (req, res) => {

    const agent = agents.find(
        a => a.agentId === req.params.agentId
    );

    if (!agent) {
        return res.status(404).json({
            message: "Agent not found"
        });
    }

    const {
        agentId,
        agentName,
        connectionDetails,
        status
    } = req.body;

    if (
        agentId &&
        agentId !== agent.agentId &&
        agents.some(a => a.agentId === agentId)
    ) {
        return res.status(409).json({
            message: "This Agent ID already exists."
        });
    }

    if (agentId) {
        agent.agentId = agentId;
    }

    if (agentName !== undefined) {
        agent.agentName = agentName;
    }

    if (connectionDetails !== undefined) {
        agent.connectionDetails = connectionDetails;
    }

    if (status !== undefined) {
        agent.status = status;
    }

    res.json({
        message: "Agent updated successfully",
        agent
    });
});


// =========================================
// DELETE AN AGENT
// =========================================

app.delete("/api/agents/:agentId", (req, res) => {

    const index = agents.findIndex(
        a => a.agentId === req.params.agentId
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Agent not found"
        });
    }

    agents.splice(index, 1);

    res.json({
        message: "Agent deleted successfully"
    });
});


// =========================================
// START SERVER
// =========================================

const PORT = 5000;

app.listen(PORT, () => {
    console.log(
        `Synex backend running on http://localhost:${PORT}`
    );
});
