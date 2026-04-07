const LS_KEYS = {
    clients: "imob_clients",
    properties: "imob_properties",
    appointments: "imob_appointments",
};

const SESSION_KEY = "imob_session";

let clients = [];
let properties = [];
let appointments = [];

const loginScreen = document.getElementById("loginScreen");
const appScreen = document.getElementById("appScreen");

const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");

const navButtons = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");

const clientForm = document.getElementById("clientForm");
const propertyForm = document.getElementById("propertyForm");
const appointmentForm = document.getElementById("appointmentForm");

const appointmentClient = document.getElementById("appointmentClient");
const appointmentProperty = document.getElementById("appointmentProperty");

const calendarDate = document.getElementById("calendarDate");

function loadData() {
    clients = JSON.parse(localStorage.getItem(LS_KEYS.clients)) || [];
    properties = JSON.parse(localStorage.getItem(LS_KEYS.properties)) || [];
    appointments = JSON.parse(localStorage.getItem(LS_KEYS.appointments)) || [];
}

function saveData() {
    localStorage.setItem(LS_KEYS.clients, JSON.stringify(clients));
    localStorage.setItem(LS_KEYS.properties, JSON.stringify(properties));
    localStorage.setItem(LS_KEYS.appointments, JSON.stringify(appointments));
}

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function addDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDate(date);
}

function getDaysDiff(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(`${dateString}T00:00:00`);
    target.setHours(0, 0, 0, 0);

    return Math.floor((target - today) / (1000 * 60 * 60 * 24));
}

function getProximityInfo(dateString) {
    const diff = getDaysDiff(dateString);

    if (diff < 0) {
        return { label: "Atrasado", cls: "red" };
    }

    if (diff <= 3) {
        return { label: "Mais próximo", cls: "green" };
    }

    if (diff <= 7) {
        return { label: "Médio prazo", cls: "orange" };
    }

    return { label: "Mais distante", cls: "red" };
}

function seedData() {
    if (clients.length === 0) {
        clients = [
            { id: Date.now() + 1, name: "Carlos Silva", phone: "(62) 99999-1111", email: "carlos@email.com" },
            { id: Date.now() + 2, name: "Marina Souza", phone: "(62) 99999-2222", email: "marina@email.com" },
        ];
    }

    if (properties.length === 0) {
        properties = [
            { id: Date.now() + 3, type: "Casa", code: "CAS-101", address: "Rua Alfa, 123" },
            { id: Date.now() + 4, type: "Lote", code: "LOT-208", address: "Av. Central, Quadra 8" },
        ];
    }

    if (appointments.length === 0) {
        appointments = [
            {
                id: Date.now() + 5,
                title: "Visita ao imóvel",
                clientId: clients[0].id,
                propertyId: properties[0].id,
                date: addDays(1),
                time: "09:00",
                status: "todo",
            },
            {
                id: Date.now() + 6,
                title: "Reunião com cliente",
                clientId: clients[1].id,
                propertyId: properties[1].id,
                date: addDays(5),
                time: "14:30",
                status: "progress",
            },
            {
                id: Date.now() + 7,
                title: "Fechamento de proposta",
                clientId: clients[0].id,
                propertyId: properties[1].id,
                date: addDays(10),
                time: "16:00",
                status: "done",
            },
        ];
    }

    saveData();
}

function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === "true";
}

function showApp() {
    loginScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
}

function showLogin() {
    appScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
}

function setActiveView(viewId) {
    views.forEach((view) => view.classList.remove("active"));
    document.getElementById(viewId).classList.add("active");

    navButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.view === viewId));
}

function renderSelects() {
    appointmentClient.innerHTML = `<option value="">Selecione o cliente</option>`;
    clients.forEach((client) => {
        appointmentClient.innerHTML += `<option value="${client.id}">${client.name}</option>`;
    });

    appointmentProperty.innerHTML = `<option value="">Selecione o imóvel</option>`;
    properties.forEach((property) => {
        appointmentProperty.innerHTML += `<option value="${property.id}">${property.type} - ${property.code}</option>`;
    });
}

