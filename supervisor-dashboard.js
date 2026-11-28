const SUPABASE_URL = "https://cfnblxsmgattidymaqjb.supabase.co";
const SUPABASE_KEY = "sb_publishable_zkZUJJa7hj8tWd8tPRxJUA_iJVk_TgG";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
            storageKey: "supervisor_auth"
        }
    }
);

// Overview Dashboard



function updateOverviewDashboard(tickets) {

    const statusCounts = {
        "Unassigned": 0,
        "Pending": 0,
        "Assigned": 0,
        "In Progress": 0,
        "Resolved": 0,
        "Closed": 0
    };

    const priorityCounts = {
        "High": 0,
        "Medium": 0,
        "Low": 0
    };

    tickets.forEach(function (ticket) {

        // Count ticket statuses
        const status = ticket.status?.trim();

        if (statusCounts[status] !== undefined) {
            statusCounts[status]++;
        }

        // Count ticket priorities
        const priority = ticket.priority?.trim();

        if (priorityCounts[priority] !== undefined) {
            priorityCounts[priority]++;
        }

    });

    // Update Total Tickets
    document.getElementById("total-tickets").textContent =
        tickets.length;

    // Update Ticket Summary
    document.getElementById("unassigned-count").textContent =
        statusCounts["Unassigned"];

    document.getElementById("pending-count").textContent =
        statusCounts["Pending"];

    document.getElementById("assigned-count").textContent =
        statusCounts["Assigned"];

    document.getElementById("in-progress-count").textContent =
        statusCounts["In Progress"];

    document.getElementById("resolved-count").textContent =
        statusCounts["Resolved"];

    document.getElementById("closed-count").textContent =
        statusCounts["Closed"];

    // Update Ticket Priority
    document.getElementById("high-priority-count").textContent =
        priorityCounts["High"];

    document.getElementById("medium-priority-count").textContent =
        priorityCounts["Medium"];

    document.getElementById("low-priority-count").textContent =
        priorityCounts["Low"];

}

// Assignment Window

const assignmentFormContainer =
    document.getElementById("assignment-form-container");

const assignmentForm =
    document.getElementById("assignment-form");

const assignmentSubmitButton =
    assignmentForm.querySelector('button[type="submit"]');

const addAssignmentButton =
    document.getElementById("add-assignment-button");

const editAssignmentButton =
    document.getElementById("edit-assignment-button");

const closeAssignmentFormButton =
    document.getElementById("close-assignment-form");

const cancelAssignmentButton =
    document.getElementById("cancel-assignment");

let currentAssignmentTicketId = null;
let assignmentMode = "add";

// Assignment 24-Hour Time Picker

const assignmentFinishTimeInput =
    document.getElementById("assignment-finish-time");

const assignmentTimePicker =
    document.getElementById("assignment-time-picker");

const assignmentHourOptions =
    document.getElementById("assignment-hour-options");

const assignmentMinuteOptions =
    document.getElementById("assignment-minute-options");

let assignmentSelectedHour = null;
let assignmentSelectedMinute = null;

let assignmentHourPicked = false;
let assignmentMinutePicked = false;


// Generate hours: 00–23

for (let i = 0; i < 24; i++) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = String(i).padStart(2, "0");

    button.addEventListener("click", function () {

    assignmentSelectedHour = i;
    assignmentHourPicked = true;

    assignmentHourOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.remove("selected");
    });

    button.classList.add("selected");

    updateAssignmentTime();

});

    assignmentHourOptions.appendChild(button);
}


// Generate minutes: 00–59

for (let i = 0; i < 60; i++) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = String(i).padStart(2, "0");

    button.addEventListener("click", function () {

    assignmentSelectedMinute = i;
    assignmentMinutePicked = true;

    assignmentMinuteOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.remove("selected");
    });

    button.classList.add("selected");

    updateAssignmentTime();

});

    assignmentMinuteOptions.appendChild(button);
}


// Open time picker

assignmentFinishTimeInput.addEventListener("click", function () {

    const currentTime = assignmentFinishTimeInput.value;

    if (currentTime) {

        const [hour, minute] = currentTime.split(":").map(Number);

        assignmentSelectedHour = hour;
        assignmentSelectedMinute = minute;

        assignmentHourPicked = true;
        assignmentMinutePicked = true;

    } else {

        assignmentSelectedHour = null;
        assignmentSelectedMinute = null;

        assignmentHourPicked = false;
        assignmentMinutePicked = false;

    }

    assignmentHourOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.toggle(
            "selected",
            Number(btn.textContent) === assignmentSelectedHour
        );
    });

    assignmentMinuteOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.toggle(
            "selected",
            Number(btn.textContent) === assignmentSelectedMinute
        );
    });

    assignmentTimePicker.hidden = false;

});
// Update selected time

function updateAssignmentTime() {

    if (
        assignmentSelectedHour !== null &&
        assignmentSelectedMinute !== null &&
        assignmentHourPicked &&
        assignmentMinutePicked
    ) {

        assignmentFinishTimeInput.value =
            String(assignmentSelectedHour).padStart(2, "0") + ":" +
            String(assignmentSelectedMinute).padStart(2, "0");

        assignmentTimePicker.hidden = true;

    }

}


// Close picker when clicking outside

document.addEventListener("click", function (event) {

    if (
        !assignmentTimePicker.contains(event.target) &&
        event.target !== assignmentFinishTimeInput
    ) {

        assignmentTimePicker.hidden = true;

    }

});


// Open Assign Window

addAssignmentButton.addEventListener("click", function () {

    currentAssignmentTicketId =
        document.getElementById("detail-ticket-id").dataset.ticketId;

    assignmentMode = "add";

    assignmentIsEditMode = false;

    assignmentSubmitButton.textContent = "Confirm";

    assignmentForm.reset();

    document.getElementById("assignment-form-message").textContent = "";

    assignmentFormContainer.hidden = false;
    ticketDetailsContainer.hidden = true;

});


// Open Edit Window

