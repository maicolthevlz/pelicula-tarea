/**
 * LÓGICA CRUD PARA CINEFLIX - LOCALSTORAGE
 */

// Elementos del DOM
const gridPeliculas = document.getElementById('gridPeliculas');
const carouselMovies = document.getElementById('carouselMovies');
const inputBuscar = document.getElementById('inputBuscar');
const selectGenero = document.getElementById('selectGenero');
const sinResultados = document.getElementById('sinResultados');
const formPelicula = document.getElementById('formPelicula');
const btnGuardarPelicula = document.getElementById('btnGuardarPelicula');
const modalPeliculaElement = document.getElementById('modalPelicula');
const modalPeliculaBS = new bootstrap.Modal(modalPeliculaElement);

// Estado de edición
let editandoId = null;

// --- 1. CARGA INICIAL Y DATOS ---

document.addEventListener('DOMContentLoaded', () => {
    inicializarDatos();
    renderizarTodo();
    configurarEventListeners();
});

function inicializarDatos() {
    // Si no hay datos, cargamos unos ejemplos por defecto
    if (!localStorage.getItem('peliculas')) {
        const iniciales = [
            { id: Date.now(), titulo: "Inception", genero: "Ciencia Ficción", director: "Christopher Nolan", ano: 2010, calificacion: 8.8, descripcion: "Un ladrón que roba secretos corporativos a través del uso de la tecnología de compartir sueños.", imagen: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=500" },
            { id: Date.now() + 1, titulo: "The Batman", genero: "Acción", director: "Matt Reeves", ano: 2022, calificacion: 7.9, descripcion: "Batman investiga la corrupción en Gotham City.", imagen: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=500" }
        ];
        localStorage.setItem('peliculas', JSON.stringify(iniciales));
    }
}

// --- 2. FUNCIONES DE RENDERIZADO ---

function renderizarTodo() {
    const texto = inputBuscar.value.toLowerCase();
    const genero = selectGenero.value;
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];

    // Aplicar Filtros Combinados
    const filtradas = peliculas.filter(p => {
        const matchTexto = p.titulo.toLowerCase().includes(texto) || p.director.toLowerCase().includes(texto);
        const matchGenero = genero === "" || p.genero === genero;
        return matchTexto && matchGenero;
    });

    // Renderizar Grilla Principal
    gridPeliculas.innerHTML = '';
    if (filtradas.length === 0) {
        sinResultados.style.display = 'block';
    } else {
        sinResultados.style.display = 'none';
        filtradas.forEach(p => {
            gridPeliculas.innerHTML += crearCardPelicula(p);
        });
    }

    // Renderizar Slider (Solo las últimas 5 agregadas)
    renderizarSlider(peliculas);
}

function crearCardPelicula(p) {
    return `
        <div class="col-6 col-md-4 col-lg-3">
            <div class="card-movie" onclick="verDetalles(${p.id})">
                <div class="card-actions">
                    <button class="btn btn-sm btn-warning rounded-circle" onclick="event.stopPropagation(); prepararEdicion(${p.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger rounded-circle" onclick="event.stopPropagation(); eliminarPelicula(${p.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
                <img src="${p.imagen}" alt="${p.titulo}" onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'">
                <div class="card-movie-body">
                    <h5 class="card-movie-title">${p.titulo}</h5>
                    <div class="card-movie-info">
                        <span>${p.ano}</span>
                        <span class="badge-rating">⭐ ${p.calificacion}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderizarSlider(peliculas) {
    carouselMovies.innerHTML = '';
    const recientes = [...peliculas].reverse().slice(0, 6);
    recientes.forEach(p => {
        carouselMovies.innerHTML += `
            <div class="card-movie" style="min-width: 180px;" onclick="verDetalles(${p.id})">
                <img src="${p.imagen}" style="height: 200px;">
                <div class="card-movie-body p-2">
                    <h6 class="card-movie-title" style="font-size: 0.9rem;">${p.titulo}</h6>
                </div>
            </div>
        `;
    });
}

// --- 3. OPERACIONES CRUD ---

function guardarPelicula() {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    
    const nuevaPeli = {
        id: editandoId ? editandoId : Date.now(),
        titulo: document.getElementById('inputTitulo').value,
        genero: document.getElementById('inputGenero').value,
        director: document.getElementById('inputDirector').value,
        ano: parseInt(document.getElementById('inputAno').value),
        calificacion: parseFloat(document.getElementById('inputCalificacion').value),
        descripcion: document.getElementById('inputDescripcion').value,
        imagen: document.getElementById('inputImagen').value
    };

    // Validar duplicado (si es nueva)
    if (!editandoId && peliculas.some(p => p.titulo.toLowerCase() === nuevaPeli.titulo.toLowerCase())) {
        alert("Esta película ya existe en tu catálogo.");
        return;
    }

    if (editandoId) {
        // Actualizar
        const index = peliculas.findIndex(p => p.id === editandoId);
        peliculas[index] = nuevaPeli;
        editandoId = null;
    } else {
        // Agregar
        peliculas.push(nuevaPeli);
    }

    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    formPelicula.reset();
    modalPeliculaBS.hide();
    renderizarTodo();
}

function eliminarPelicula(id) {
    if (confirm("¿Seguro que deseas eliminar esta película?")) {
        let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
        peliculas = peliculas.filter(p => p.id !== id);
        localStorage.setItem('peliculas', JSON.stringify(peliculas));
        renderizarTodo();
    }
}

function prepararEdicion(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const p = peliculas.find(p => p.id === id);
    
    if (p) {
        editandoId = p.id;
        document.getElementById('modalTitulo').innerText = "Editar Película";
        document.getElementById('inputTitulo').value = p.titulo;
        document.getElementById('inputGenero').value = p.genero;
        document.getElementById('inputDirector').value = p.director;
        document.getElementById('inputAno').value = p.ano;
        document.getElementById('inputCalificacion').value = p.calificacion;
        document.getElementById('inputDescripcion').value = p.descripcion;
        document.getElementById('inputImagen').value = p.imagen;
        modalPeliculaBS.show();
    }
}

function verDetalles(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const p = peliculas.find(p => p.id === id);
    if (p) {
        document.getElementById('detallesTitulo').innerText = p.titulo;
        document.getElementById('detallesImagen').src = p.imagen;
        document.getElementById('detallesGenero').innerText = p.genero;
        document.getElementById('detallesDirector').innerText = p.director;
        document.getElementById('detallesAno').innerText = p.ano;
        document.getElementById('detallesCalificacion').innerText = p.calificacion;
        document.getElementById('detallesDescripcion').innerText = p.descripcion;
        new bootstrap.Modal(document.getElementById('modalDetalles')).show();
    }
}

// --- 4. EVENT LISTENERS Y UTILIDADES ---

function configurarEventListeners() {
    // Buscador en tiempo real
    inputBuscar.addEventListener('input', renderizarTodo);
    
    // Filtro por género
    selectGenero.addEventListener('change', renderizarTodo);

    // Botón guardar del modal
    btnGuardarPelicula.addEventListener('click', () => {
        if (formPelicula.checkValidity()) {
            guardarPelicula();
        } else {
            formPelicula.reportValidity();
        }
    });

    // Resetear modal al cerrarse
    modalPeliculaElement.addEventListener('hidden.bs.modal', () => {
        formPelicula.reset();
        editandoId = null;
        document.getElementById('modalTitulo').innerText = "Agregar Película";
    });
}

// Lógica del Slider (Scroll horizontal)
function scrollSlider(direction) {
    const container = document.getElementById('carouselMovies');
    const scrollAmount = 300;
    container.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
    });
}

// --- LÓGICA DE LOGIN (Sencilla para que funcione tu UI) ---
const btnLogin = document.getElementById('btnLogin');
const btnLogout = document.getElementById('btnLogout');
const btnAgregar = document.getElementById('btnAgregar');
const loginSection = document.getElementById('loginSection');
const mainContent = document.getElementById('mainContent');
const formLogin = document.getElementById('formLogin');

formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    // Simulación de login
    loginSection.style.display = 'none';
    mainContent.style.display = 'block';
    btnLogin.style.display = 'none';
    btnLogout.style.display = 'block';
    btnAgregar.style.display = 'block';
});

btnLogout.addEventListener('click', () => {
    location.reload(); // Recarga simple para volver al login
});