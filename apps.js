// ======================= app.js =======================
// Lógica del "Hacer pedido" para playeras.
// Lee el formulario, calcula total (modelo * cantidad + extras + envío)
// y muestra un resumen en pantalla.

/** Utilidad: formatea a moneda MXN */
function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

/** Utilidad: toma precio desde data-precio (en checks) o value (en options) */
function getPrecioFromElement(el) {
    if (!el) return 0;
    let rawPrice = el.dataset?.precio;
    if (typeof rawPrice === 'undefined' || rawPrice === '') {
        rawPrice = el.value;
    }
    const price = Number(rawPrice);
    return isNaN(price) ? 0 : price;
}

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos
    const form = document.getElementById('formPedido');
    const outNombre = document.getElementById('outNombre');
    const outLista = document.getElementById('outLista');
    const outTotal = document.getElementById('outTotal');
    const resumenPedido = document.getElementById('resumenPedido');

    // Banner promo
    const btnPromo = document.getElementById('btnPromo');
    const banner = document.getElementById('banner');

    // === Mostrar/Ocultar banner ===
    if (btnPromo && banner) {
        btnPromo.addEventListener('click', () => {
            const visible = banner.style.display !== 'none';
            banner.style.display = visible ? 'none' : 'block';
            btnPromo.textContent = visible ? 'Mostrar Promo' : 'Ocultar Promo';
        });
    }

    // === Lógica del formulario ===
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // 1) Campos
            const nombre = (document.getElementById('nombreCliente')?.value || '').trim();
            const selModelo = document.getElementById('selModelo');
            const selTalla = document.getElementById('selTalla');
            const selColor = document.getElementById('selColor');
            const cantidad = Number(document.getElementById('inpCantidad')?.value || 0);

            // Validación mínima
            if (!nombre || !selModelo?.value || !selTalla?.value || !selColor?.value || cantidad < 1) {
                alert('Completa nombre, modelo, talla, color y cantidad (mínimo 1).');
                return;
            }

            // 2) Precio base (las opciones usan value con número)
            const optModelo = selModelo.options[selModelo.selectedIndex];
            const precioModelo = getPrecioFromElement(optModelo);
            let total = precioModelo * cantidad;

            // Lista resumen
            const listaResumen = [];
            listaResumen.push(`
        <li class="list-group-item d-flex justify-content-between">
          <span>${cantidad} x ${optModelo.text}</span>
          <span>${toMXN(precioModelo * cantidad)}</span>
        </li>
      `);

            // 3) Extras / personalización
            const chkNombreNumero = document.getElementById('chkNombreNumero');
            const chkParcheLiga = document.getElementById('chkParcheLiga');

            if (chkNombreNumero && chkNombreNumero.checked) {
                const precioExtra = getPrecioFromElement(chkNombreNumero);
                total += precioExtra;
                listaResumen.push(`
          <li class="list-group-item d-flex justify-content-between">
            <span>Personalización (Nombre/Número)</span>
            <span>+${toMXN(precioExtra)}</span>
          </li>
        `);
            }

            if (chkParcheLiga && chkParcheLiga.checked) {
                const precioExtra = getPrecioFromElement(chkParcheLiga);
                total += precioExtra;
                listaResumen.push(`
          <li class="list-group-item d-flex justify-content-between">
            <span>Parche de Liga</span>
            <span>+${toMXN(precioExtra)}</span>
          </li>
        `);
            }

            // 4) Envío e instrucciones
            const selEnvio = document.getElementById('selEnvio');
            const envio = selEnvio ? Number(selEnvio.value || 0) : 0;
            if (envio > 0) {
                total += envio;
                listaResumen.push(`
          <li class="list-group-item d-flex justify-content-between">
            <span>Envío</span>
            <span>${toMXN(envio)}</span>
          </li>
        `);
            } else {
                listaResumen.push(`
          <li class="list-group-item d-flex justify-content-between">
            <span>Recoger en tienda</span>
            <span>${toMXN(0)}</span>
          </li>
        `);
            }

            const instrucciones = (document.getElementById('txtInstrucciones')?.value || '').trim();
            if (instrucciones) {
                listaResumen.push(`
          <li class="list-group-item">
            <strong>Instrucciones:</strong><br />
            ${instrucciones}
          </li>
        `);
            }

            // 5) Mostrar resultados en el aside
            outNombre.textContent = nombre;
            outLista.innerHTML = listaResumen.join('');
            outTotal.textContent = toMXN(total);
            resumenPedido.style.display = 'block';

            // Opcional: reset parcial o total
            // form.reset();
        });
    }
});

// =====================================================
// === CARRITO DE COMPRAS ===
// =====================================================
let carrito = [];

// Referencias
const contadorCarrito = document.getElementById('contadorCarrito');
const listaCarrito = document.getElementById('listaCarrito');
const totalCarrito = document.getElementById('totalCarrito');
const btnVaciarCarrito = document.getElementById('btnVaciarCarrito');
const btnConfirmarCompra = document.getElementById('btnConfirmarCompra');

// Función para renderizar carrito
function renderCarrito() {
    listaCarrito.innerHTML = '';
    let total = 0;

    carrito.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.innerHTML = `
      <div>
        <strong>${item.modelo}</strong><br>
        <small>${item.talla} - ${item.color} x${item.cantidad}</small>
      </div>
      <div>
        <span>${toMXN(item.total)}</span>
        <button class="btn btn-sm btn-outline-danger ms-2" onclick="eliminarDelCarrito(${index})">✖</button>
      </div>
    `;
        listaCarrito.appendChild(li);
        total += item.total;
    });

    totalCarrito.textContent = toMXN(total);
    contadorCarrito.textContent = carrito.length;
}

// Eliminar producto individual
function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    renderCarrito();
}

// Vaciar carrito
if (btnVaciarCarrito) {
    btnVaciarCarrito.addEventListener('click', () => {
        carrito = [];
        renderCarrito();
    });
}

// Confirmar compra
if (btnConfirmarCompra) {
    btnConfirmarCompra.addEventListener('click', () => {
        if (carrito.length === 0) {
            alert('Tu carrito está vacío.');
            return;
        }
        alert('✅ ¡Compra confirmada! Gracias por apoyar al FC Barcelona 💙❤️');
        carrito = [];
        renderCarrito();
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalCarrito'));
        modal.hide();
    });
}

// === Integrar con el formulario existente ===
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        // Código original de pedido...
        // (ya incluido arriba, no se borra nada)

        // Añadimos producto al carrito
        const item = {
            nombre,
            modelo: optModelo.text,
            talla: selTalla.value,
            color: selColor.value,
            cantidad,
            total
        };
        carrito.push(item);
        renderCarrito();

        alert('Producto agregado al carrito 🛒');
        form.reset();
    });
}