editAssignmentButton.addEventListener("click", async function () {

    currentAssignmentTicketId =
        document.getElementById("detail-ticket-id").dataset.ticketId;

    assignmentMode = "edit";

    assignmentIsEditMode = true;

    assignmentSubmitButton.textContent = "Save";

  

    const { data, error } = await supabaseClient
        .from("maintenance_assignments")
        .select("*")
        .eq("ticket_id", currentAssignmentTicketId)
        .maybeSingle();

    if (error) {
        alert("Failed to load assignment: " + error.message);
        return;
    }

    if (!data) {
        alert("No assignment record exists for this ticket yet.");
        return;
    }

    document.getElementById("assignment-technician").value =
        data.assigned_to;

   document.getElementById("assignment-start").value =
    formatAssignmentDate(data.start_date);

document.getElementById("assignment-end").value =
    formatAssignmentDate(data.end_date);

    document.getElementById("assignment-finish-time").value =
    data.expected_finish_time
        ? data.expected_finish_time.slice(0, 5)
        : "";

    document.getElementById("assignment-form-message").textContent = "";

    assignmentFormContainer.hidden = false;
    ticketDetailsContainer.hidden = true;

});




// Close Assign Window

function closeAssignmentWindow() {

    assignmentFormContainer.hidden = true;
    ticketDetailsContainer.hidden = false;

    assignmentForm.reset();

    assignmentSelectedHour = null;
    assignmentSelectedMinute = null;

    assignmentHourPicked = false;
    assignmentMinutePicked = false;

    assignmentHourOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.remove("selected");
    });

    assignmentMinuteOptions.querySelectorAll("button").forEach(btn => {
        btn.classList.remove("selected");
    });

    assignmentTimePicker.hidden = true;

}

closeAssignmentFormButton.addEventListener(
    "click",
    closeAssignmentWindow
);

cancelAssignmentButton.addEventListener(
    "click",
    closeAssignmentWindow
);


// Save Assignment

assignmentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const assignedTo =
        document.getElementById("assignment-technician").value.trim();

   const startDateDisplay =
    document.getElementById("assignment-start").value;

const endDateDisplay =
    document.getElementById("assignment-end").value;

// Convert DD/MM/YYYY to YYYY-MM-DD before saving
const startDate = convertDisplayDateToISO(startDateDisplay);
const endDate = convertDisplayDateToISO(endDateDisplay);

    const expectedFinishTime =
        document.getElementById("assignment-finish-time").value;

    const message =
        document.getElementById("assignment-form-message");

    if (!currentAssignmentTicketId) {
        alert("Ticket ID is missing.");
        return;
    }

   if (!startDate || !endDate) {
    alert("Please select valid Start Date and End Date.");
    return;
}

if (endDate < startDate) {
    alert("End Date cannot be earlier than Start Date.");
    return;
}



    message.textContent = "Saving assignment...";


    let result;

    const assignmentData = {
        ticket_id: currentAssignmentTicketId,
        assigned_to: assignedTo,
        start_date: startDate,
        end_date: endDate,
        expected_finish_time: expectedFinishTime
    };

    if (assignmentMode === "add") {

        result = await supabaseClient
            .from("maintenance_assignments")
            .insert([assignmentData]);

    } else {

        result = await supabaseClient
            .from("maintenance_assignments")
            .update(assignmentData)
            .eq("ticket_id", currentAssignmentTicketId);

    }

    if (result.error) {
        console.error("Assignment save error:", result.error);
        message.textContent = "Failed to save assignment.";
        return;
    }

    const updatedStatus =
    await updateTicketStatusAfterAssignment(currentAssignmentTicketId);

if (updatedStatus !== null) {

    displayTicketStatus(updatedStatus);

}

alert("Assignment saved successfully!");

assignmentFormContainer.hidden = true;
ticketDetailsContainer.hidden = false;

assignmentForm.reset();

await loadAssignmentDetails(currentAssignmentTicketId);

await loadTickets();

});

// Format Date to DD/MM/YYYY

function formatAssignmentDate(dateString) {

    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;

}


// Load Assignment Details

async function loadAssignmentDetails(ticketId) {

    const { data, error } = await supabaseClient
        .from("maintenance_assignments")
        .select("assigned_to, start_date, end_date, expected_finish_time")
        .eq("ticket_id", ticketId)
        .maybeSingle();

    if (error) {
        console.error("Error loading assignment:", error.message);
    }

    // Display assignment information

    document.getElementById("assignment-assigned-to").textContent =
        data ? data.assigned_to : "Not assigned";

    document.getElementById("assignment-start-date").textContent =
        data && data.start_date
            ? new Date(data.start_date + "T00:00:00").toLocaleDateString("en-GB")
            : "-";

    document.getElementById("assignment-end-date").textContent =
        data && data.end_date
            ? new Date(data.end_date + "T00:00:00").toLocaleDateString("en-GB")
            : "-";

    document.getElementById("assignment-expected-finish-time").textContent =
        data && data.expected_finish_time
            ? data.expected_finish_time.substring(0, 5)
            : "-";

}

/*20-10-2026*/
const logoutButton = document.getElementById("logout-button");

logoutButton.addEventListener("click", function () {
    alert("Logout click detected!");
    window.location.href = "./supervisor-login.html";
});

/*20-10-2026*/



/*20-10-2026*/

window.signOutEverywhere = async function () {
    const { error } = await supabaseClient.auth.signOut({
        scope: "global"
    });

    if (error) {
        console.error("Sign-out failed:", error.message);
    } else {
        window.location.replace("supervisor-login.html");
    }
};

/*20-10-2026*/


supabaseClient.auth.getSession().then(function (result) {
    console.log("Current session:", result.data.session);
    console.log("Session error:", result.error);
});

/*19-10-2026*/

const createTicketButton = document.getElementById("create-ticket-button");
const ticketFormContainer = document.getElementById("ticket-form-container");
const ticketForm = document.getElementById("ticket-form");
const cancelTicketButton = document.getElementById("cancel-ticket-button");

/*19-10-2026*/

ticketForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const roomNumber = document.getElementById("room-number").value.trim();
    const problem = document.getElementById("problem").value.trim();
    const priority = document.getElementById("priority").value;
    const message = document.getElementById("ticket-form-message");

    message.textContent = "Saving ticket...";

    const { data, error } = await supabaseClient
        .from("maintenance_tickets")
       .insert([
    {
            room_number: roomNumber,
            problem: problem,
            priority: priority,
            status: "Unassigned",
            acknowledged: false
        }
    ])
        .select();

    if (error) {
        console.error("Error saving ticket:", error.message);
        message.textContent = "Failed to save ticket. Please try again.";
        return;
    }


/*19/10/2026*/

    message.textContent = "Ticket saved successfully!";
console.log("Saved ticket:", data);

ticketForm.reset();
await loadTickets();

/*19/10/2026*/

});





    // Current selected ticket section
let currentTicketFilter = "Maintenance Records";


async function loadTickets(syncStatuses = true) {

    const { data, error } = await supabaseClient
        .from("maintenance_tickets")
        .select("*")
        .order("created_at", { ascending: false });

   console.log("Maintenance Tickets Data:", data);
console.log("Maintenance Tickets Error:", error);
console.log("Current User:", await supabaseClient.auth.getUser());

if (error) {
    console.error("Error loading tickets:", error);
    return;
}

console.log("Number of tickets retrieved:", data.length);

// Update Overview Dashboard
updateOverviewDashboard(data);


    // Filter tickets according to the selected section

    function filterTickets() {

        if (
            currentTicketFilter === "Maintenance Records" ||
            currentTicketFilter === "Case Library"
        ) {
            return data;
        }

        const statusMapping = {
            "Unassigned Tickets": "Unassigned",
            "Pending Tickets": "Pending",
            "Assigned Tickets": "Assigned",
            "In Progress": "In Progress",
            "Resolved": "Resolved",
            "Closed": "Closed"
        };

        const targetStatus = statusMapping[currentTicketFilter];

        return data.filter(function (ticket) {

            return targetStatus &&
                ticket.status.toLowerCase() ===
                targetStatus.toLowerCase();

        });

    }


    // Display filtered tickets

    function displayTickets(filteredTickets) {

        const ticketList = document.getElementById("ticket-list");

        ticketList.innerHTML = "";

        if (filteredTickets.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No maintenance tickets found.";

            row.appendChild(cell);
            ticketList.appendChild(row);

            return;
        }


        filteredTickets.forEach(function (ticket) {

            const row = document.createElement("tr");

            const values = [
                ticket.id,
                ticket.room_number,
                ticket.problem,
                ticket.priority,
                ticket.status
            ];

            values.forEach(function (value, index) {

            const cell = document.createElement("td");

            // Apply colour to Priority and Status words only
if (index === 3 || index === 4) {

    const label = document.createElement("span");

    label.textContent = value;

            if (index === 3) {

                const priorityClass = {
                    "High": "priority-high",
                    "Medium": "priority-medium",
                    "Low": "priority-low"
                };

                label.classList.add(priorityClass[value]);

            } else {

                const statusClass = {
                    "Unassigned": "status-unassigned",
                    "Pending": "status-pending",
                    "Assigned": "status-assigned",
                    "In Progress": "status-in-progress",
                    "Resolved": "status-resolved",
                    "Closed": "status-closed"
                };

                label.classList.add(statusClass[value]);

            }

            cell.appendChild(label);

        } else {

            cell.textContent = value;

        }

            row.appendChild(cell);

        });

            // View button

            const viewCell = document.createElement("td");
            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.className = "view-button";
            viewButton.textContent = "Action";

            viewButton.addEventListener("click", function () {

                document.getElementById("detail-ticket-id").dataset.ticketId =
                    ticket.id;

                document.getElementById("detail-ticket-id").textContent =
                    ticket.id;

                document.getElementById("detail-room").textContent =
                    ticket.room_number;

                document.getElementById("detail-subject").textContent =
                    ticket.problem;

                const detailPriority = document.getElementById("detail-priority");

                detailPriority.textContent = ticket.priority;

                detailPriority.className = "";

                const priorityClass = {
                    "High": "priority-high",
                    "Medium": "priority-medium",
                    "Low": "priority-low"
                };

detailPriority.classList.add(priorityClass[ticket.priority]);

                displayTicketStatus(ticket.status);

                updateTicketActionButtons(ticket.acknowledged);

                loadAssignmentDetails(ticket.id);

                document.getElementById("ticket-details-container").hidden =
                    false;

            });

            viewCell.appendChild(viewButton);
        row.appendChild(viewCell);

        // Delete button

        const deleteCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function () {

            const confirmDelete = window.confirm(
                "Deleting this maintenance ticket will also remove it from both the Supervisor Dashboard and Receptionist Dashboard.\n\nAre you sure you want to continue?"
            );

            if (!confirmDelete) {
                return;
            }

            const { data, error } = await supabaseClient
                .from("maintenance_tickets")
                .delete()
                .eq("id", ticket.id)
                .select("id")
                .maybeSingle();

            if (error) {
                console.error("Ticket deletion error:", error);
                alert("Failed to delete ticket: " + error.message);
                return;
            }

            if (!data) {
                alert("Ticket deletion failed. Please check your permissions.");
                return;
            }

            alert("Maintenance ticket deleted successfully.");

            // Close ticket details if this ticket is currently open

            const currentTicketId =
                document.getElementById("detail-ticket-id").dataset.ticketId;

            if (currentTicketId === ticket.id) {
                ticketDetailsContainer.hidden = true;
            }

            // Refresh ticket table

            await loadTickets();

        });

        deleteCell.appendChild(deleteButton);
        row.appendChild(deleteCell);

        ticketList.appendChild(row);

        });

    }


    // Display tickets immediately

    displayTickets(filterTickets());


    // Synchronize ticket statuses after 100 milliseconds

    if (syncStatuses) {

        setTimeout(async function () {

            await Promise.all(

                data.map(async function (ticket) {

                    const updatedStatus =
                        await updateTicketStatusAfterAssignment(ticket.id);

                    if (updatedStatus !== null) {
                        ticket.status = updatedStatus;
                    }

                })

            );

            // Refresh the displayed tickets after synchronization

            await loadTickets(false);

        }, 100);

    }

}