function renderClients() {
    const list = document.getElementById("clientsList");
    if (clients.length === 0) {
        list.innerHTML = `<p class="muted">Nenhum cliente cadastrado.</p>`;
        return;
    }

    list.innerHTML = clients.map((client) => `
    <div class="list-card">
      <div class="card-top">
        <h4>${client.name}</h4>
        <span class="badge gray">Cliente</span>
      </div>
      <p><strong>Telefone:</strong> ${client.phone}</p>
      <p><strong>E-mail:</strong> ${client.email}</p>
      <div class="card-actions">
        <button class="danger" onclick="deleteClient(${client.id})">Excluir</button>
      </div>
    </div>
  `).join("");
}

function renderProperties() {
    const list = document.getElementById("propertiesList");
    if (properties.length === 0) {
        list.innerHTML = `<p class="muted">Nenhum imóvel cadastrado.</p>`;
        return;
    }

    list.innerHTML = properties.map((property) => `
    <div class="list-card">
      <div class="card-top">
        <h4>${property.type}</h4>
        <span class="badge gray">${property.code}</span>
      </div>
      <p><strong>Endereço:</strong> ${property.address}</p>
      <div class="card-actions">
        <button class="danger" onclick="deleteProperty(${property.id})">Excluir</button>
      </div>
    </div>
  `).join("");
}

function getClientName(id) {
    const client = clients.find((item) => item.id === Number(id));
    return client ? client.name : "Cliente não encontrado";
}

function getPropertyName(id) {
    const property = properties.find((item) => item.id === Number(id));
    return property ? `${property.type} - ${property.code}` : "Imóvel não encontrado";
}

function renderAppointmentsList() {
    const list = document.getElementById("appointmentsList");
    if (appointments.length === 0) {
        list.innerHTML = `<p class="muted">Nenhum compromisso cadastrado.</p>`;
        return;
    }

    const sorted = [...appointments].sort((a, b) => new Date(a.date) - new Date(b.date));

    list.innerHTML = sorted.map((appointment) => {
        const proximity = getProximityInfo(appointment.date);

        return `
      <div class="list-card">
        <div class="card-top">
          <h4>${appointment.title}</h4>
          <span class="badge ${proximity.cls}">${proximity.label}</span>
        </div>
        <p><strong>Cliente:</strong> ${getClientName(appointment.clientId)}</p>
        <p><strong>Imóvel:</strong> ${getPropertyName(appointment.propertyId)}</p>
        <p><strong>Data:</strong> ${appointment.date} às ${appointment.time}</p>
        <p><strong>Status:</strong> ${statusLabel(appointment.status)}</p>
        <div class="card-actions">
          <button class="secondary" onclick="moveStatus(${appointment.id}, 'todo')">A fazer</button>
          <button class="secondary" onclick="moveStatus(${appointment.id}, 'progress')">Andamento</button>
          <button class="secondary" onclick="moveStatus(${appointment.id}, 'done')">Concluído</button>
          <button class="danger" onclick="deleteAppointment(${appointment.id})">Excluir</button>
        </div>
      </div>
    `;
    }).join("");
}

function statusLabel(status) {
    const map = {
        todo: "A fazer",
        progress: "Em andamento",
        done: "Concluído",
    };
    return map[status] || status;
}

function renderDashboard() {
    document.getElementById("totalAppointments").textContent = appointments.length;
    document.getElementById("countTodo").textContent = appointments.filter((a) => a.status === "todo").length;
    document.getElementById("countProgress").textContent = appointments.filter((a) => a.status === "progress").length;
    document.getElementById("countDone").textContent = appointments.filter((a) => a.status === "done").length;

    const board = document.getElementById("kanbanBoard");
    const columns = [
        { key: "todo", title: "A fazer" },
        { key: "progress", title: "Em andamento" },
        { key: "done", title: "Concluído" },
    ];

    board.innerHTML = columns.map((column) => {
        const items = appointments
            .filter((appointment) => appointment.status === column.key)
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        return `
      <div class="kanban-column">
        <h4>${column.title} (${items.length})</h4>
        <div class="kanban-items">
          ${items.length === 0 ? `<p class="muted">Sem itens.</p>` : items.map(renderKanbanCard).join("")}
        </div>
      </div>
    `;
    }).join("");
}

