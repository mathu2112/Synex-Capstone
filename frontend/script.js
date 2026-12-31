
 // Synex Backend URL
const API_URL = "http://127.0.0.1:8000";


// Store interaction logs
let interactionLogs = [];


// Navigation elements
const navigationLinks = document.querySelectorAll(".nav-link");
const detailsPage = document.getElementById("interaction-details-page");

// Live Monitoring elements
const explorerPage = document.getElementById("explorer-page");
const explorerNavLink = document.getElementById("explorer-nav-link");

const explorerTotal = document.getElementById("explorer-total");
const explorerAllowed = document.getElementById("explorer-allowed");
const explorerBlocked = document.getElementById("explorer-blocked");
const explorerHeld = document.getElementById("explorer-held");

const explorerTable = document.getElementById("explorer-interaction-table");
const networkGraph = document.getElementById("network-graph");
const selectedAgentDetails = document.getElementById("selected-agent-details");

const senderFilter = document.getElementById("filter-sender");
const receiverFilter = document.getElementById("filter-receiver");
const decisionFilter = document.getElementById("filter-decision");
const interactionFilter = document.getElementById("filter-interaction");

const refreshExplorerButton = document.getElementById("refresh-explorer-button");

// Store explorer data
let explorerAgents = [];
let explorerLogs = [];
let selectedAgentId = null;

const backButton = document.getElementById("back-to-dashboard-button");


// Format timestamps
function formatTimestamp(timestamp) {

    if (!timestamp) {
        return "N/A";
    }

    const date = new Date(timestamp);

    if (isNaN(date.getTime())) {
        return timestamp;
    }

    return date.toLocaleString();
}


// Create a table cell safely
function createCell(value) {

    const cell = document.createElement("td");
    cell.textContent = value ?? "N/A";

    return cell;
}


// Display interaction details
function showInteractionDetails(log) {

    document.getElementById("detail-title").textContent =
        `Interaction #${log.id}`;

    document.getElementById("detail-id").textContent =
        log.id ?? "N/A";

    document.getElementById("detail-sender").textContent =
        log.sender_agent ?? "N/A";

    document.getElementById("detail-receiver").textContent =
        log.receiver_agent ?? "N/A";

    document.getElementById("detail-timestamp").textContent =
        formatTimestamp(log.timestamp);

    document.getElementById("detail-action").textContent =
        log.action ?? "N/A";

    document.getElementById("detail-resource").textContent =
        log.resource ?? "N/A";

    document.getElementById("detail-reason").textContent =
        log.reason ?? "No reason recorded.";


    // Display gateway decision
    const decision = log.decision ?? "N/A";

    const decisionBadge = document.getElementById("detail-decision");

    decisionBadge.textContent = decision;
    decisionBadge.className = "decision-badge";

    if (["ALLOW", "BLOCK", "HOLD"].includes(decision)) {
        decisionBadge.classList.add(`decision-${decision}`);
    }

    document.getElementById("decision-heading").textContent =
        decision;


    // Display related interactions from the same sender
    const relatedTable = document.getElementById(
        "related-interactions-table"
    );

    relatedTable.innerHTML = "";

    const relatedLogs = interactionLogs.filter(
        item =>
            item.sender_agent === log.sender_agent &&
            item.id !== log.id
    );

    if (relatedLogs.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No other related interactions found.";

        row.appendChild(cell);
        relatedTable.appendChild(row);

    }

    else {

        relatedLogs.forEach(item => {

            const row = document.createElement("tr");

            row.appendChild(createCell(item.sender_agent));
            row.appendChild(createCell(item.receiver_agent));
            row.appendChild(createCell(item.action));

            const decisionCell = createCell(item.decision);
            decisionCell.style.fontWeight = "bold";

            if (item.decision === "ALLOW") {
                decisionCell.style.color = "#16845f";
            }

            else if (item.decision === "BLOCK") {
                decisionCell.style.color = "#dc4444";
            }

            else if (item.decision === "HOLD") {
                decisionCell.style.color = "#c28a20";
            }

            row.appendChild(decisionCell);

            row.appendChild(
                createCell(formatTimestamp(item.timestamp))
            );

            relatedTable.appendChild(row);

        });

    }


    // Open Interaction Details page
    explorerPage.style.display = "none";
    detailsPage.style.display = "block";

    navigationLinks.forEach(link => {
        link.classList.remove("active");
    });

    // Keep Live Monitoring highlighted
    explorerNavLink.classList.add("active");
}


