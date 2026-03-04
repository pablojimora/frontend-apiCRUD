// URL base de la API
const API_URL = 'http://localhost:3000/api';

/**
 * Obtener todos los clientes
 * @returns {Promise} Lista de clientes
 */
async function obtenerClientes() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al obtener clientes:', error);
        mostrarMensaje('Error al cargar los clientes', 'error');
        return [];
    }
}

/**
 * Crear un nuevo cliente
 * @param {Object} datosCliente - Datos del cliente
 * @returns {Promise} Cliente creado
 */
async function crearCliente(datosCliente) {
    try {
        // Validar campos requeridos
        if (!datosCliente.nombre || !datosCliente.apellido || !datosCliente.email || !datosCliente.celular || !datosCliente.direccion) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        // Validar email
        if (!validarEmail(datosCliente.email)) {
            mostrarMensaje('Por favor ingresa un email válido', 'error');
            return null;
        }

        const response = await fetch(`${API_URL}/clientes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosCliente)
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const nuevoCliente = await response.json();
        mostrarMensaje('Cliente creado exitosamente', 'success');
        return nuevoCliente;
    } catch (error) {
        console.error('Error al crear cliente:', error);
        mostrarMensaje('Error al crear el cliente', 'error');
        return null;
    }
}

/**
 * Actualizar un cliente existente
 * @param {number} id - ID del cliente
 * @param {Object} datosCliente - Datos actualizados del cliente
 * @returns {Promise} Cliente actualizado
 */
async function actualizarCliente(id, datosCliente) {
    try {
        // Validar campos requeridos
        if (!datosCliente.nombre || !datosCliente.apellido || !datosCliente.email || !datosCliente.celular || !datosCliente.direccion) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        // Validar email
        if (!validarEmail(datosCliente.email)) {
            mostrarMensaje('Por favor ingresa un email válido', 'error');
            return null;
        }

        const response = await fetch(`${API_URL}/clientes/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosCliente)
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const clienteActualizado = await response.json();
        mostrarMensaje('Cliente actualizado exitosamente', 'success');
        return clienteActualizado;
    } catch (error) {
        console.error('Error al actualizar cliente:', error);
        mostrarMensaje('Error al actualizar el cliente', 'error');
        return null;
    }
}

/**
 * Eliminar un cliente
 * @param {number} id - ID del cliente a eliminar
 * @returns {Promise} Respuesta del servidor
 */
async function eliminarCliente(id) {
    try {
        const response = await fetch(`${API_URL}/clientes/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        mostrarMensaje('Cliente eliminado exitosamente', 'success');
        return await response.json();
    } catch (error) {
        console.error('Error al eliminar cliente:', error);
        mostrarMensaje('Error al eliminar el cliente', 'error');
        return null;
    }
}

/**
 * Validar formato de email
 * @param {string} email - Email a validar
 * @returns {boolean} True si es válido
 */
function validarEmail(email) {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(email);
}

/**
 * Mostrar mensaje de éxito o error
 * @param {string} mensaje - Texto del mensaje
 * @param {string} tipo - 'success' o 'error'
 */
function mostrarMensaje(mensaje, tipo = 'success') {
    // Crear elemento de alerta
    const alerta = document.createElement('div');
    const claseName = tipo === 'success' ? 'alert-success' : 'alert-danger';
    
    alerta.className = `alert ${claseName} alert-dismissible fade show`;
    alerta.setAttribute('role', 'alert');
    alerta.innerHTML = `
        ${mensaje}
        <button type="button" class="close" data-dismiss="alert" aria-label="Close">
            <span aria-hidden="true">&times;</span>
        </button>
    `;

    // Encontrar el contenedor de mensajes o crearlo
    let contenedor = document.getElementById('contenedor-mensajes');
    if (!contenedor) {
        contenedor = document.createElement('div');
        contenedor.id = 'contenedor-mensajes';
        contenedor.style.position = 'fixed';
        contenedor.style.top = '20px';
        contenedor.style.right = '20px';
        contenedor.style.zIndex = '9999';
        contenedor.style.minWidth = '300px';
        document.body.appendChild(contenedor);
    }

    contenedor.appendChild(alerta);

    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        alerta.remove();
    }, 5000);
}

/**
 * Validar que un campo no esté vacío
 * @param {string} valor - Valor a validar
 * @returns {boolean} True si es válido
 */
function validarCampoRequerido(valor) {
    return valor && valor.trim().length > 0;
}
