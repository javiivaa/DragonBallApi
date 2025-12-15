document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const gridPersonajes = document.getElementById('grid-personajes');
    const detalleSection = document.getElementById('detalle-section');
    const detallePersonaje = document.getElementById('detalle-personaje');
    const btnVolver = document.getElementById('btn-volver');
    const loading = document.getElementById('loading');
    const btnCargarMas = document.getElementById('btn-cargar-mas');
    const cargandoMas = document.getElementById('cargando-mas');
    const errorMessage = document.getElementById('error-message');
    const contadorPersonajes = document.getElementById('contador-personajes');
    
    // Variables de estado
    let paginaActual = 1;
    let totalPaginas = 1;
    let todosPersonajes = [];
    let cargando = false;
    
    // URL base de la API
    const API_BASE = 'https://dragonball-api.com/api';
    
    // Función para obtener personajes
    async function obtenerPersonajes(pagina = 1) {
        // Evitar múltiples peticiones simultáneas
        if (cargando) return;
        
        try {
            cargando = true;
            
            // Mostrar estado de carga
            if (pagina === 1) {
                loading.style.display = 'flex';
                gridPersonajes.innerHTML = '';
                todosPersonajes = [];
                errorMessage.style.display = 'none';
            } else {
                btnCargarMas.style.display = 'none';
                cargandoMas.style.display = 'flex';
            }
            
            // Hacer la petición a la API
            const respuesta = await fetch(`${API_BASE}/characters?page=${pagina}&limit=20`);
            
            // Verificar si la respuesta es exitosa
            if (!respuesta.ok) {
                throw new Error(`Error ${respuesta.status}: ${respuesta.statusText}`);
            }
            
            const datos = await respuesta.json();
            
            // Depuración: ver qué devuelve la API
            console.log('Datos recibidos de la API:', datos);
            
            // Extraer personajes de la respuesta
            let personajes = [];
            if (datos.items && Array.isArray(datos.items)) {
                personajes = datos.items;
                if (datos.meta) {
                    totalPaginas = datos.meta.totalPages || 1;
                }
            } else if (Array.isArray(datos)) {
                personajes = datos;
            } else if (datos.characters && Array.isArray(datos.characters)) {
                personajes = datos.characters;
            } else {
                console.warn('Estructura de datos inesperada:', datos);
                personajes = [];
            }
            
            // Filtrar personajes duplicados
            const nuevosPersonajes = personajes.filter(p => 
                p && p.id && !todosPersonajes.some(existente => existente.id === p.id)
            );
            
            // Agregar nuevos personajes a la lista
            todosPersonajes = [...todosPersonajes, ...nuevosPersonajes];
            
            // Mostrar personajes en el grid
            if (nuevosPersonajes.length > 0) {
                mostrarPersonajes(nuevosPersonajes);
            } else if (pagina === 1) {
                // Si no hay personajes en la primera página
                mostrarMensajeSinPersonajes();
            }
            
            // Actualizar interfaz
            actualizarInterfaz(pagina);
            
            // Actualizar contador
            actualizarContador();
            
        } catch (error) {
            console.error('Error al cargar personajes:', error);
            manejarError(error, pagina);
        } finally {
            cargando = false;
        }
    }
    
    // Función para mostrar personajes en el grid
    function mostrarPersonajes(personajes) {
        personajes.forEach(personaje => {
            if (!personaje || !personaje.id) return;
            
            const card = document.createElement('div');
            card.className = 'character-card';
            card.setAttribute('data-id', personaje.id);
            
            // Determinar imagen a mostrar
            const imagenUrl = personaje.image || 
                'https://via.placeholder.com/300x400/333/ff9900?text=Imagen+no+disponible';
            
            // Determinar color de borde según raza
            let bordeColor = '#ff9900';
            if (personaje.race) {
                if (personaje.race.includes('Saiyan')) bordeColor = '#ff5722';
                else if (personaje.race.includes('Namekian')) bordeColor = '#4caf50';
                else if (personaje.race.includes('Human')) bordeColor = '#2196f3';
                else if (personaje.race.includes('Android')) bordeColor = '#9c27b0';
            }
            
            card.innerHTML = `
                <div class="image-container" style="border-bottom-color: ${bordeColor}">
                    <img src="${imagenUrl}" 
                         alt="${personaje.name || 'Personaje sin nombre'}"
                         onerror="this.src='https://via.placeholder.com/300x400/333/ff9900?text=Imagen+no+disponible'">
                </div>
                <h3>${personaje.name || 'Nombre desconocido'}</h3>
            `;
            
            // Añadir evento click
            card.addEventListener('click', () => mostrarDetalle(personaje.id));
            
            // Efecto hover avanzado
            card.addEventListener('mouseenter', function() {
                this.style.borderColor = bordeColor;
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.borderColor = 'transparent';
            });
            
            gridPersonajes.appendChild(card);
        });
    }
    
    // Función para mostrar mensaje cuando no hay personajes
    function mostrarMensajeSinPersonajes() {
        gridPersonajes.innerHTML = `
            <div class="no-characters" style="grid-column: 1 / -1; text-align: center; padding: 50px;">
                <i class="fas fa-users-slash" style="font-size: 4rem; color: #ff9900; margin-bottom: 20px;"></i>
                <h3 style="color: #ffcc80; margin-bottom: 15px;">No se encontraron personajes</h3>
                <p style="color: #b0b0b0;">Intenta recargar la página o verificar tu conexión a internet.</p>
            </div>
        `;
    }
    
    // Función para actualizar la interfaz después de cargar
    function actualizarInterfaz(pagina) {
        if (pagina === 1) {
            loading.style.display = 'none';
        } else {
            cargandoMas.style.display = 'none';
        }
        
        // Mostrar botón "Cargar más" si hay más páginas
        if (paginaActual < totalPaginas && todosPersonajes.length > 0) {
            btnCargarMas.style.display = 'flex';
        } else {
            btnCargarMas.style.display = 'none';
        }
    }
    
    // Función para actualizar el contador de personajes
    function actualizarContador() {
        const total = todosPersonajes.length;
        contadorPersonajes.textContent = `${total} personajes`;
        contadorPersonajes.style.color = total > 0 ? '#4caf50' : '#ff9900';
    }
    
    // Función para manejar errores
    function manejarError(error, pagina) {
        console.error('Error en la aplicación:', error);
        
        if (pagina === 1) {
            loading.style.display = 'none';
            errorMessage.style.display = 'block';
            gridPersonajes.innerHTML = '';
        } else {
            cargandoMas.style.display = 'none';
            btnCargarMas.style.display = 'flex';
            
            // Mostrar alerta de error
            alert(`Error al cargar más personajes: ${error.message}. Intenta de nuevo.`);
        }
    }
    
    // Función para mostrar detalles de un personaje
    async function mostrarDetalle(idPersonaje) {
        try {
            loading.style.display = 'flex';
            
            // Ocultar sección de grid y mostrar detalle
            document.querySelector('.grid-section').style.display = 'none';
            detalleSection.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Hacer petición para obtener detalles
            const respuesta = await fetch(`${API_BASE}/characters/${idPersonaje}`);
            
            if (!respuesta.ok) {
                throw new Error(`Error ${respuesta.status}: ${respuesta.statusText}`);
            }
            
            const personaje = await respuesta.json();
            
            // Determinar iconos según propiedades
            const iconos = {
                race: 'fas fa-users',
                gender: 'fas fa-venus-mars',
                ki: 'fas fa-bolt',
                maxKi: 'fas fa-fire',
                affiliation: 'fas fa-flag',
                description: 'fas fa-file-alt'
            };
            
            // Crear HTML para los detalles
            let detallesHTML = `
                <img src="${personaje.image || 'https://via.placeholder.com/400x500/333/ff9900?text=Imagen+no+disponible'}" 
                     alt="${personaje.name}"
                     onerror="this.src='https://via.placeholder.com/400x500/333/ff9900?text=Imagen+no+disponible'">
                <div class="detail-info">
                    <h3>${personaje.name || 'Nombre desconocido'}</h3>
            `;
            
            // Añadir propiedades dinámicamente
            const propiedades = [
                { key: 'race', label: 'Raza' },
                { key: 'gender', label: 'Género' },
                { key: 'ki', label: 'Ki' },
                { key: 'maxKi', label: 'Ki Máximo' },
                { key: 'affiliation', label: 'Afiliación' }
            ];
            
            propiedades.forEach(prop => {
                if (personaje[prop.key]) {
                    detallesHTML += `
                        <div class="detail-item">
                            <strong><i class="${iconos[prop.key] || 'fas fa-info-circle'}"></i> ${prop.label}:</strong>
                            <span>${personaje[prop.key]}</span>
                        </div>
                    `;
                }
            });
            
            // Descripción (siempre visible)
            detallesHTML += `
                <div class="detail-item">
                    <strong><i class="${iconos.description}"></i> Descripción:</strong>
                    <span>${personaje.description || 'Sin descripción disponible.'}</span>
                </div>
            `;
            
            detallesHTML += `</div>`;
            
            detallePersonaje.innerHTML = detallesHTML;
            loading.style.display = 'none';
            
        } catch (error) {
            console.error('Error al cargar el detalle:', error);
            detallePersonaje.innerHTML = `
                <div class="error-message" style="grid-column: 1 / -1;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error al cargar los detalles</h3>
                    <p>${error.message}</p>
                    <p>ID del personaje: ${idPersonaje}</p>
                </div>
            `;
            loading.style.display = 'none';
        }
    }
    
    // Event Listeners
    btnVolver.addEventListener('click', function() {
        detalleSection.style.display = 'none';
        document.querySelector('.grid-section').style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    btnCargarMas.addEventListener('click', function() {
        if (paginaActual < totalPaginas && !cargando) {
            paginaActual++;
            obtenerPersonajes(paginaActual);
        }
    });
    
    // Inicializar la aplicación
    obtenerPersonajes();
    
    // Añadir funcionalidad de búsqueda rápida con teclado
    document.addEventListener('keydown', function(event) {
        // Tecla Escape para volver a la lista
        if (event.key === 'Escape' && detalleSection.style.display === 'block') {
            btnVolver.click();
        }
        
        // Tecla F5 para recargar
        if (event.key === 'F5') {
            event.preventDefault();
            window.location.reload();
        }
    });
    
    // Mejorar la experiencia en móviles
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
        
        // Añadir feedback táctil a las tarjetas
        const cards = document.querySelectorAll('.character-card');
        cards.forEach(card => {
            card.style.cursor = 'pointer';
            card.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
            });
            
            card.addEventListener('touchend', function() {
                this.style.transform = '';
            });
        });
    }
    
    // Mostrar información de la API en consola
    console.log('Aplicación Dragon Ball Z iniciada');
    console.log('API Base:', API_BASE);
    console.log('Personajes cargados inicialmente:', todosPersonajes.length);
});