function renderKanbanCard(appointment) {
    const clientName = getClientName(appointment.clientId);
    const propertyName = getPropertyName(appointment.propertyId);
    const proximity = getProximityInfo(appointment.date);

    return `
    <div class="kanban-card ${proximity.cls} ${appointment.status === "done" ? "done" : ""}">
      <h5>${appointment.title}</h5>
      <p>${clientName}</p>
      <p>${propertyName}</p>
      <p>${appointment.date} às ${appointment.time}</p>
      <span class="badge ${proximity.cls}">${proximity.label}</span>
      <div class="mini-actions">
        <button class="secondary" onclick="moveStatus(${appointment.id}, 'todo')">A fazer</button>
        <button class="secondary" onclick="moveStatus(${appointment.id}, 'progress')">Andamento</button>
        <button class="secondary" onclick="moveStatus(${appointment.id}, 'done')">Concluído</button>
      </div>
    </div>
  `;
}

function renderCalendar() {
    const selected = calendarDate.value || formatDate(new Date());
    const list = document.getElementById("calendarList");

    const filtered = appointments
        .filter((item) => item.date === selected)
        .sort((a, b) => a.time.localeCompare(b.time));

    if (filtered.length === 0) {
        list.innerHTML = `<p class="muted">Nenhum compromisso encontrado para essa data.</p>`;
        return;
    }

    list.innerHTML = filtered.map((appointment) => `
    <div class="calendar-item">
      <div>
        <strong>${appointment.title}</strong>
        <small>${getClientName(appointment.clientId)} • ${getPropertyName(appointment.propertyId)}</small>
      </div>
      <div>
        <strong>${appointment.time}</strong>
        <small>${statusLabel(appointment.status)}</small>
      </div>
    </div>
  `).join("");
}

function renderAll() {
    renderSelects();
    renderClients();
    renderProperties();
    renderAppointmentsList();
    renderDashboard();
    renderCalendar();
}

window.deleteClient = function (id) {
    clients = clients.filter((client) => client.id !== id);
    appointments = appointments.filter((appointment) => appointment.clientId !== id);
    saveData();
    renderAll();
};

window.deleteProperty = function (id) {
    properties = properties.filter((property) => property.id !== id);
    appointments = appointments.filter((appointment) => appointment.propertyId !== id);
    saveData();
    renderAll();
};

window.deleteAppointment = function (id) {
    appointments = appointments.filter((appointment) => appointment.id !== id);
    saveData();
    renderAll();
};

window.moveStatus = function (id, newStatus) {
    appointments = appointments.map((appointment) => {
        if (appointment.id === id) {
            return { ...appointment, status: newStatus };
        }
        return appointment;
    });
    saveData();
    renderAll();
};

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (email === "admin@imobiliaria.com" && password === "123456") {
        sessionStorage.setItem(SESSION_KEY, "true");
        showApp();
        renderAll();
        setActiveView("dashboardView");
    } else {
        alert("Usuário ou senha inválidos.");
    }
});

logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
});

navButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveView(button.dataset.view));
});

clientForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const email = document.getElementById("clientEmail").value.trim();

    clients.push({
        id: Date.now(),
        name,
        phone,
        email,
    });

    clientForm.reset();
    saveData();
    renderAll();
});

propertyForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const type = document.getElementById("propertyType").value;
    const code = document.getElementById("propertyCode").value.trim();
    const address = document.getElementById("propertyAddress").value.trim();

    properties.push({
        id: Date.now(),
        type,
        code,
        address,
    });

    propertyForm.reset();
    saveData();
    renderAll();
});

appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("appointmentTitle").value.trim();
    const clientId = Number(document.getElementById("appointmentClient").value);
    const propertyId = Number(document.getElementById("appointmentProperty").value);
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;
    const status = document.getElementById("appointmentStatus").value;

    if (!clientId || !propertyId) {
        alert("Selecione um cliente e um imóvel.");
        return;
    }

    appointments.push({
        id: Date.now(),
        title,
        clientId,
        propertyId,
        date,
        time,
        status,
    });

    appointmentForm.reset();
    document.getElementById("appointmentStatus").value = "todo";
    saveData();
    renderAll();
});

calendarDate.addEventListener("change", renderCalendar);

(function init() {
    loadData();

    if (clients.length === 0 && properties.length === 0 && appointments.length === 0) {
        seedData();
    }

    calendarDate.value = formatDate(new Date());

    if (isLoggedIn()) {
        showApp();
        renderAll();
        setActiveView("dashboardView");
    } else {
        showLogin();
    }
})();