let db_clientes = JSON.parse(localStorage.getItem('fact_clientes')) || [];
let db_productos = JSON.parse(localStorage.getItem('fact_productos')) || [];
let carrito = [];

document.addEventListener('DOMContentLoaded', () => {
    actualizarListasDB();
    refrescarSelectProductos();
    resetFecha();

    document.getElementById('form-clientes').onsubmit = (e) => {
        e.preventDefault();
        db_clientes.push({
            nombre: document.getElementById('reg-cli-nombre').value,
            ruc: document.getElementById('reg-cli-ruc').value
        });
        guardarYRefrescar();
        e.target.reset();
    };

    document.getElementById('form-productos').onsubmit = (e) => {
        e.preventDefault();
        db_productos.push({
            nombre: document.getElementById('reg-prod-nombre').value,
            precio: parseFloat(document.getElementById('reg-prod-precio').value)
        });
        guardarYRefrescar();
        e.target.reset();
    };
});

function guardarYRefrescar() {
    localStorage.setItem('fact_clientes', JSON.stringify(db_clientes));
    localStorage.setItem('fact_productos', JSON.stringify(db_productos));
    actualizarListasDB();
    refrescarSelectProductos();
}

function mostrarSeccion(id) {
    document.querySelectorAll('.modulo-seccion').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById(`seccion-${id}`).style.display = 'block';
    document.getElementById(`btn-nav-${id}`).classList.add('active');
}

function eliminarCliente(index) {
    if(confirm("¿Seguro que desea eliminar este cliente?")) {
        db_clientes.splice(index, 1);
        guardarYRefrescar();
    }
}

function eliminarProducto(index) {
    if(confirm("¿Seguro que desea eliminar este producto?")) {
        db_productos.splice(index, 1);
        guardarYRefrescar();
    }
}

function actualizarListasDB() {
    document.getElementById('db-lista-clientes').innerHTML = db_clientes.map((c, i) => 
        `<tr><td>${c.nombre}</td><td>${c.ruc}</td><td class="no-print"><button onclick="eliminarCliente(${i})" class="btn-del">Eliminar</button></td></tr>`).join('');
    
    document.getElementById('db-lista-productos').innerHTML = db_productos.map((p, i) => 
        `<tr><td>${p.nombre}</td><td>${p.precio.toLocaleString()}</td><td class="no-print"><button onclick="eliminarProducto(${i})" class="btn-del">Eliminar</button></td></tr>`).join('');
}

function nuevaVenta() {
    carrito = [];
    document.getElementById('txt-cliente-nombre').textContent = '---';
    document.getElementById('txt-cliente-ruc').textContent = '---';
    document.getElementById('input-buscar-ruc').value = '';
    document.getElementById('nro-factura').textContent = `Nº ${Math.floor(Math.random()*9000+1000)}`;
    renderCarrito();
    resetFecha();
}

function finalizarVenta() {
    if (document.getElementById('txt-cliente-ruc').textContent === '---') return alert("Seleccione un cliente.");
    if (carrito.length === 0) return alert("El carrito está vacío.");
    window.print();
    if(confirm("¿Desea limpiar la pantalla para una nueva venta?")) nuevaVenta();
}

function imprimirReporte() { window.print(); }

function buscarCliente() {
    const ruc = document.getElementById('input-buscar-ruc').value;
    const encontrado = db_clientes.find(c => c.ruc === ruc);
    if (encontrado) {
        document.getElementById('txt-cliente-nombre').textContent = encontrado.nombre;
        document.getElementById('txt-cliente-ruc').textContent = encontrado.ruc;
    } else { alert("No encontrado."); }
}

function refrescarSelectProductos() {
    const select = document.getElementById('select-productos-venta');
    select.innerHTML = '<option value="">Seleccione producto...</option>' +
        db_productos.map((p, idx) => `<option value="${idx}">${p.nombre}</option>`).join('');
}

function agregarAlCarrito() {
    const idx = document.getElementById('select-productos-venta').value;
    if (idx === "") return;
    carrito.push({ ...db_productos[idx], cantidad: 1 });
    renderCarrito();
}

function renderCarrito() {
    const tbody = document.getElementById('cuerpo-factura');
    tbody.innerHTML = '';
    let subtotalGral = 0;
    carrito.forEach((item, idx) => {
        const sub = item.cantidad * item.precio;
        subtotalGral += sub;
        tbody.innerHTML += `<tr><td>${item.nombre}</td><td class="text-center">${item.cantidad}</td><td class="text-right">${item.precio.toLocaleString()}</td><td class="text-right">${sub.toLocaleString()}</td><td class="no-print"><button onclick="carrito.splice(${idx},1);renderCarrito()" class="btn-del">X</button></td></tr>`;
    });
    const iva = subtotalGral * 0.10;
    document.getElementById('val-subtotal').textContent = subtotalGral.toLocaleString();
    document.getElementById('val-iva').textContent = iva.toLocaleString();
    document.getElementById('val-total').textContent = (subtotalGral + iva).toLocaleString();
}

function resetFecha() { document.getElementById('fecha-actual').textContent = new Date().toLocaleDateString(); }