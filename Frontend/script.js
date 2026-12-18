
// =================================
// EVENTORA - JAVASCRIPT SECURITY
// =================================

// CURRENT YEAR IN FOOTER
const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

console.log("Welcome to Eventora!");

// =================================
// SAFE MESSAGE FUNCTION
// =================================

function showMessage(element, message, color = "#145c45") {

    if (element) {
        // textContent prevents HTML/script injection
        element.textContent = message;
        element.style.color = color;
    }

}

// =================================
// AUTOMATICALLY SELECT EVENT FROM URL
// =================================

const eventSelect = document.getElementById("eventName");

if (eventSelect) {

    const urlParams = new URLSearchParams(window.location.search);
    const selectedEvent = urlParams.get("event");

    if (selectedEvent) {
        eventSelect.value = selectedEvent;
    }

}

// =================================
// REGISTRATION FORM VALIDATION
// =================================

const registrationForm = document.getElementById("registrationForm");

if (registrationForm) {

    registrationForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // HTML5 validation
        if (!registrationForm.checkValidity()) {
            registrationForm.reportValidity();
            return;
        }

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const eventName = document.getElementById("eventName").value;
        const seats = Number(document.getElementById("seats").value);

        const message = document.getElementById("registrationMessage");

        // Name validation
        const namePattern = /^[A-Za-z ]{3,50}$/;

        if (!namePattern.test(fullName)) {
            showMessage(message, "Please enter a valid name.", "red");
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showMessage(message, "Please enter a valid email.", "red");
            return;
        }

        // Pakistani phone number validation
        const phonePattern = /^03[0-9]{9}$/;

        if (!phonePattern.test(phone)) {
            showMessage(message, "Please enter a valid 11-digit phone number.", "red");
            return;
        }

        // Event validation
        if (!eventName) {
            showMessage(message, "Please select an event.", "red");
            return;
        }

        // Seats validation
        if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
            showMessage(message, "Seats must be between 1 and 10.", "red");
            return;
        }

        // Safe output using textContent
        showMessage(
            message,
            "Thank you " + fullName +
            "! Your registration form has been submitted for " +
            eventName + "."
        );

        registrationForm.reset();

    });

}

// =================================
// ADMIN LOGIN (FRONTEND DEMO ONLY)
// =================================

const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {

    adminLoginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!adminLoginForm.checkValidity()) {
            adminLoginForm.reportValidity();
            return;
        }

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;

        const loginMessage = document.getElementById("loginMessage");

        if (!email || !password) {

            showMessage(loginMessage, "Please enter your login details.", "red");
            return;

        }

        // This is only a frontend demonstration.
        // Real authentication is handled by the backend API.

        const adminLogin = document.getElementById("adminLogin");
        const adminDashboard = document.getElementById("adminDashboard");

        if (adminLogin && adminDashboard) {

            adminLogin.style.display = "none";
            adminDashboard.style.display = "block";

        }

    });

}

// =================================
// ADMIN LOGOUT
// =================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function() {

        const adminDashboard = document.getElementById("adminDashboard");
        const adminLogin = document.getElementById("adminLogin");
        const loginForm = document.getElementById("adminLoginForm");

        if (adminDashboard) {
            adminDashboard.style.display = "none";
        }

        if (adminLogin) {
            adminLogin.style.display = "block";
        }

        if (loginForm) {
            loginForm.reset();
        }

    });

}

// =================================
// ADD NEW EVENT
// =================================

const addEventForm = document.getElementById("addEventForm");

if (addEventForm) {

    addEventForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!addEventForm.checkValidity()) {
            addEventForm.reportValidity();
            return;
        }

        const name = document.getElementById("newEventName").value.trim();
        const date = document.getElementById("newEventDate").value;
        const location = document.getElementById("newEventLocation").value.trim();
        const category = document.getElementById("newEventCategory").value;

        const tableBody = document.getElementById("eventsTableBody");
        const eventMessage = document.getElementById("eventMessage");

        // Check required fields
        if (!name || !date || !location || !category) {

            showMessage(eventMessage, "Please fill in all event details.", "red");
            return;

        }

        // Validate date
        const selectedDate = new Date(date + "T00:00:00");

        if (Number.isNaN(selectedDate.getTime())) {

            showMessage(eventMessage, "Please select a valid date.", "red");
            return;

        }

        if (!tableBody) {
            showMessage(eventMessage, "Events table was not found.", "red");
            return;
        }

        const formattedDate = selectedDate.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

        // Create table row safely
        const newRow = document.createElement("tr");

        [name, formattedDate, location, category].forEach(function(value) {

            const cell = document.createElement("td");

            // textContent prevents XSS attacks
            cell.textContent = value;

            newRow.appendChild(cell);

        });

        tableBody.appendChild(newRow);

        const totalEvents = document.getElementById("totalEvents");

        if (totalEvents) {
            totalEvents.textContent = Number(totalEvents.textContent) + 1;
        }

        showMessage(eventMessage, "New event added successfully!");

        addEventForm.reset();

    });

}