function displayTicketStatus(status) {

    const detailStatus = document.getElementById("detail-status");

    detailStatus.textContent = "";

    const statusClasses = {
        "Unassigned": "status-unassigned",
        "Pending": "status-pending",
        "Assigned": "status-assigned",
        "In Progress": "status-in-progress",
        "Resolved": "status-resolved",
        "Closed": "status-closed"
    };

    const statusText = document.createElement("span");

    statusText.textContent = status;

    if (statusClasses[status]) {
        statusText.classList.add(statusClasses[status]);
    }

    detailStatus.appendChild(statusText);
}

// Refresh tickets when the internet connection returns
window.addEventListener("online", function () {
    console.log("Internet connection restored. Refreshing tickets...");

    setTimeout(function () {
        loadTickets();
    }, 1000);
});

 // Determine the correct status using the three related tables

async function getTicketStatusFromRecords(ticketId) {

    // 1. Check Completion Record Form
    const { data: completionRecord, error: completionError } =
        await supabaseClient
            .from("completion_record_forms")
            .select("id")
            .eq("ticket_id", ticketId)
            .limit(1);

    if (completionError) {
        throw completionError;
    }

    if (completionRecord.length > 0) {
        return "Resolved";
    }


    // 2. Check Work Consent Form
    const { data: workConsent, error: workConsentError } =
        await supabaseClient
            .from("work_consent_forms")
            .select("id")
            .eq("ticket_id", ticketId)
            .limit(1);

    if (workConsentError) {
        throw workConsentError;
    }

    if (workConsent.length > 0) {
        return "In Progress";
    }


    // 3. Check Assignment
    const { data: assignment, error: assignmentError } =
        await supabaseClient
            .from("maintenance_assignments")
            .select("id")
            .eq("ticket_id", ticketId)
            .limit(1);

    if (assignmentError) {
        throw assignmentError;
    }

    if (assignment.length > 0) {
        return "Assigned";
    }


    // 4. No related records exist
    return "Pending";
}


// Update Ticket Status After Assignment

async function updateTicketStatusAfterAssignment(ticketId) {

    // Retrieve ticket information
    const { data: ticket, error: ticketError } =
        await supabaseClient
            .from("maintenance_tickets")
            .select("status, acknowledged")
            .eq("id", ticketId)
            .single();

    if (ticketError || !ticket) {
        console.error("Failed to retrieve ticket:", ticketError);
        return null;
    }


    // Preserve Closed status
    if (ticket.status === "Closed") {
        return "Closed";
    }


    // 1. Acknowledgement must happen first
    if (ticket.acknowledged !== true) {

        var updatedStatus = "Unassigned";

    } else {

        // 2. Check technician assignment
        const { data: assignment, error: assignmentError } =
            await supabaseClient
                .from("maintenance_assignments")
                .select("ticket_id")
                .eq("ticket_id", ticketId)
                .limit(1);

        if (assignmentError) {
            console.error("Assignment check failed:", assignmentError);
            return null;
        }


        if (!assignment || assignment.length === 0) {

            updatedStatus = "Pending";

        } else {

            // 3. Check Completion Record Form
            const { data: completionRecord, error: completionError } =
                await supabaseClient
                    .from("completion_record_forms")
                    .select("ticket_id")
                    .eq("ticket_id", ticketId)
                    .limit(1);

            if (completionError) {
                console.error("Completion Record check failed:", completionError);
                return null;
            }


            if (completionRecord && completionRecord.length > 0) {

                updatedStatus = "Resolved";

            } else {

                // 4. Check Work Consent Form
                const { data: workConsent, error: workConsentError } =
                    await supabaseClient
                        .from("work_consent_forms")
                        .select("ticket_id")
                        .eq("ticket_id", ticketId)
                        .limit(1);

                if (workConsentError) {
                    console.error("Work Consent check failed:", workConsentError);
                    return null;
                }


                if (workConsent && workConsent.length > 0) {

                    updatedStatus = "In Progress";

                } else {

                    updatedStatus = "Assigned";

                }
            }
        }
    }


    // Skip database update if status is already correct
    if (ticket.status === updatedStatus) {
        return updatedStatus;
    }


    // 5. Update ticket status
    const { error: updateError } =
        await supabaseClient
            .from("maintenance_tickets")
            .update({
                status: updatedStatus
            })
            .eq("id", ticketId);

    if (updateError) {
        console.error("Failed to update ticket status:", updateError);
        return null;
    }

    return updatedStatus;
}

/*20-10-2026*/


async function checkLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        window.location.replace("supervisor-login.html");
        return false;
    }

    const userId = data.session.user.id;

    const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("role, is_active")
        .eq("id", userId)
        .single();

    if (
        profileError ||
        !profile ||
        profile.role !== "supervisor" ||
        profile.is_active !== true
    ) {
        await supabaseClient.auth.signOut({ scope: "local" });
        window.location.replace("supervisor-login.html");
        return false;
    }

    console.log("Active supervisor account verified.");
    return true;
}

/*20-10-2026*/





createTicketButton.addEventListener("click", function () {
    console.log("Create Ticket button clicked!");

    ticketFormContainer.hidden = false;

    console.log("Form hidden:", ticketFormContainer.hidden);
});



cancelTicketButton.addEventListener("click", function () {
    ticketFormContainer.hidden = true;
    ticketForm.reset();
});


async function testSupabaseConnection() {
    const { data, error } = await supabaseClient
        .from("maintenance_tickets")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Supabase connection test failed:", error.message);
    } else {
        console.log("Supabase connection successful!");
        console.log(data);
    }
}

testSupabaseConnection();




const sidebar = document.getElementById("sidebar");
const hamburgerButton = document.getElementById("hamburger-button");

hamburgerButton.addEventListener("click", function () {
    sidebar.classList.toggle("expanded");
});



// Automatically refresh tickets when returning to the supervisor dashboard

window.addEventListener("focus", function () {
    console.log("Manager dashboard focused. Refreshing tickets...");
    loadTickets();
});

document.addEventListener("visibilitychange", function () {

    if (!document.hidden) {
        console.log("Manager dashboard visible. Refreshing tickets...");
        loadTickets();
    }

});