// Escape text before placing it inside HTML or SVG
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// Load Live Monitoring data
async function loadExplorer() {

    refreshExplorerButton.textContent = "Loading...";
    refreshExplorerButton.disabled = true;

    try {

        const [agentsResponse, logsResponse] = await Promise.all([
            fetch(`${API_URL}/gateway/agents`),
            fetch(`${API_URL}/gateway/logs`)
        ]);

        if (!agentsResponse.ok || !logsResponse.ok) {
            throw new Error("Could not retrieve explorer data.");
        }

        const agentsData = await agentsResponse.json();
        const logsData = await logsResponse.json();

        explorerAgents = agentsData.agents || [];
        explorerLogs = logsData.logs || [];

        // Make logs available to the existing details page
        interactionLogs = explorerLogs;

        // Update statistics
        explorerTotal.textContent = explorerLogs.length;

        explorerAllowed.textContent = explorerLogs.filter(
            log => log.decision === "ALLOW"
        ).length;

        explorerBlocked.textContent = explorerLogs.filter(
            log => log.decision === "BLOCK"
        ).length;

        explorerHeld.textContent = explorerLogs.filter(
            log => log.decision === "HOLD"
        ).length;

        // Populate filters
        populateExplorerFilters();

        // Select the first agent by default
        if (!explorerAgents.some(agent => agent.agent_id === selectedAgentId)) {
            selectedAgentId = explorerAgents[0]?.agent_id || null;
        }

        applyExplorerFilters();

        console.log("Live Monitoring loaded successfully.");

    }

    catch (error) {

        console.error("Live Monitoring error:", error);

        networkGraph.textContent =
            "Unable to load the communication network. Check the backend.";

        explorerTable.innerHTML = `
            <tr>
                <td colspan="8">Unable to load communications.</td>
            </tr>
        `;

    }

    finally {

        refreshExplorerButton.textContent = "↻ Refresh";
        refreshExplorerButton.disabled = false;

    }

}


// Populate sender and receiver filters
function populateExplorerFilters() {

    senderFilter.innerHTML = '<option value="all">All senders</option>';
    receiverFilter.innerHTML = '<option value="all">All receivers</option>';

    explorerAgents.forEach(agent => {

        const senderOption = document.createElement("option");
        senderOption.value = agent.agent_id;
        senderOption.textContent = agent.agent_id;
        senderFilter.appendChild(senderOption);

        const receiverOption = document.createElement("option");
        receiverOption.value = agent.agent_id;
        receiverOption.textContent = agent.agent_id;
        receiverFilter.appendChild(receiverOption);

    });

    document.getElementById("connected-agents-count").textContent =
        `${explorerAgents.length} registered agents connected`;

}


// Apply filters to graph and communication table
function applyExplorerFilters() {

    const senderValue = senderFilter.value;
    const receiverValue = receiverFilter.value;
    const decisionValue = decisionFilter.value;
    const searchValue = interactionFilter.value.trim().toLowerCase();

    const filteredLogs = explorerLogs.filter(log => {

        const matchesSender =
            senderValue === "all" || log.sender_agent === senderValue;

        const matchesReceiver =
            receiverValue === "all" || log.receiver_agent === receiverValue;

        const matchesDecision =
            decisionValue === "all" || log.decision === decisionValue;

        const matchesSearch =
            searchValue === "" ||
            String(log.id).includes(searchValue);

        return matchesSender &&
               matchesReceiver &&
               matchesDecision &&
               matchesSearch;

    });

    displayExplorerInteractions(filteredLogs);
    displayCommunicationGraph(filteredLogs);

}


