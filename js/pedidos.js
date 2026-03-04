// URL base de la API
const API_URL = 'http://localhost:3000/api';

/**
 * Obtener todos los pedidos
 * @returns {Promise} Lista de pedidos
 */
async function obtenerPedidos() {
    try {
        const response = await fetch(`${API_URL}/pedidos`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        let pedidos = await response.json();
        
        console.log('Pedidos recibidos del backend:', pedidos);
        
        // Obtener clientes para enriquecer los datos
        const clientes = await obtenerClientesParaPedido();
        
        // Mapear datos de clientes a pedidos y normalizar el ID
        pedidos = pedidos.map(pedido => {
            // IMPORTANTE: El backend usa 'id', no 'id_pedido'
            const idPedido = pedido.id || pedido.id_pedido;
            const idCliente = pedido.id_cliente || pedido.idCliente;
            
            const cliente = clientes.find(c => c.id_cliente === idCliente);
            
            // CRÍTICO: El backend NO está guardando el total
            // Debemos calcularlo desde detalle_pedido
            let total = pedido.total;
            
            console.log('Pedido original:', {
                id: idPedido,
                total: pedido.total,
                total_type: typeof pedido.total,
                detalle_pedido: pedido.detalle_pedido,
                productos: pedido.productos
            });
            
            // Si el total es 0 o null/undefined, calcular desde los detalles
            if (!total || total === 0 || total === null || total === undefined) {
                console.warn('🔴 Total es 0 o inválido para pedido', idPedido, '- calculando desde detalles');
                
                // Intentar calcular desde detalle_pedido
                if (pedido.detalle_pedido && Array.isArray(pedido.detalle_pedido)) {
                    total = pedido.detalle_pedido.reduce((sum, detalle) => {
                        const precio = parseFloat(detalle.precio) || 0;
                        const cantidad = parseInt(detalle.cantidad) || 0;
                        const subtotal = precio * cantidad;
                        console.log(`  - ${detalle.id_producto}: ${precio} x ${cantidad} = ${subtotal}`);
                        return sum + subtotal;
                    }, 0);
                    console.log(`✅ Total calculado desde detalle_pedido: ${total}`);
                }
                // Intentar calcular desde productos si existe
                else if (pedido.productos && Array.isArray(pedido.productos)) {
                    total = pedido.productos.reduce((sum, producto) => {
                        const precio = parseFloat(producto.precio) || 0;
                        const cantidad = parseInt(producto.cantidad) || 0;
                        const subtotal = precio * cantidad;
                        console.log(`  - ${producto.id_producto}: ${precio} x ${cantidad} = ${subtotal}`);
                        return sum + subtotal;
                    }, 0);
                    console.log(`✅ Total calculado desde productos: ${total}`);
                }
                else {
                    console.log('⚠️ No hay detalles ni productos para calcular total, usando 0');
                    total = 0;
                }
            }
            
            // Asegurar que es un número válido
            total = parseFloat(total);
            if (isNaN(total)) {
                console.error('❌ Total es NaN para pedido', idPedido);
                total = 0;
            }
            
            console.log(`📊 Total final para pedido ${idPedido}: $${total}`);
            
            return {
                ...pedido,
                id: idPedido,          // Mantener el ID original del backend
                id_pedido: idPedido,  // Asegurar que siempre existe id_pedido para compatibilidad
                id_cliente: idCliente, // Asegurar que siempre existe id_cliente
                total: total, // El total ya fue convertido a número
                cliente_nombre: cliente ? `${cliente.nombre} ${cliente.apellido}` : 'N/A',
                cliente_email: cliente ? cliente.email : 'N/A'
            };
        });
        
        console.log('Pedidos procesados:', pedidos);
        
        return pedidos;
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        mostrarMensaje('Error al cargar los pedidos', 'error');
        return [];
    }
}

/**
 * Obtener clientes para el dropdown
 * @returns {Promise} Lista de clientes
 */
async function obtenerClientesParaPedido() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al obtener clientes:', error);
        return [];
    }
}

/**
 * Obtener productos para agregar al pedido
 * @returns {Promise} Lista de productos
 */
async function obtenerProductosParaPedido() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al obtener productos:', error);
        return [];
    }
}

/**
 * Crear un nuevo pedido
 * @param {Object} datosPedido - Datos del pedido
 * @returns {Promise} Pedido creado
 */
async function crearPedido(datosPedido) {
    try {
        // Validar campos requeridos
        if (!datosPedido.id_cliente || !datosPedido.productos || datosPedido.productos.length === 0) {
            mostrarMensaje('Por favor selecciona un cliente y agrega al menos un producto', 'error');
            return null;
        }

        console.log('Enviando pedido al backend:', datosPedido);

        const response = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosPedido)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error del backend:', errorText);
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const nuevoPedido = await response.json();
        console.log('Pedido creado - respuesta del backend:', nuevoPedido);
        console.log('Total del pedido creado:', nuevoPedido.total);
        
        mostrarMensaje('Pedido creado exitosamente', 'success');
        return nuevoPedido;
    } catch (error) {
        console.error('Error al crear pedido:', error);
        mostrarMensaje('Error al crear el pedido', 'error');
        return null;
    }
}