// Supabase Realtime: Automatically refresh Maintenance Records

let supervisorRefreshTimer = null;

function scheduleManagerTicketRefresh() {

    clearTimeout(supervisorRefreshTimer);

    supervisorRefreshTimer = setTimeout(async function () {

        supervisorRefreshTimer = null;

        console.log("Realtime update detected.");

        // Refresh the currently open form first

        if (!workConsentFormContainer.hidden) {

            console.log("Refreshing open Work Consent Form...");

            viewWorkConsentButton.click();

        }

        else if (!completionRecordFormContainer.hidden) {

            console.log("Refreshing open Completion Record Form...");

            viewCompletionRecordButton.click();

        }

        // Refresh ticket table afterwards

        await loadTickets();

    }, 100);

}

// Refresh supervisor dashboard when internet connection returns
window.addEventListener("online", function () {
    console.log("Internet connection restored. Refreshing supervisor dashboard...");

    scheduleManagerTicketRefresh();
});


// Listen for changes in all four database tables

const supervisorRealtimeChannel = supabaseClient

    .channel("supervisor-dashboard-realtime")

    // 1. Maintenance Tickets
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "maintenance_tickets"
        },
        function (payload) {

            console.log("Maintenance Tickets changed:", payload);

            scheduleManagerTicketRefresh();

        }
    )

    // 2. Maintenance Assignments
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "maintenance_assignments"
        },
        function (payload) {

            console.log("Maintenance Assignments changed:", payload);

            scheduleManagerTicketRefresh();

        }
    )

    // 3. Work Consent Forms
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "work_consent_forms"
        },
        function (payload) {

            console.log("Work Consent Forms changed:", payload);

            scheduleManagerTicketRefresh();

        }
    )

    // 4. Completion Record Forms
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "completion_record_forms"
        },
        function (payload) {

            console.log("Completion Record Forms changed:", payload);

            scheduleManagerTicketRefresh();

        }
    )

    .subscribe(function (status) {
        console.log("Manager Realtime status:", status);

        if (status === "SUBSCRIBED") {
            console.log("Supabase Realtime connected. Refreshing supervisor dashboard...");

            scheduleManagerTicketRefresh();
        }
    });

const menuOptions = document.querySelectorAll(".menu-option");

const ticketPanel = document.getElementById("ticket-panel");

const overviewPanel = document.getElementById("overview-panel");

const panelTitle = document.getElementById("panel-title");

const ticketTableScroll =
    document.getElementById("ticket-table-scroll");


menuOptions.forEach(function (option) {

    option.addEventListener("click", async function (event) {

        event.preventDefault();

        // Update selected sidebar section
        menuOptions.forEach(function (item) {
            item.classList.remove("active");
        });

        option.classList.add("active");

        const selectedSection = option.dataset.title;

        // Open Overview Dashboard
        if (selectedSection === "Overview Dashboard") {

            overviewPanel.hidden = false;
            ticketPanel.hidden = true;

            // Refresh ticket data and overview counts
            await loadTickets();

            return;
        }

        // Open Maintenance Records or ticket filters
        overviewPanel.hidden = true;
        ticketPanel.hidden = false;

        // Update current filter
        currentTicketFilter = selectedSection;

        // Update section title
        panelTitle.textContent = currentTicketFilter;

        // Return scrolling area to the top
        ticketTableScroll.scrollTop = 0;

        // Load records for the selected section
        await loadTickets();

    });

});

// Make Ticket Summary indicators use existing sidebar navigation

document.querySelectorAll(".status-summary-button").forEach(function (button) {

    button.addEventListener("click", function () {

        const targetSection = button.dataset.target;

        const targetMenuOption = Array.from(menuOptions).find(function (option) {
            return option.dataset.title === targetSection;
        });

        if (targetMenuOption) {
            targetMenuOption.click();
        }

    });

});

async function initializeManagerDashboard() {

    const isLoggedIn = await checkLogin();

    if (!isLoggedIn) {
        return;
    }

    console.log("Supervisor dashboard initialized.");

    // Show Overview Dashboard by default
    overviewPanel.hidden = false;
    ticketPanel.hidden = true;

    // Set Overview Dashboard as the active sidebar item
    menuOptions.forEach(function (item) {
        item.classList.toggle(
            "active",
            item.dataset.title === "Overview Dashboard"
        );
    });

    // Load ticket data and update dashboard calculations
    await loadTickets();

}

initializeManagerDashboard();

const closeTicketDetailsButton = document.getElementById("close-ticket-details");

closeTicketDetailsButton.addEventListener("click", function () {
    document.getElementById("ticket-details-container").hidden = true;
});

// Acknowledge Ticket

const acknowledgeTicketButton =
    document.getElementById("acknowledge-ticket-button");


acknowledgeTicketButton.addEventListener("click", async function () {

    const ticketId =
        document.getElementById("detail-ticket-id").dataset.ticketId;

    if (!ticketId) {
        alert("Ticket ID is missing.");
        return;
    }

     // Confirm before acknowledging the ticket
    const confirmAcknowledgement = window.confirm(
        "Please confirm the ticket details and make sure you acknowledge the information.\n\nDo you want to acknowledge this ticket?"
    );

    if (!confirmAcknowledgement) {
        return;
    }


    // Retrieve current ticket
    const { data: ticket, error: fetchError } =
        await supabaseClient
            .from("maintenance_tickets")
            .select("id, acknowledged, status")
            .eq("id", ticketId)
            .single();

    if (fetchError || !ticket) {
        console.error("Failed to retrieve ticket:", fetchError);
        alert("Unable to retrieve ticket information.");
        return;
    }


    // Already acknowledged
    if (ticket.acknowledged === true) {

        const updatedStatus =
            await updateTicketStatusAfterAssignment(ticketId);

        if (updatedStatus === null) {
            alert("Unable to synchronize ticket status.");
            return;
        }

        updateTicketActionButtons(true);

        displayTicketStatus(updatedStatus);

        await loadTickets();

        alert("This ticket has already been acknowledged.");

        return;
    }


    // Acknowledge ticket
    const { data: updatedTicket, error: updateError } =
        await supabaseClient
            .from("maintenance_tickets")
            .update({
                acknowledged: true
            })
            .eq("id", ticketId)
            .eq("acknowledged", false)
            .select("id")
            .maybeSingle();


    if (updateError) {
        console.error("Acknowledgement error:", updateError);
        alert("Acknowledgement error: " + updateError.message);
        return;
    }


    if (!updatedTicket) {
        alert("Ticket acknowledgement failed. Please refresh and try again.");
        return;
    }


    // Calculate the correct status after acknowledgement
    const updatedStatus =
        await updateTicketStatusAfterAssignment(ticketId);

    if (updatedStatus === null) {
        alert("Ticket acknowledged, but its status could not be synchronized.");
        return;
    }


    // Update button state
    currentTicketAcknowledged = true;

    updateTicketActionButtons(true);


    // Update displayed status
    displayTicketStatus(updatedStatus);


    alert(
        "Ticket acknowledged successfully! Status: " +
        updatedStatus
    );


    await loadTickets();

});

