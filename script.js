// Arreglo global de productos - Carga datos de localStorage si existen
let productos = JSON.parse(localStorage.getItem("inventario_productos")) || [];

// Variables de estado para los filtros
let filtroBajoStock = false;

// Al cargar la página, pintamos los datos guardados
document.addEventListener("DOMContentLoaded", () => {
    actualizarInterfaz(productos);
});

function agregarProducto() {
    // 1. Capturar los valores de los inputs
    let inputCodigo = document.getElementById("codigo").value.trim().toUpperCase();
    let inputNombre = document.getElementById("nombre").value.trim();
    let inputPrecio = parseFloat(document.getElementById("precio").value);
    let inputCantidad = parseInt(document.getElementById("cantidad").value);

    // 2. Validaciones estrictas
    if (inputCodigo === "" || inputNombre === "" || isNaN(inputPrecio) || isNaN(inputCantidad)) {
        alert("Por favor, complete todos los campos con valores válidos.");
        return;
    }

    if (inputPrecio <= 0 || inputCantidad <= 0) {
        alert("El precio y el stock deben ser mayores a 0.");
        return;
    }

    // Validar que el código no esté repetido
    let codigoExiste = productos.some(p => p.codigo === inputCodigo);
    if (codigoExiste) {
        alert(`El código "${inputCodigo}" ya está registrado para otro producto.`);
        return;
    }

    // 3. Crear el objeto producto estructurado
    let nuevoProducto = {
        codigo: inputCodigo,
        nombre: inputNombre,
        precio: inputPrecio,
        stock: inputCantidad
    };

    // 4. Insertar al arreglo y guardar
    productos.push(nuevoProducto);
    guardarEnLocalStorage();

    // 5. Limpiar el formulario
    document.getElementById("codigo").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("precio").value = "";
    document.getElementById("cantidad").value = "";
    document.getElementById("codigo").focus();

    // 6. Refrescar la vista
    filtrarProductos();
}

// Controladores para modificar el stock (+ / -)
function cambiarStock(codigo, cantidadAModificar) {
    let producto = productos.find(p => p.codigo === codigo);
    
    if (producto) {
        if (producto.stock + cantidadAModificar < 0) {
            alert("El stock no puede quedar en un valor negativo.");
            return;
        }
        producto.stock += cantidadAModificar;
        guardarEnLocalStorage();
        filtrarProductos();
    }
}

// Eliminar un producto del arreglo
function eliminarProducto(codigo) {
    if (confirm(`¿Está seguro de eliminar el producto con código ${codigo}?`)) {
        productos = productos.filter(p => p.codigo !== codigo);
        guardarEnLocalStorage();
        filtrarProductos();
    }
}

// Alternar el estado del botón de filtro de bajo inventario
function alternarFiltroStock() {
    filtroBajoStock = !filtroBajoStock;
    let btn = document.getElementById("btn-filtro-stock");
    
    if (filtroBajoStock) {
        btn.classList.add("activo");
        btn.innerText = "Ver Todo el Inventario";
    } else {
        btn.classList.remove("activo");
        btn.innerText = "Ver Bajo Stock (<5)";
    }
    filtrarProductos();
}

// Centraliza las búsquedas y los filtros antes de renderizar
function filtrarProductos() {
    let textoBusqueda = document.getElementById("buscador").value.toLowerCase();

    // Filtramos usando métodos de arrays (.filter e .includes)
    let productosFiltrados = productos.filter(p => {
        let coincideNombre = p.nombre.toLowerCase().includes(textoBusqueda);
        let coincideBajoStock = filtroBajoStock ? p.stock < 5 : true;
        return coincideNombre && coincideBajoStock;
    });

    actualizarInterfaz(productosFiltrados);
}

// Guarda el estado actual en el almacenamiento del navegador
function guardarEnLocalStorage() {
    localStorage.setItem("inventario_productos", JSON.stringify(productos));
}

// Renderiza los datos en la tabla y calcula las estadísticas globales
function actualizarInterfaz(listaAVisualizar) {
    let tablaBody = document.getElementById("tabla-body");
    tablaBody.innerHTML = ""; 

    let totalInventario = 0;
    let mayorValor = 0;
    let productoMayor = "";

    // 1. Calcular estadísticas basándose SIEMPRE en el arreglo GLOBAL original
    productos.forEach(p => {
        let valorSubtotal = p.precio * p.stock;
        totalInventario += valorSubtotal;

        if (valorSubtotal > mayorValor) {
            mayorValor = valorSubtotal;
            productoMayor = p.nombre;
        }
    });

    // 2. Pintar únicamente los productos que pasan el filtro en la tabla
    listaAVisualizar.forEach(p => {
        let subtotal = p.precio * p.stock;
        let claseStock = p.stock < 5 ? "bajo-stock" : "";

        let fila = `<tr>
            <td>${p.codigo}</td>
            <td>${p.nombre}</td>
            <td>Q ${p.precio.toFixed(2)}</td>
            <td class="${claseStock}">${p.stock} ${p.stock < 5 ? '⚠️' : ''}</td>
            <td>Q ${subtotal.toFixed(2)}</td>
            <td>
                <button class="btn-accion btn-mas" onclick="cambiarStock('${p.codigo}', 1)">+</button>
                <button class="btn-accion btn-menos" onclick="cambiarStock('${p.codigo}', -1)">-</button>
                <button class="btn-accion btn-eliminar" onclick="eliminarProducto('${p.codigo}')">🗑️</button>
            </td>
        </tr>`;
        
        tablaBody.innerHTML += fila;
    });

    // 3. Actualizar el panel de resumen
    document.getElementById("total-inventario").innerText = "Q " + totalInventario.toFixed(2);
    if (productoMayor !== "") {
        document.getElementById("producto-mayor").innerText = `${productoMayor} (Q ${mayorValor.toFixed(2)})`;
    } else {
        document.getElementById("producto-mayor").innerText = "N/A";
    }
}