/**
 * Actualizar un pedido existente
 * @param {number} id - ID del pedido
 * @param {Object} datosPedido - Datos actualizados del pedido
 * @returns {Promise} Pedido actualizado
 */
async function actualizarPedido(id, datosPedido) {
    try {
        if (!datosPedido.id_cliente || !datosPedido.productos || datosPedido.productos.length === 0) {
            mostrarMensaje('Por favor selecciona un cliente y agrega al menos un producto', 'error');
            return null;
        }

        const response = await fetch(`${API_URL}/pedidos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datosPedido)
        });

        if (!response.ok) {
            throw new Error(`Error en la solicitud: ${response.status}`);
        }

        const pedidoActualizado = await response.json();
        mostrarMensaje('Pedido actualizado exitosamente', 'success');
        return pedidoActualizado;
    } catch (error) {
        console.error('Error al actualizar pedido:', error);
        mostrarMensaje('Error al actualizar el pedido', 'error');
        return null;
    }
}

/**
 * Cambiar estado del pedido
 * @param {number} id - ID del pedido
 * @param {string} nuevoEstado - Nuevo estado (pendiente, procesando, completado, cancelado)
 * @returns {Promise} Pedido actualizado
 */
async function cambiarEstadoPedido(id, nuevoEstado) {
    try {
        console.log('Cambiando estado del pedido ID:', id, 'tipo:', typeof id, 'a:', nuevoEstado);
        
        // Validar que el ID no sea undefined, null, NaN o vacío
        if (!id || id === 'undefined' || id === 'null' || isNaN(Number(id))) {
            console.error('ID inválido recibido:', id);
            mostrarMensaje('Error: ID de pedido inválido', 'error');
            return null;
        }
        
        const estadosValidos = ['pendiente', 'procesando', 'completado', 'cancelado'];
        if (!estadosValidos.includes(nuevoEstado)) {
            mostrarMensaje('Estado inválido', 'error');
            return null;
        }

        const url = `${API_URL}/pedidos/${parseInt(id)}/estado`;
        console.log('URL PATCH:', url);
        console.log('Body:', JSON.stringify({ estado: nuevoEstado }));

        const response = await fetch(url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Error del servidor:', errorData);
            throw new Error(errorData.mensaje || `Error en la solicitud: ${response.status}`);
        }

        const pedidoActualizado = await response.json();
        console.log('Pedido actualizado:', pedidoActualizado);
        mostrarMensaje('Estado del pedido actualizado exitosamente', 'success');
        return pedidoActualizado;
    } catch (error) {
        console.error('Error al cambiar estado del pedido:', error);
        mostrarMensaje(`Error al cambiar el estado del pedido: ${error.message}`, 'error');
        return null;
    }
}

/**
 * Eliminar un pedido
 * @param {number} id - ID del pedido a eliminar
 * @returns {Promise} Respuesta del servidor
 */
async function eliminarPedido(id) {
    try {
        console.log('Eliminando pedido con ID:', id, 'tipo:', typeof id);
        
        // Validar que el ID no sea undefined, null, NaN o vacío
        if (!id || id === 'undefined' || id === 'null' || isNaN(Number(id))) {
            console.error('ID inválido recibido:', id);
            mostrarMensaje('Error: ID de pedido inválido', 'error');
            return null;
        }
        
        const url = `${API_URL}/pedidos/${parseInt(id)}`;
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
        console.log('Pedido eliminado:', resultado);
        mostrarMensaje('Pedido eliminado exitosamente', 'success');
        return resultado;
    } catch (error) {
        console.error('Error al eliminar pedido:', error);
        mostrarMensaje(`Error al eliminar el pedido: ${error.message}`, 'error');
        return null;
    }
}

/**
 * Obtener el estado con color de badge
 * @param {string} estado - Estado del pedido
 * @returns {string} HTML del badge
 */
function obtenerBadgeEstado(estado) {
    const estadoLower = estado.toLowerCase();
    let clase = 'badge-secondary';

    switch (estadoLower) {
        case 'pendiente':
            clase = 'badge-warning';
            break;
        case 'procesando':
            clase = 'badge-info';
            break;
        case 'completado':
            clase = 'badge-success';
            break;
        case 'cancelado':
            clase = 'badge-danger';
            break;
    }

    return `<span class="badge ${clase}">${estado}</span>`;
}

/**
 * Mostrar mensaje de éxito o error
 * @param {string} mensaje - Texto del mensaje
 * @param {string} tipo - 'success' o 'error'
 */
function mostrarMensaje(mensaje, tipo = 'success') {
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

    setTimeout(() => {
        alerta.remove();
    }, 5000);
}

/**
 * Formatear moneda
 * @param {number} valor - Valor a formatear
 * @returns {string} Valor formateado
 */
function formatearMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP'
    }).format(valor);
}

/**
 * Formatear fecha
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {string} Fecha formateada
 */
function formatearFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO');
}