// Work Consent Form
const workConsentFormContainer = document.getElementById("work-consent-form-container");
const ticketDetailsContainer = document.getElementById("ticket-details-container");
const cancelWorkConsentButton = document.getElementById("cancel-work-consent");
const workConsentForm = document.getElementById("work-consent-form");

// Control Add and View modes
function setWorkConsentMode(isReadOnly) {

    const technicianInput = document.getElementById("consent-technician-name");
    const descriptionInput = document.getElementById("consent-work-description");

    const confirmButton = workConsentForm.querySelector('button[type="submit"]');

    technicianInput.readOnly = isReadOnly;
    descriptionInput.readOnly = isReadOnly;

    confirmButton.hidden = isReadOnly;
    cancelWorkConsentButton.hidden = isReadOnly;

}


const closeWorkConsentButton = document.getElementById("close-work-consent");

closeWorkConsentButton.addEventListener("click", function () {
    workConsentFormContainer.hidden = true;
    ticketDetailsContainer.hidden = false;
    workConsentForm.reset();
});


// View Work Consent Form
const viewWorkConsentButton = document.getElementById("view-work-consent");

viewWorkConsentButton.addEventListener("click", async function () {

    // Get the actual ticket ID
    const ticketId = document.getElementById("detail-ticket-id").dataset.ticketId;

    if (!ticketId) {
    alert("Ticket ID is missing. Please reopen the ticket.");
    return;
}

    // Retrieve the saved Work Consent Form
    const { data, error } = await supabaseClient
        .from("work_consent_forms")
        .select("*")
        .eq("ticket_id", ticketId)
        .maybeSingle();

    if (error) {
        alert("Failed to load Work Consent Form: " + error.message);
        return;
    }

    if (!data) {
        alert("No Work Consent Form has been created for this ticket yet.");
        return;
    }

    // Retrieve the employee who submitted the form
    let senderName = "Not recorded";

    if (data.sender_id) {
        const { data: profile, error: profileError } = await supabaseClient
            .from("profiles")
            .select("employee_name")
            .eq("id", data.sender_id)
            .maybeSingle();
    
    console.log("Completion Record form data:", data);
    console.log("Completion Record sender ID:", data.sender_id);
    console.log("Retrieved profile:", profile);
    console.log("Profile lookup error:", profileError);

    if (profileError) {
        console.error("Failed to retrieve sender name:", profileError);
        senderName = "Unable to load employee name";
    } else if (profile && profile.employee_name) {
        senderName = profile.employee_name;
    }
}

    console.log("Retrieved Work Consent Form:", data);
    console.log("Saved confirmation time:", data.confirmed_at);

    // Display the saved information
    document.getElementById("consent-ticket-id").textContent =
        document.getElementById("detail-ticket-id").textContent;

    document.getElementById("consent-room").textContent =
        document.getElementById("detail-room").textContent;

    document.getElementById("consent-subject").textContent =
        document.getElementById("detail-subject").textContent;

    document.getElementById("consent-technician-name").value =
        data.technician_name;

    document.getElementById("consent-work-description").value =
        data.work_description;

    const dateTimeRow = document.getElementById("consent-date-time-row");
    const dateTimeText = document.getElementById("consent-date-time");

    dateTimeText.textContent = "";

   dateTimeText.textContent = data.confirmed_at
    ? new Date(data.confirmed_at).toLocaleString("en-GB", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    })
    : "Time not recorded";

    dateTimeRow.hidden = false;

        setWorkConsentMode(true);

        // Open the form
    ticketDetailsContainer.hidden = true;
    workConsentFormContainer.hidden = false;

    document.getElementById("consent-date-time-row").hidden = false;

    // Display sender's name
    document.getElementById("consent-sender").textContent = senderName;
    document.getElementById("consent-sender-row").hidden = false;

});

    // View Completion Record Form

// Completion Record Form


const viewCompletionRecordButton =
    document.getElementById("view-completion-record");

    

// Ticket Acknowledgement State

let currentTicketAcknowledged = false;



const closeTicketButton =
    document.getElementById("close-ticket-button");

// Close Ticket

closeTicketButton.addEventListener("click", async function () {

    const ticketId =
        document.getElementById("detail-ticket-id").dataset.ticketId;

    if (!ticketId) {
        alert("Ticket ID is missing.");
        return;
    }


    // Synchronize the current status first
    const currentStatus =
        await updateTicketStatusAfterAssignment(ticketId);

    if (currentStatus === null) {
        alert("Unable to verify ticket status.");
        return;
    }


    // Prevent closing before resolution
    if (currentStatus !== "Resolved") {
        alert("Only Resolved tickets can be closed.");
        return;
    }

    // Ask supervisor to confirm before closing
    const confirmClose = window.confirm(
        "Are you sure you want to close this maintenance ticket?"
    );

    if (!confirmClose) {
        return;
    }


    // Update status to Closed
    const { data, error } =
        await supabaseClient
            .from("maintenance_tickets")
            .update({
                status: "Closed"
            })
            .eq("id", ticketId)
            .eq("status", "Resolved")
            .eq("acknowledged", true)
            .select("id")
            .maybeSingle();


    if (error) {
        console.error("Close Ticket error:", error);
        alert("Failed to close ticket: " + error.message);
        return;
    }


    if (!data) {
        alert("Ticket could not be closed. Please refresh and try again.");
        return;
    }


    // Update displayed status
    displayTicketStatus("Closed");


    alert("Ticket closed successfully!");


    // Refresh ticket table
    await loadTickets();

});

