
/* =========================================
   SYNEX - SECURITY POLICIES
========================================= */

let policies = [
    {
        id: "POL-COM-01",
        category: "communication",
        source: "Researcher",
        target: "Planner",
        action: "Allow",
        enabled: true
    },
    {
        id: "POL-COM-02",
        category: "communication",
        source: "Executor",
        target: "External Agent",
        action: "Block",
        enabled: true
    },
    {
        id: "POL-RES-01",
        category: "resource",
        source: "Researcher",
        target: "Secure Archive",
        action: "Monitor",
        enabled: true
    },
    {
        id: "POL-RES-02",
        category: "resource",
        source: "Planner",
        target: "Protected Database",
        action: "Allow",
        enabled: true
    },
    {
        id: "POL-SEN-01",
        category: "sensitive",
        source: "Personal Information",
        target: "Sensitive Data",
        action: "Block",
        enabled: true
    },
    {
        id: "POL-SEN-02",
        category: "sensitive",
        source: "Financial Information",
        target: "Financial Data",
        action: "Monitor",
        enabled: false
    }
];

let selectedPolicyId = null;


/* =========================================
   HELPER FUNCTIONS
========================================= */

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function openModal(id) {
    getElement(id).classList.add("open");
}

function closeModal(id) {
    getElement(id).classList.remove("open");
}


/* =========================================
   DISPLAY POLICIES
========================================= */

function displayPolicies() {

    const categories = {
        communication: "communicationPolicies",
        resource: "resourcePolicies",
        sensitive: "sensitivePolicies"
    };

    Object.keys(categories).forEach(category => {

        const container = getElement(categories[category]);

        const categoryPolicies = policies.filter(
            policy => policy.category === category
        );

        container.innerHTML = categoryPolicies.map(policy => {

            const statusClass = policy.enabled
                ? "enabled"
                : "disabled";

            const statusText = policy.enabled
                ? "Enabled"
                : "Disabled";

            const actionClass = policy.action.toLowerCase();

            return `
                <tr>

                    <td><strong>${escapeHTML(policy.id)}</strong></td>

                    <td>${escapeHTML(policy.source)}</td>

                    <td>${escapeHTML(policy.target)}</td>

                    <td>
                        <span class="policy-action ${actionClass}">
                            ${escapeHTML(policy.action)}
                        </span>
                    </td>

                    <td>
                        <span class="policy-status ${statusClass}">
                            ${statusText}
                        </span>
                    </td>

                    <td>
                        <div class="policy-buttons">

                            <button
                                type="button"
                                data-action="edit"
                                data-id="${escapeHTML(policy.id)}">
                                View / Edit
                            </button>

                            <button
                                type="button"
                                class="disable-policy"
                                data-action="disable"
                                data-id="${escapeHTML(policy.id)}">
                                ${policy.enabled ? "Disable" : "Enable"}
                            </button>

                    

                        </div>
                    </td>

                </tr>
            `;

        }).join("");

    });

}


/* =========================================
   CREATE POLICY
========================================= */

document.querySelectorAll("[data-create]").forEach(button => {

    button.addEventListener("click", () => {

        getElement("policyForm").reset();

        getElement("policyCategory").value =
            button.dataset.create;

        getElement("originalPolicyId").value = "";

        getElement("policyModalTitle").textContent =
            "Create policy";

        openModal("policyModal");

    });

});


/* =========================================
   EDIT POLICY
========================================= */

function editPolicy(policyId) {

    const policy = policies.find(
        item => item.id === policyId
    );

    if (!policy) return;

    getElement("policyCategory").value = policy.category;

    getElement("originalPolicyId").value = policy.id;

    getElement("policyId").value = policy.id;

    getElement("policySource").value = policy.source;

    getElement("policyTarget").value = policy.target;

    getElement("policyAction").value = policy.action;

    getElement("policyModalTitle").textContent =
        "Edit " + policy.id;

    openModal("policyModal");

}


/* =========================================
   SAVE POLICY
========================================= */

getElement("policyForm").addEventListener("submit", event => {

    event.preventDefault();

    const category = getElement("policyCategory").value;

    const originalId = getElement("originalPolicyId").value;

    const policyId = getElement("policyId").value.trim();

    const source = getElement("policySource").value.trim();

    const target = getElement("policyTarget").value.trim();

    const action = getElement("policyAction").value;

    if (!policyId || !source || !target) {
        alert("Please fill in all required fields.");
        return;
    }

    const duplicate = policies.some(policy =>
        policy.id === policyId && policy.id !== originalId
    );

    if (duplicate) {
        alert("This policy ID already exists.");
        return;
    }

    if (originalId) {

        const policy = policies.find(
            item => item.id === originalId
        );

        if (!policy) return;

        policy.id = policyId;
        policy.source = source;
        policy.target = target;
        policy.action = action;

    } else {

        policies.push({
            id: policyId,
            category,
            source,
            target,
            action,
            enabled: true
        });

    }

    closeModal("policyModal");

    displayPolicies();

    alert(originalId
        ? "Policy updated successfully!"
        : "Policy created successfully!");

});


/* =========================================
   VIEW POLICY
========================================= */

function viewPolicy(policyId) {

    const policy = policies.find(
        item => item.id === policyId
    );

    if (!policy) return;

    alert(
        "POLICY DETAILS\n\n" +
        "Policy ID: " + policy.id + "\n" +
        "Category: " + policy.category + "\n" +
        "Source: " + policy.source + "\n" +
        "Target: " + policy.target + "\n" +
        "Action: " + policy.action + "\n" +
        "Status: " + (policy.enabled ? "Enabled" : "Disabled")
    );

}


/* =========================================
   ENABLE / DISABLE POLICY
========================================= */

function requestPolicyChange(policyId) {

    const policy = policies.find(
        item => item.id === policyId
    );

    if (!policy) return;

    selectedPolicyId = policyId;

    if (!policy.enabled) {

        policy.enabled = true;

        displayPolicies();

        alert("Policy enabled successfully!");

        return;

    }

    getElement("disableTitle").textContent =
        "Disable " + policy.id + "?";

    openModal("disablePolicyModal");

}


/* CONFIRM DISABLE */

getElement("confirmDisable").addEventListener("click", () => {

    const policy = policies.find(
        item => item.id === selectedPolicyId
    );

    if (!policy) return;

    policy.enabled = false;

    closeModal("disablePolicyModal");

    displayPolicies();

    selectedPolicyId = null;

    alert("Policy disabled successfully!");

});


/* =========================================
   TABLE ACTIONS
========================================= */

document.querySelectorAll(".policy-table tbody").forEach(table => {

    table.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const policyId = button.dataset.id;

        if (button.dataset.action === "edit") {
            editPolicy(policyId);
        }

        if (button.dataset.action === "disable") {
            requestPolicyChange(policyId);
        }

    });

});


/* =========================================
   CLOSE MODALS
========================================= */

getElement("closePolicyModal").addEventListener("click", () => {
    closeModal("policyModal");
});

getElement("cancelPolicy").addEventListener("click", () => {
    closeModal("policyModal");
});

getElement("closeDisableModal").addEventListener("click", () => {
    closeModal("disablePolicyModal");
});

getElement("cancelDisable").addEventListener("click", () => {
    closeModal("disablePolicyModal");
});

document.querySelectorAll(".modal").forEach(modal => {

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            modal.classList.remove("open");
        }

    });

});


/* =========================================
   INITIALIZE
========================================= */

displayPolicies();