// Display communication activity
function displayExplorerInteractions(logs) {

    explorerTable.innerHTML = "";

    if (logs.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 8;
        cell.textContent = "No matching communications found.";

        row.appendChild(cell);
        explorerTable.appendChild(row);

        return;
    }

    logs.forEach(log => {

        const row = document.createElement("tr");

        // Store interaction ID for interaction identification
        row.dataset.interactionId = String(log.id);

        row.appendChild(createCell(`#${log.id}`));
        row.appendChild(createCell(log.sender_agent));
        row.appendChild(createCell(log.receiver_agent));
        row.appendChild(createCell(log.action));
        row.appendChild(createCell(log.resource));
        row.appendChild(createCell(formatTimestamp(log.timestamp)));

        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className = `communication-status ${log.decision}`;
        status.textContent = log.decision;

        statusCell.appendChild(status);
        row.appendChild(statusCell);

        const detailsCell = document.createElement("td");
        const detailsButton = document.createElement("button");

        detailsButton.textContent = "View Details";
        detailsButton.className = "view-details-button";

        // Live Monitoring View Details opens Interaction Details
        detailsButton.addEventListener("click", function() {
            showInteractionDetails(log);
        });

        detailsCell.appendChild(detailsButton);
        row.appendChild(detailsCell);

        explorerTable.appendChild(row);

    });

}