const preAcknowledgementButtons = [
    addAssignmentButton,
    editAssignmentButton,
    viewWorkConsentButton,
    viewCompletionRecordButton,
    closeTicketButton
];

function updateTicketActionButtons(isAcknowledged) {

    currentTicketAcknowledged = isAcknowledged === true;

    // Acknowledge Ticket button
    acknowledgeTicketButton.disabled = currentTicketAcknowledged;

    // Other action buttons
    preAcknowledgementButtons.forEach(button => {

        if (!button) return;

        button.classList.toggle(
            "action-disabled",
            !currentTicketAcknowledged
        );

        button.setAttribute(
            "aria-disabled",
            String(!currentTicketAcknowledged)
        );
    });
}


// Prevent other actions before acknowledgement.

preAcknowledgementButtons.forEach(function (button) {

    if (!button) return;

    button.addEventListener("click", function (event) {

        if (!currentTicketAcknowledged) {

            event.preventDefault();
            event.stopImmediatePropagation();

            alert(
                "Please confirm the ticket details and make sure you acknowledge the information."
            );

        }

    }, true);

});



const completionRecordFormContainer =
    document.getElementById("completion-record-form-container");

const completionRecordForm =
    document.getElementById("completion-record-form");

const cancelCompletionRecordButton =
    document.getElementById("cancel-completion-record");

const closeCompletionRecordButton =
    document.getElementById("close-completion-record");


// Control Add and View modes

function setCompletionRecordMode(isReadOnly) {

    const technicianInput =
        document.getElementById("completion-technician-name");

    const workPerformedInput =
        document.getElementById("completion-work-performed");

    const completionTimeInput =
        document.getElementById("completion-time");

    const confirmButton =
        completionRecordForm.querySelector('button[type="submit"]');

    technicianInput.readOnly = isReadOnly;
    workPerformedInput.readOnly = isReadOnly;

    completionTimeInput.disabled = isReadOnly;

    confirmButton.hidden = isReadOnly;
    cancelCompletionRecordButton.hidden = isReadOnly;
}


// Close Completion Record Form

closeCompletionRecordButton.addEventListener("click", function () {

    completionRecordFormContainer.hidden = true;
    ticketDetailsContainer.hidden = false;

    completionRecordForm.reset();

});


// View Completion Record Form

viewCompletionRecordButton.addEventListener("click", async function () {

    console.log("View Completion Record button clicked!");

    const ticketId =
        document.getElementById("detail-ticket-id").dataset.ticketId;

    if (!ticketId) {
        alert("Ticket ID is missing. Please reopen the ticket.");
        return;
    }

    const { data, error } = await supabaseClient
        .from("completion_record_forms")
        .select("*")
        .eq("ticket_id", ticketId)
        .maybeSingle();

        console.log("Current Ticket ID:", ticketId);
        console.log("Retrieved data:", data);
        console.log("Database error:", error);

    if (error) {
        alert("Failed to load Completion Record Form: " + error.message);
        return;
    }

    if (!data) {
        alert("No Completion Record Form has been created for this ticket yet.");
        return;
    }

    // Retrieve the employee who submitted the form
    let senderName = "Not recorded";

    if (data.sender_id) {
        const { data: profile, error: profileError } = await supabaseClient
            .from("profiles")
            .select("employee_name")
            .eq("id", data.sender_id)
            .maybeSingle();
    
    console.log("Work Consent form data:", data);
    console.log("Work Consent sender ID:", data.sender_id);
    console.log("Retrieved profile:", profile);
    console.log("Profile lookup error:", profileError);

    if (profileError) {
        console.error("Failed to retrieve sender name:", profileError);
        senderName = "Unable to load employee name";
    } else if (profile && profile.employee_name) {
        senderName = profile.employee_name;
    }
}

    // Display ticket information

    document.getElementById("completion-ticket-id").textContent =
        document.getElementById("detail-ticket-id").textContent;

    document.getElementById("completion-room").textContent =
        document.getElementById("detail-room").textContent;

    document.getElementById("completion-subject").textContent =
        document.getElementById("detail-subject").textContent;

    // Display saved information

    document.getElementById("completion-technician-name").value =
        data.technician_name;

    document.getElementById("completion-work-performed").value =
        data.work_performed;

    document.getElementById("completion-time").value =
        data.completion_time;

    // Display automatically recorded date and time

    document.getElementById("completion-date-time").textContent =
    data.recorded_at
        ? new Date(data.recorded_at).toLocaleString("en-GB", {
            day: "numeric",
            month: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        })
        : "Time not recorded";

    document.getElementById("completion-date-time-row").hidden = false;

    setCompletionRecordMode(true);

    // Open the form
    ticketDetailsContainer.hidden = true;
    completionRecordFormContainer.hidden = false;

    // Display sender's name
    document.getElementById("completion-sender").textContent = senderName;
    document.getElementById("completion-sender-row").hidden = false;

    

});



const completionTimeInput =
    document.getElementById("completion-time");

const timePicker =
    document.getElementById("time-picker");

const hourOptions =
    document.getElementById("hour-options");

const minuteOptions =
    document.getElementById("minute-options");

let selectedHour = null;
let selectedMinute = null;


