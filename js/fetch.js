// URL base de la API
const API_URL = 'http://localhost:3000/api';

/**
 * Obtener todos los productos
 * @returns {Promise} Lista de productos
 */
async function obtenerProductos() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al obtener productos:', error);
        mostrarMensaje('Error al cargar los productos', 'error');
        return [];
    }
}

/**
 * Crear un nuevo producto
 * @param {Object} datosProducto - Datos del producto {nombre, precio, stock, descripcion}
 * @returns {Promise} Producto creado
 */
async function crearProducto(datosProducto) {
    try {
        // Validar campos requeridos
        if (!datosProducto.nombre || !datosProducto.precio || !datosProducto.descripcion) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosProducto)
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const nuevoProducto = await response.json();
        mostrarMensaje('Producto creado exitosamente', 'success');
        return nuevoProducto;
    } catch (error) {
        console.error('Error al crear producto:', error);
        mostrarMensaje('Error al crear el producto', 'error');
        return null;
    }
}

/**
 * Actualizar un producto existente
 * @param {number} id - ID del producto
 * @param {Object} datosProducto - Datos actualizados del producto
 * @returns {Promise} Producto actualizado
 */
async function actualizarProducto(id, datosProducto) {
    try {
        // Validar campos requeridos
        if (!datosProducto.nombre || !datosProducto.precio || !datosProducto.descripcion) {
            mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
            return null;
        }

        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosProducto)
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const productoActualizado = await response.json();
        mostrarMensaje('Producto actualizado exitosamente', 'success');
        return productoActualizado;
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        mostrarMensaje('Error al actualizar el producto', 'error');
        return null;
    }
}

/**
 * Eliminar un producto
 * @param {number} id - ID del producto a eliminar
 * @returns {Promise} Respuesta del servidor
 */
async function eliminarProducto(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        mostrarMensaje('Producto eliminado exitosamente', 'success');
        return await response.json();
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        mostrarMensaje('Error al eliminar el producto', 'error');
        return null;
    }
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
    let contenedor = document.getElementById('mensaje-alerta');
    if (!contenedor) {
        contenedor = document.createElement('div');
        contenedor.id = 'mensaje-alerta';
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

/**
 * Validar que sea un número válido
 * @param {number} valor - Valor a validar
 * @returns {boolean} True si es válido
 */
function validarNumero(valor) {
    return !isNaN(valor) && valor > 0;
}