// Display the agent communication graph
function displayCommunicationGraph(logs) {

    networkGraph.innerHTML = "";

    if (explorerAgents.length === 0) {
        networkGraph.textContent = "No registered agents available.";
        return;
    }

    const width = 900;
    const height = 430;

    const positions = {};

    // Position the agents
    explorerAgents.forEach((agent, index) => {

        let x;
        let y;

        if (explorerAgents.length === 1) {
            x = width / 2;
            y = height / 2;
        }

        else if (explorerAgents.length === 2) {
            x = index === 0 ? 230 : 670;
            y = height / 2;
        }

        else {
            const angle =
                (2 * Math.PI * index / explorerAgents.length) -
                Math.PI / 2;

            x = width / 2 + 280 * Math.cos(angle);
            y = height / 2 + 145 * Math.sin(angle);
        }

        positions[agent.agent_id] = { x, y };

    });

    // Get the latest interaction between each pair of agents
   
const latestConnections = new Map();

logs.forEach(log => {

    if (
        positions[log.sender_agent] &&
        positions[log.receiver_agent]
    ) {

        const decision = ["ALLOW", "BLOCK", "HOLD"].includes(log.decision)
            ? log.decision
            : "HOLD";

        // Keep a separate connection for each decision and direction
        const key = `${log.sender_agent}->${log.receiver_agent}-${decision}`;

        if (
            !latestConnections.has(key) ||
            Number(log.id) > Number(latestConnections.get(key).id)
        ) {
            latestConnections.set(key, log);
        }

    }

});


    let graphHTML = `
    <svg viewBox="0 0 ${width} ${height}"
         xmlns="http://www.w3.org/2000/svg">

        <defs>

            <!-- Dotted graph background -->
            <pattern id="graph-dots"
                     x="0" y="0"
                     width="20" height="20"
                     patternUnits="userSpaceOnUse">

                <circle cx="2" cy="2" r="1.2"
                        fill="#dce2eb"/>

            </pattern>

            <!-- Arrow colours -->
            <marker id="arrow-ALLOW"
                    markerWidth="10"
                    markerHeight="10"
                    refX="8" refY="5"
                    orient="auto"
                    markerUnits="userSpaceOnUse">

                <path d="M0 0 L10 5 L0 10 Z"
                      fill="#20a17d"/>

            </marker>

            <marker id="arrow-BLOCK"
                    markerWidth="10"
                    markerHeight="10"
                    refX="8" refY="5"
                    orient="auto"
                    markerUnits="userSpaceOnUse">

                <path d="M0 0 L10 5 L0 10 Z"
                      fill="#dc5555"/>

            </marker>

            <marker id="arrow-HOLD"
                    markerWidth="10"
                    markerHeight="10"
                    refX="8" refY="5"
                    orient="auto"
                    markerUnits="userSpaceOnUse">

                <path d="M0 0 L10 5 L0 10 Z"
                      fill="#e4a63c"/>

            </marker>

        </defs>

        <!-- Background -->
        <rect width="${width}"
              height="${height}"
              fill="#f8fafc"/>

        <rect width="${width}"
              height="${height}"
              fill="url(#graph-dots)"/>

    `;

    // Draw communication arrows
   
   
    // Draw straight communication arrows with separate lanes
    latestConnections.forEach(log => {

        const sender = positions[log.sender_agent];
        const receiver = positions[log.receiver_agent];

        const dx = receiver.x - sender.x;
        const dy = receiver.y - sender.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) return;

        const unitX = dx / distance;
        const unitY = dy / distance;

        const decision = ["ALLOW", "BLOCK", "HOLD"].includes(log.decision)
            ? log.decision
            : "HOLD";

        // Separate the two communication directions
        const firstAgent = explorerAgents[0].agent_id;

        const directionOffset =
    log.sender_agent === firstAgent ? -21 : 21;

        // Give each decision a separate lane
        const decisionOffset = {
           BLOCK: -7,
           ALLOW: 20,
           HOLD: 7
        }[decision];
        const lineOffset = directionOffset + decisionOffset;

        // Calculate arrow positions
        const x1 = sender.x + unitX * 73;
        const y1 = sender.y + unitY * 73 + lineOffset;

        const x2 = receiver.x - unitX * 73;
        const y2 = receiver.y - unitY * 73 + lineOffset;

        const colour = {
            BLOCK: "#dc5555",
            ALLOW:"#20a17d",
            HOLD: "#e4a63c"
        }[decision];

        const dash =
            decision === "ALLOW" ? "" : "stroke-dasharray: 12 10;";

        graphHTML += `
            <path
                d="M ${x1} ${y1} L ${x2} ${y2}"
                fill="none"
                stroke="${colour}"
                stroke-width="3"
                stroke-linecap="round"
                style="${dash}"
                marker-end="url(#arrow-${decision})"
            />
        `;

    });



    // Draw agent cards
    explorerAgents.forEach(agent => {

        const position = positions[agent.agent_id];

        const communicationCount = logs.filter(
            log =>
                log.sender_agent === agent.agent_id ||
                log.receiver_agent === agent.agent_id
        ).length;

        const selected =
            selectedAgentId === agent.agent_id;

        const initial = agent.agent_id.charAt(0).toUpperCase();

        graphHTML += `
            <g class="graph-node ${selected ? "selected" : ""}"
               data-agent="${escapeHTML(agent.agent_id)}"
               style="cursor:pointer;">

                <!-- Agent card -->
                <rect
                    x="${position.x - 73}"
                    y="${position.y - 54}"
                    width="146"
                    height="108"
                    rx="15"
                    fill="#ffffff"
                    stroke="${selected ? "#8061d5" : "#e0e5ec"}"
                    stroke-width="${selected ? 2.5 : 1.5}"
                />

                <!-- Agent icon background -->
                <rect
                    x="${position.x - 18}"
                    y="${position.y - 40}"
                    width="36"
                    height="36"
                    rx="10"
                    fill="${selected ? "#eee9fc" : "#f0edfc"}"
                />

                <!-- Agent initial -->
                <text
                    x="${position.x}"
                    y="${position.y - 17}"
                    text-anchor="middle"
                    font-size="14"
                    font-weight="700"
                    fill="#8061d5"
                >${escapeHTML(initial)}</text>

                <!-- Agent name -->
                <text
                    x="${position.x}"
                    y="${position.y + 10}"
                    text-anchor="middle"
                    font-size="13"
                    font-weight="700"
                    fill="#26364a"
                >${escapeHTML(agent.agent_id)}</text>

                <!-- Communication count -->
                <text
                    x="${position.x}"
                    y="${position.y + 32}"
                    text-anchor="middle"
                    font-size="10"
                    fill="#8993a2"
                >${communicationCount} communications</text>


            </g>
        `;

    });

    graphHTML += "</svg>";

    networkGraph.innerHTML = graphHTML;

    // Allow users to select agents
    networkGraph.querySelectorAll(".graph-node").forEach(node => {

        node.addEventListener("click", function() {

            selectedAgentId = this.dataset.agent;

            displayCommunicationGraph(logs);
            displaySelectedAgent();

        });

    });

    displaySelectedAgent();

}


