// URL base de la API
const API_URL = 'http://localhost:3000/api';

/**
 * Obtener todos los usuarios
 * @returns {Promise} Lista de usuarios
 */
async function obtenerUsuarios() {
    try {
        const response = await fetch(`${API_URL}/usuarios`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        const usuarios = await response.json();
        console.log('Usuarios recibidos del backend:', usuarios);
        return usuarios;
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        mostrarMensaje('Error al cargar los usuarios', 'error');
        return [];
    }
}

/**
 * Crear un nuevo usuario
 * @param {Object} datosUsuario - Datos del usuario
 * @returns {Promise} Usuario creado
 */
async function crearUsuario(datosUsuario) {
    try {
        // Validar campos requeridos
        if (!datosUsuario.usuario || !datosUsuario.contrasena || !datosUsuario.rol) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        console.log('Enviando usuario al backend:', datosUsuario);

        const response = await fetch(`${API_URL}/usuarios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosUsuario)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error del backend:', errorText);
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const nuevoUsuario = await response.json();
        console.log('Usuario creado - respuesta del backend:', nuevoUsuario);
        
        mostrarMensaje('Usuario creado exitosamente', 'success');
        return nuevoUsuario;
    } catch (error) {
        console.error('Error al crear usuario:', error);
        mostrarMensaje('Error al crear el usuario', 'error');
        return null;
    }
}

/**
 * Actualizar un usuario existente
 * @param {number} id - ID del usuario
 * @param {Object} datosUsuario - Datos actualizados del usuario
 * @returns {Promise} Usuario actualizado
 */
async function actualizarUsuario(id, datosUsuario) {
    try {
        if (!datosUsuario.usuario || !datosUsuario.rol) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        console.log('Actualizando usuario ID:', id, 'con datos:', datosUsuario);

        const response = await fetch(`${API_URL}/usuarios/${parseInt(id)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosUsuario)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error del backend:', errorText);
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const usuarioActualizado = await response.json();
        console.log('Usuario actualizado:', usuarioActualizado);
        
        mostrarMensaje('Usuario actualizado exitosamente', 'success');
        return usuarioActualizado;
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        mostrarMensaje('Error al actualizar el usuario', 'error');
        return null;
    }
}

/**
 * Eliminar un usuario
 * @param {number} id - ID del usuario a eliminar
 * @returns {Promise} Respuesta del servidor
 */
async function eliminarUsuario(id) {
    try {
        console.log('Eliminando usuario con ID:', id, 'tipo:', typeof id);
        
        // Validar que el ID no sea undefined, null, NaN o vacío
        if (!id || id === 'undefined' || id === 'null' || isNaN(Number(id))) {
            console.error('ID inválido recibido:', id);
            mostrarMensaje('Error: ID de usuario inválido', 'error');
            return null;
        }
        
        const url = `${API_URL}/usuarios/${parseInt(id)}`;
        console.log('URL DELETE:', url);

        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Error del servidor:', errorData);
            throw new Error(errorData.mensaje || `Error en la solicitud: ${response.status}`);
        }

        const resultado = await response.json();
        console.log('Usuario eliminado:', resultado);
        mostrarMensaje('Usuario eliminado exitosamente', 'success');
        return resultado;
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        mostrarMensaje(`Error al eliminar el usuario: ${error.message}`, 'error');
        return null;
    }
}

/**
 * Obtener nombre del rol con estilos
 * @param {string} rol - Rol del usuario
 * @returns {string} HTML del badge
 */
function obtenerBadgeRol(rol) {
    const rolLower = rol.toLowerCase();
    let clase = 'badge-secondary';
    let nombre = rol;

    switch (rolLower) {
        case 'administrador':
            clase = 'badge-danger';
            nombre = 'Administrador';
            break;
        case 'vendedor':
            clase = 'badge-primary';
            nombre = 'Vendedor';
            break;
        case 'cajero':
            clase = 'badge-success';
            nombre = 'Cajero';
            break;
        default:
            nombre = rol;
    }

    return `<span class="badge ${clase}">${nombre}</span>`;
}

/**
 * Formatear fecha a formato local
 * @param {string} fecha - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatearFecha(fecha) {
    if (!fecha) return 'N/A';
    try {
        const date = new Date(fecha);
        return date.toLocaleDateString('es-CO');
    } catch (error) {
        console.error('Error al formatear fecha:', error);
        return fecha;
    }
}

/**
 * Formatear moneda a formato local
 * @param {number} valor - Valor a formatear
 * @returns {string} Valor formateado
 */
function formatearMonedaLocal(valor) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP'
    }).format(valor);
}

/**
 * Validar contraseña
 * @param {string} contrasena - Contraseña a validar
 * @returns {boolean} True si es válida
 */
function validarContrasena(contrasena) {
    if (!contrasena || contrasena.length < 6) {
        return false;
    }
    return true;
}

/**
 * Mostrar mensaje global
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo (success, error, warning, info)
 */
function mostrarMensaje(mensaje, tipo = 'success') {
    const contenedor = document.getElementById('contenedor-mensajes') || document.body;
    const alerta = document.createElement('div');
    const claseName = tipo === 'success' ? 'alert-success' : 
                      tipo === 'error' ? 'alert-danger' : 
                      tipo === 'warning' ? 'alert-warning' : 'alert-info';
    
    alerta.className = `alert ${claseName} alert-dismissible fade show position-fixed`;
    alerta.style.top = '20px';
    alerta.style.right = '20px';
    alerta.style.zIndex = '9999';
    alerta.style.minWidth = '300px';
    alerta.setAttribute('role', 'alert');
    alerta.innerHTML = `
        ${mensaje}
        <button type="button" class="close" data-dismiss="alert" aria-label="Close">
            <span aria-hidden="true">&times;</span>
        </button>
    `;

    document.body.appendChild(alerta);

    setTimeout(() => {
        alerta.remove();
    }, 5000);
}