// Generate hours: 00–23
for (let i = 0; i < 24; i++) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = String(i).padStart(2, "0");

    button.addEventListener("click", function () {

        selectedHour = i;

        hourOptions.querySelectorAll("button").forEach(btn => {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        updateTime();

    });

    hourOptions.appendChild(button);

}


// Generate minutes: 00–59
for (let i = 0; i < 60; i++) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = String(i).padStart(2, "0");

    button.addEventListener("click", function () {

        selectedMinute = i;

        minuteOptions.querySelectorAll("button").forEach(btn => {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        updateTime();

    });

    minuteOptions.appendChild(button);

}




completionTimeInput.addEventListener("click", function () {

    selectedHour = null;
    selectedMinute = null;

    timePicker.hidden = false;

});


// Update selected time
function updateTime() {

    if (selectedHour !== null && selectedMinute !== null) {

        completionTimeInput.value =
            String(selectedHour).padStart(2, "0") + ":" +
            String(selectedMinute).padStart(2, "0");

        timePicker.hidden = true;

    }

}


// Close picker when clicking outside
document.addEventListener("click", function (event) {

    if (
        !timePicker.contains(event.target) &&
        event.target !== completionTimeInput
    ) {

        timePicker.hidden = true;

    }

});

// Assignment Date Picker

function formatDateDisplay(date) {

    if (!date) return "";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
}


function convertDisplayDateToISO(dateString) {

    const match = dateString.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) return null;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    if (year < 2020 || year > 9999) return null;

    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}


function parseDisplayDate(dateString) {

    const isoDate = convertDisplayDateToISO(dateString);

    if (!isoDate) return null;

    const [year, month, day] = isoDate.split("-").map(Number);

    return new Date(year, month - 1, day);
}


function setupAssignmentDatePicker(inputId) {

    const input = document.getElementById(inputId);

    const wrapper = input.closest(".assignment-date-control");

    const calendarButton =
        wrapper.querySelector(".assignment-calendar-button");

    const calendar = document.createElement("div");

    calendar.className = "assignment-calendar";
    calendar.hidden = true;

    calendar.innerHTML = `
        <div class="assignment-calendar-header">

            <button type="button" data-action="previous">
                &#10094;
            </button>

            <select class="assignment-calendar-month"></select>

            <input type="number"
                   class="assignment-calendar-year"
                   min="2020"
                   max="9999">

            <button type="button" data-action="next">
                &#10095;
            </button>

        </div>

        <div class="assignment-calendar-weekdays">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
        </div>

        <div class="assignment-calendar-days"></div>
    `;

    wrapper.appendChild(calendar);

    const monthSelect =
        calendar.querySelector(".assignment-calendar-month");

    const yearInput =
        calendar.querySelector(".assignment-calendar-year");

    const daysContainer =
        calendar.querySelector(".assignment-calendar-days");

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    monthSelect.innerHTML = monthNames.map((month, index) =>
        `<option value="${index}">${month}</option>`
    ).join("");

    let viewYear = new Date().getFullYear();
    let viewMonth = new Date().getMonth();


    function renderCalendar() {

        monthSelect.value = viewMonth;
        yearInput.value = viewYear;

        daysContainer.innerHTML = "";

        const firstDay =
            new Date(viewYear, viewMonth, 1).getDay();

        const startingDay = (firstDay + 6) % 7;

        const daysInMonth =
            new Date(viewYear, viewMonth + 1, 0).getDate();

        const selectedDate = parseDisplayDate(input.value);
        const today = new Date();

        // Empty spaces before the first day

        for (let i = 0; i < startingDay; i++) {

            const emptyDay = document.createElement("div");

            daysContainer.appendChild(emptyDay);
        }

        // Create calendar dates

        for (let day = 1; day <= daysInMonth; day++) {

            const dayButton = document.createElement("button");

            dayButton.type = "button";
            dayButton.textContent = day;

            // Highlight today's date
           if (
                !assignmentIsEditMode &&
                today.getFullYear() === viewYear &&
                today.getMonth() === viewMonth &&
                today.getDate() === day
            ) {
        dayButton.classList.add("today");
}

            // Highlight the date already selected in the input
            if (
                selectedDate &&
                selectedDate.getFullYear() === viewYear &&
                selectedDate.getMonth() === viewMonth &&
                selectedDate.getDate() === day
            ) {
                dayButton.classList.add("selected");
            }

            dayButton.addEventListener("click", function () {

                const month = String(viewMonth + 1).padStart(2, "0");

                const formattedDay = String(day).padStart(2, "0");

                input.value =
                    `${formattedDay}/${month}/${viewYear}`;

                input.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                calendar.hidden = true;

            });

            daysContainer.appendChild(dayButton);
        }
    }


    function openCalendar() {

        const selectedDate = parseDisplayDate(input.value);

        if (selectedDate) {

            viewYear = selectedDate.getFullYear();
            viewMonth = selectedDate.getMonth();

        } else {

            viewYear = Math.max(2020, new Date().getFullYear());
            viewMonth = new Date().getMonth();

        }

        renderCalendar();

        calendar.hidden = false;
    }


    // Previous month

    calendar.querySelector('[data-action="previous"]')
        .addEventListener("click", function () {

            viewMonth--;

            if (viewMonth < 0) {

                viewMonth = 11;
                viewYear--;

            }

            if (viewYear < 2020) {

                viewYear = 2020;
                viewMonth = 0;

            }

            renderCalendar();

        });


    // Next month

    calendar.querySelector('[data-action="next"]')
        .addEventListener("click", function () {

            viewMonth++;

            if (viewMonth > 11) {

                viewMonth = 0;
                viewYear++;

            }

            if (viewYear > 9999) {

                viewYear = 9999;
                viewMonth = 11;

            }

            renderCalendar();

        });


    // Change month

    monthSelect.addEventListener("change", function () {

        viewMonth = Number(this.value);

        renderCalendar();

    });


    // Change year

    yearInput.addEventListener("change", function () {

        const year = Number(this.value);

        if (year < 2020 || year > 9999 || !Number.isInteger(year)) {

            this.value = viewYear;
            return;

        }

        viewYear = year;

        renderCalendar();

    });


    // Open by clicking the date field

    input.addEventListener("click", openCalendar);


    // Open by clicking the calendar icon

    calendarButton.addEventListener("click", openCalendar);


    // Close when clicking outside

    document.addEventListener("click", function (event) {

        if (!wrapper.contains(event.target)) {

            calendar.hidden = true;

        }

    });


    // Close using Escape

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            calendar.hidden = true;

        }

    });

}

let assignmentIsEditMode = false;


// Initialize both date pickers

setupAssignmentDatePicker("assignment-start");

setupAssignmentDatePicker("assignment-end");