// Display information about the selected agent
function displaySelectedAgent() {

    const agent = explorerAgents.find(
        item => item.agent_id === selectedAgentId
    );

    if (!agent) {
        selectedAgentDetails.textContent = "Select an agent to view details.";
        return;
    }

    const agentLogs = explorerLogs.filter(
        log =>
            log.sender_agent === agent.agent_id ||
            log.receiver_agent === agent.agent_id
    );

    const relatedAgents = [
        ...new Set(
            agentLogs.map(log =>
                log.sender_agent === agent.agent_id
                    ? log.receiver_agent
                    : log.sender_agent
            )
        )
    ];

    selectedAgentDetails.innerHTML = `
        <div class="agent-detail-icon">
            ${escapeHTML(agent.agent_id.charAt(0))}
        </div>

        <h3>${escapeHTML(agent.agent_id)}</h3>

        <p>Registered AI Agent</p>

        <p>${escapeHTML(agent.status.toUpperCase())}</p>

        <div class="agent-detail-stats">

            <div class="agent-detail-stat">
                <strong>${agentLogs.length}</strong>
                <span>Communications</span>
            </div>

            <div class="agent-detail-stat">
                <strong>${relatedAgents.length}</strong>
                <span>Related agents</span>
            </div>

        </div>

        <h4 class="related-agent-heading">RELATED AGENTS</h4>

        <div id="related-agents-list"></div>
    `;

    const relatedList = document.getElementById("related-agents-list");

    relatedAgents.forEach(agentId => {

        const relatedAgent = explorerAgents.find(
            item => item.agent_id === agentId
        );

        if (!relatedAgent) return;

        const item = document.createElement("div");
        item.className = "related-agent";

        const name = document.createElement("strong");
        name.textContent = relatedAgent.agent_id;

        const status = document.createElement("span");
        status.textContent = relatedAgent.status;

        item.appendChild(name);
        item.appendChild(status);

        relatedList.appendChild(item);

    });

}


// Switch between pages
function showPage(page) {

    // Hide all pages first
    explorerPage.style.display = "none";
    detailsPage.style.display = "none";

    // Remove all active navigation highlights
    navigationLinks.forEach(link => {
        link.classList.remove("active");
    });

    // Open Live Monitoring
    if (page === "explorer") {
        explorerPage.style.display = "block";
        explorerNavLink.classList.add("active");
        loadExplorer();
    }
}


// Live Monitoring navigation
explorerNavLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("explorer");
});


// Back to Live Monitoring from Interaction Details
backButton.addEventListener("click", function() {
    showPage("explorer");
});


// Live Monitoring refresh button
refreshExplorerButton.addEventListener("click", loadExplorer);


// Live Monitoring filters
senderFilter.addEventListener("change", applyExplorerFilters);
receiverFilter.addEventListener("change", applyExplorerFilters);
decisionFilter.addEventListener("change", applyExplorerFilters);
interactionFilter.addEventListener("input", applyExplorerFilters);


// Open Live Monitoring when application starts
showPage("explorer");

// Admin profile dropdown
const profileButton = document.getElementById("admin-profile-button");
const adminDropdown = document.getElementById("admin-dropdown");

profileButton.addEventListener("click", function(event) {
    event.stopPropagation();
    adminDropdown.classList.toggle("show");
});

document.addEventListener("click", function(event) {
    if (!event.target.closest(".admin-profile-wrapper")) {
        adminDropdown.classList.remove("show");
    }
});

// Close dropdown when Escape is pressed
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        adminDropdown.classList.remove("show");
    }
});


