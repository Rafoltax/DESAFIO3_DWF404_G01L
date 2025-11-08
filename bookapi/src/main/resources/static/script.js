let token = localStorage.getItem("jwt_token") || null;
const baseUrl = "http://localhost:8081";
let userRole = null;

if (token) {
    const payload = JSON.parse(atob(token.split(".")[1]));
    userRole = payload.role;
    document.getElementById("loginCard").style.display = "none";
    document.getElementById("mainContainer").style.display = "flex";
    setupRoleView();
    fetchBooks();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("loginBtn").onclick = login;
    document.getElementById("logoutBtn").onclick = logout;
    document.getElementById("refreshBtn").onclick = fetchBooks;
    document.getElementById("searchBtn").onclick = searchBooks;
    document.getElementById("filterBtn").onclick = filterByYear;
    document.getElementById("createBtn").onclick = createBook;
    document.getElementById("deleteBtn").onclick = deleteBook;

    // alternar menús desplegables
    document.querySelectorAll("button[data-section]").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-section");
            const section = document.getElementById(id);
            section.classList.toggle("show");
        });
    });
});

async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const loginError = document.getElementById("loginError");
    loginError.textContent = "";

    if (!username || !password) {
        loginError.textContent = "Por favor ingresa usuario y contraseña.";
        return;
    }

    try {
        const res = await fetch(baseUrl + "/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        if (!res.ok) throw new Error("Credenciales incorrectas");

        const data = await res.json();
        token = data.token;
        localStorage.setItem("jwt_token", token);

        const payload = JSON.parse(atob(token.split(".")[1]));
        userRole = payload.role;

        setupRoleView();

        document.getElementById("loginCard").style.display = "none";
        document.getElementById("mainContainer").style.display = "flex";
        fetchBooks();
    } catch {
        loginError.textContent = "Error de conexión o credenciales inválidas.";
    }
}

function setupRoleView() {
    const roleInfo = document.getElementById("roleInfo");
    const usernameDisplay = document.getElementById("usernameDisplay");

    const payload = JSON.parse(atob(token.split(".")[1]));
    const username = payload.sub || "Usuario";

    usernameDisplay.textContent = `👋 Bienvenido, ${username}`;

    const addSection = document.getElementById("addBookSection");
    const deleteSection = document.getElementById("deleteSection");
    const addBtn = document.querySelector("button[data-section='addBookSection']");
    const delBtn = document.querySelector("button[data-section='deleteSection']");

    if (userRole === "ROLE_ADMIN") {
        roleInfo.textContent = "👑 Modo Administrador — tienes permisos completos.";
        roleInfo.style.color = "#007b00";

        // restaurar botones
        addBtn.style.opacity = "1";
        addBtn.style.pointerEvents = "auto";
        delBtn.style.opacity = "1";
        delBtn.style.pointerEvents = "auto";
    } else {
        roleInfo.textContent = "👤 Modo Usuario — solo puedes ver y buscar libros.";
        roleInfo.style.color = "#cc0000";

        // efecto visual bloqueado
        addBtn.style.opacity = "0.4";
        addBtn.style.pointerEvents = "none";
        delBtn.style.opacity = "0.4";
        delBtn.style.pointerEvents = "none";
    }
}

async function fetchBooks() {
    await requestAndRender("/api/books");
}

async function searchBooks() {
    const title = document.getElementById("searchTitle").value.trim();
    if (!title) return alert("Ingrese un título para buscar.");
    await requestAndRender(`/api/books/search?title=${title}`);
}

async function filterByYear() {
    const start = document.getElementById("startYear").value.trim();
    const end = document.getElementById("endYear").value.trim();
    if (!start || !end) return alert("Ingrese ambos años.");
    await requestAndRender(`/api/books/filter/year?start=${start}&end=${end}`);
}

async function createBook() {
    const title = document.getElementById("newTitle").value.trim();
    const author = document.getElementById("newAuthor").value.trim();
    const year = document.getElementById("newYear").value.trim();
    if (!title || !author || !year) return alert("Complete todos los campos.");

    try {
        const res = await fetch(baseUrl + "/api/books", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title, author, publicationYear: parseInt(year) })
        });

        if (res.ok) {
            alert("📗 Libro agregado correctamente.");
            fetchBooks();
        } else {
            alert("Error al agregar libro (permiso o datos inválidos).");
        }
    } catch {
        alert("Error de conexión.");
    }
}

async function deleteBook() {
    const id = document.getElementById("deleteId").value.trim();
    if (!id) return alert("Ingrese un ID.");

    try {
        const res = await fetch(baseUrl + `/api/books/${id}`, {
            method: "DELETE",
            headers: { "Authorization": "Bearer " + token }
        });

        if (res.status === 204) {
            alert("📕 Libro eliminado correctamente.");
            fetchBooks();
        } else {
            alert("No se pudo eliminar el libro (verifique el ID o permisos).");
        }
    } catch {
        alert("Error de conexión.");
    }
}

async function requestAndRender(endpoint) {
    const dataError = document.getElementById("dataError");
    const bookList = document.getElementById("bookList");
    dataError.textContent = "";
    bookList.innerHTML = "";

    try {
        const res = await fetch(baseUrl + endpoint, {
            headers: { "Authorization": "Bearer " + token }
        });

        if (res.status === 401 || res.status === 403) {
            logout();
            alert("Token inválido o expirado.");
            return;
        }

        const data = await res.json();
        const books = Array.isArray(data) ? data : data.content || [];
        if (books.length === 0) {
            bookList.innerHTML = "<li>No hay libros disponibles.</li>";
        } else {
            books.forEach(b => {
                const li = document.createElement("li");
                li.textContent = `${b.id}. ${b.title} — ${b.author} (${b.publicationYear})`;
                bookList.appendChild(li);
            });
        }
    } catch {
        dataError.textContent = "Error al obtener datos.";
    }
}

function logout() {
    token = null;
    userRole = null;
    localStorage.removeItem("jwt_token");
    document.getElementById("mainContainer").style.display = "none";
    document.getElementById("loginCard").style.display = "block";
}
