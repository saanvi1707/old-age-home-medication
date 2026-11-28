
let residents = JSON.parse(
    localStorage.getItem("residents") || "[]"
);

let medicines = JSON.parse(
    localStorage.getItem("medicines") || "[]"
);

function saveData() {
    localStorage.setItem("residents", JSON.stringify(residents));
    localStorage.setItem("medicines", JSON.stringify(medicines));
}

document.getElementById("residentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("residentName").value.trim();
    const age = document.getElementById("residentAge").value;
    const room = document.getElementById("roomNumber").value.trim();

    if (!name || !age || !room) return;

    residents.push({
        id: Date.now().toString(),
        name,
        age,
        room
    });

    saveData();
    this.reset();
    displayResidents();
    updateOptions();
    updateDashboard();

    alert("Resident added successfully!");
});

function displayResidents() {
    const list = document.getElementById("residentList");
    list.innerHTML = "";

    if (!residents.length) {
        list.textContent = "No residents registered.";
        return;
    }

    residents.forEach(function(r) {
        const card = document.createElement("div");
        card.className = "resident-card";

        const info = document.createElement("p");
        info.textContent = "Name: " + r.name +
            " | Age: " + r.age + " | Room: " + r.room;

        const del = document.createElement("button");
        del.className = "delete-btn";
        del.textContent = "Delete Resident";

        del.onclick = function() {
            if (medicines.some(m => m.patientId === r.id)) {
                alert("Delete this resident's medicine records first.");
                return;
            }

            if (!confirm("Delete this resident?")) return;

            residents = residents.filter(x => x.id !== r.id);
            saveData();
            displayResidents();
            updateOptions();
            updateDashboard();
        };

        card.append(info, del);
        list.appendChild(card);
    });
}

function updateOptions() {
    const select = document.getElementById("patientName");
    select.innerHTML = "";

    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Select Resident";
    select.appendChild(first);

    residents.forEach(function(r) {
        const option = document.createElement("option");
        option.value = r.id;
        option.textContent = r.name + " - Room " + r.room;
        select.appendChild(option);
    });
}

document.getElementById("medicineForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const patientId = document.getElementById("patientName").value;
    const name = document.getElementById("medicineName").value.trim();
    const dosage = document.getElementById("dosage").value.trim();
    const date = document.getElementById("medicineDate").value;
    const time = document.getElementById("medicineTime").value;
    const instructions = document.getElementById("instructions").value.trim();

    if (!patientId || !name || !dosage || !date || !time) {
        alert("Please complete all required fields.");
        return;
    }

    medicines.push({
        id: Date.now().toString(),
        patientId,
        name,
        dosage,
        date,
        time,
        instructions,
        status: "Pending",
        givenAt: null
    });

    saveData();
    this.reset();
    displayMedicines();
    updateDashboard();
    alert("Medicine saved successfully!");
});

function displayMedicines() {
    const list = document.getElementById("medicineList");
    const search = document.getElementById("searchMedicine").value.toLowerCase().trim();
    const filter = document.getElementById("statusFilter").value;

    list.innerHTML = "";

    let results = medicines.filter(function(m) {
        const resident = residents.find(r => r.id === m.patientId);
        const residentName = resident ? resident.name : "";

        const matchesSearch =
            m.name.toLowerCase().includes(search) ||
            residentName.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || m.status === filter;

        return matchesSearch && matchesStatus;
    });

    results.sort((a, b) =>
        (a.date + "T" + a.time).localeCompare(b.date + "T" + b.time)
    );

    if (!results.length) {
        list.textContent = "No medicine records found.";
        return;
    }

    results.forEach(function(m) {
        const resident = residents.find(r => r.id === m.patientId);
        const card = document.createElement("div");
        card.className = "medicine-card";

        const info = document.createElement("p");
        info.textContent =
            "Resident: " + (resident ? resident.name : "Unknown") +
            " | Medicine: " + m.name +
            " | Dosage: " + m.dosage +
            " | Date: " + m.date +
            " | Time: " + m.time +
            " | Instructions: " + (m.instructions || "None");

        const status = document.createElement("span");
        status.className = "status " +
            (m.status === "Given" ? "given" : "pending");
        status.textContent = m.status;

        card.append(info, status);

        if (m.givenAt) {
            const givenInfo = document.createElement("p");
            givenInfo.textContent = "Recorded as given: " + m.givenAt;
            card.appendChild(givenInfo);
        }

        const give = document.createElement("button");
        give.className = "given-btn";
        give.textContent = m.status === "Given" ? "Medicine Given" : "Mark as Given";
        give.disabled = m.status === "Given";

        give.onclick = function() {
            if (!confirm("Confirm medicine was administered as prescribed?")) return;

            m.status = "Given";
            m.givenAt = new Date().toLocaleString();

            saveData();
            displayMedicines();
            updateDashboard();
        };

        const del = document.createElement("button");
        del.className = "delete-btn";
        del.textContent = "Delete Record";

        del.onclick = function() {
            if (!confirm("Delete this medicine record?")) return;

            medicines = medicines.filter(x => x.id !== m.id);
            saveData();
            displayMedicines();
            updateDashboard();
        };

        card.append(give, del);
        list.appendChild(card);
    });
}

function updateDashboard() {
    document.getElementById("residentCount").textContent = residents.length;
    document.getElementById("medicineCount").textContent = medicines.length;
    document.getElementById("pendingCount").textContent =
        medicines.filter(m => m.status === "Pending").length;
    document.getElementById("givenCount").textContent =
        medicines.filter(m => m.status === "Given").length;
}

document.getElementById("searchMedicine")
    .addEventListener("input", displayMedicines);

document.getElementById("statusFilter")
    .addEventListener("change", displayMedicines);

function initialize() {
    displayResidents();
    updateOptions();
    displayMedicines();
    updateDashboard();

    const today = new Date();
    const date = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    document.getElementById("medicineDate").value = date;
}

initialize();
