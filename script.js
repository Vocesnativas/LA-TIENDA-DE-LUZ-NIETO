/* =====================================================
   LA TIENDA DE LUCY
   Juego educativo de compras y matemáticas
===================================================== */

"use strict";

const productos = [
  { id: "arroz", nombre: "Arroz", icono: "🍚", precio: 2500 },
  { id: "leche", nombre: "Leche", icono: "🥛", precio: 3000 },
  { id: "pan", nombre: "Pan", icono: "🍞", precio: 1500 },
  { id: "manzana", nombre: "Manzana", icono: "🍎", precio: 1200 },
  { id: "banano", nombre: "Banano", icono: "🍌", precio: 800 },
  { id: "huevos", nombre: "Huevos", icono: "🥚", precio: 6000 },
  { id: "jugo", nombre: "Jugo", icono: "🧃", precio: 2200 },
  { id: "galletas", nombre: "Galletas", icono: "🍪", precio: 1800 }
];

const clientes = [
  { nombre: "Mateo", icono: "👦" },
  { nombre: "Sofía", icono: "👧" },
  { nombre: "Samuel", icono: "🧒" },
  { nombre: "Valentina", icono: "👩" },
  { nombre: "Tomás", icono: "👨" },
  { nombre: "Isabella", icono: "👧" }
];

let carrito = [];
let pedidoActual = [];
let total = 0;
let pagoSeleccionado = 0;
let puntos = 0;
let dinero = 0;
let ventasCorrectas = 0;
let ventaLista = false;

const $ = (id) => document.getElementById(id);
const formatoDinero = (valor) => "$" + Number(valor).toLocaleString("es-CO");

function mezclar(lista) {
  return [...lista].sort(() => Math.random() - 0.5);
}

function mostrarModal(icono, titulo, mensaje, textoBoton = "Continuar") {
  $("modalIcon").textContent = icono;
  $("modalTitle").textContent = titulo;
  $("modalMessage").textContent = mensaje;
  $("modalBtn").textContent = textoBoton;
  $("resultModal").classList.add("show");
  $("resultModal").setAttribute("aria-hidden", "false");
}

function cerrarModal() {
  $("resultModal").classList.remove("show");
  $("resultModal").setAttribute("aria-hidden", "true");
}

function actualizarMarcador() {
  $("score").textContent = puntos;
  $("money").textContent = formatoDinero(dinero);
  $("level").textContent = Math.floor(ventasCorrectas / 3) + 1;
}

function crearPedido() {
  const cantidadProductos = Math.min(2 + Math.floor(ventasCorrectas / 3), 4);
  const seleccionados = mezclar(productos).slice(0, cantidadProductos);

  pedidoActual = seleccionados.map((producto) => ({
    id: producto.id,
    cantidad: Math.floor(Math.random() * 2) + 1
  }));

  const cliente = clientes[Math.floor(Math.random() * clientes.length)];
  $("customerRequest").textContent =
    "¡Hola Lucy! Soy " + cliente.nombre + ". Necesito: " +
    pedidoActual.map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      return item.cantidad + " " + producto.nombre.toLowerCase() +
        (item.cantidad > 1 ? "s" : "");
    }).join(", ") + ". ¡Gracias!";

  $("customer-avatar");
  const avatar = document.querySelector(".customer-avatar");
  if (avatar) avatar.textContent = cliente.icono;

  carrito = [];
  total = 0;
  pagoSeleccionado = 0;
  ventaLista = false;
  renderizarCarrito();
  actualizarCaja();
}

function renderizarProductos() {
  $("productsGrid").innerHTML = productos.map((producto) => `
    <article class="product-card">
      <div class="product-icon" aria-hidden="true">${producto.icono}</div>
      <h4>${producto.nombre}</h4>
      <span class="product-price">${formatoDinero(producto.precio)}</span>
      <button class="product-btn" type="button" data-producto="${producto.id}">
        ➕ Agregar
      </button>
    </article>
  `).join("");

  $("productsGrid").querySelectorAll("[data-producto]").forEach((boton) => {
    boton.addEventListener("click", () => agregarProducto(boton.dataset.producto));
  });
}

function agregarProducto(id) {
  if (ventaLista) return;
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;

  const existente = carrito.find((item) => item.id === id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ id, cantidad: 1 });
  }
  renderizarCarrito();
}

function quitarProducto(id) {
  carrito = carrito.filter((item) => item.id !== id);
  renderizarCarrito();
}

function renderizarCarrito() {
  const contenedor = $("cartItems");
  const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  $("cartCount").textContent = cantidad + (cantidad === 1 ? " producto" : " productos");

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p class="empty-cart">El carrito está vacío.</p>';
  } else {
    contenedor.innerHTML = carrito.map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <span class="cart-item-icon">${producto.icono}</span>
            <div>
              <div class="cart-item-name">${producto.nombre} × ${item.cantidad}</div>
              <div class="cart-item-price">${formatoDinero(producto.precio * item.cantidad)}</div>
            </div>
          </div>
          <button class="remove-item" type="button" data-quitar="${item.id}" aria-label="Quitar ${producto.nombre}">
            Quitar
          </button>
        </div>
      `;
    }).join("");

    contenedor.querySelectorAll("[data-quitar]").forEach((boton) => {
      boton.addEventListener("click", () => quitarProducto(boton.dataset.quitar));
    });
  }

  total = carrito.reduce((suma, item) => {
    const producto = productos.find((p) => p.id === item.id);
    return suma + producto.precio * item.cantidad;
  }, 0);

  $("cartTotal").textContent = formatoDinero(total);
}

function pedidoCorrecto() {
  if (carrito.length !== pedidoActual.length) return false;
  return pedidoActual.every((pedido) => {
    const item = carrito.find((producto) => producto.id === pedido.id);
    return item && item.cantidad === pedido.cantidad;
  });
}

function actualizarCaja() {
  $("checkoutTotal").textContent = formatoDinero(total);
  $("changeAmount").textContent = pagoSeleccionado >= total && total > 0
    ? formatoDinero(pagoSeleccionado - total)
    : formatoDinero(0);

  document.querySelectorAll("#moneyOptions button").forEach((boton) => {
    const valor = Number(boton.dataset.money);
    boton.classList.toggle("selected", valor === pagoSeleccionado);
    boton.setAttribute("aria-pressed", String(valor === pagoSeleccionado));
  });
}

function irACaja() {
  if (carrito.length === 0) {
    mostrarModal("🛒", "Tu carrito está vacío", "Primero agrega los productos que pidió el cliente.");
    return;
  }
  if (!pedidoCorrecto()) {
    mostrarModal("🔎", "Revisa el pedido", "Compara tu carrito con la solicitud del cliente. Debes elegir los productos y las cantidades correctas.");
    return;
  }

  $("caja").scrollIntoView({ behavior: "smooth" });
  actualizarCaja();
}

function finalizarVenta() {
  if (total <= 0 || !pedidoCorrecto()) {
    mostrarModal("🛒", "Pedido incompleto", "Regresa a la tienda y prepara correctamente el pedido del cliente.");
    return;
  }
  if (pagoSeleccionado === 0) {
    mostrarModal("💵", "Falta el pago", "Selecciona cuánto dinero entregó el cliente.");
    return;
  }
  if (pagoSeleccionado < total) {
    mostrarModal("💡", "Ese dinero no alcanza", "El cliente debe entregar una cantidad igual o mayor al total.");
    return;
  }

  const cambio = pagoSeleccionado - total;
  puntos += 10;
  dinero += total;
  ventasCorrectas += 1;
  ventaLista = true;
  actualizarMarcador();

  const nivel = Math.floor(ventasCorrectas / 3) + 1;
  let mensaje = "Venta correcta. Total: " + formatoDinero(total) +
    ". Pago: " + formatoDinero(pagoSeleccionado) +
    ". Cambio: " + formatoDinero(cambio) + ". Ganaste 10 puntos.";

  if (ventasCorrectas % 3 === 0) {
    mensaje += " ¡Subiste al nivel " + nivel + "!";
  }

  mostrarModal("🎉", "¡Excelente trabajo!", mensaje, "Atender otro cliente");
}

function nuevoCliente() {
  cerrarModal();
  crearPedido();
  $("tienda").scrollIntoView({ behavior: "smooth" });
}

function iniciarJuego() {
  $("tienda").scrollIntoView({ behavior: "smooth" });
  crearPedido();
}

function configurarEventos() {
  $("startGameBtn").addEventListener("click", iniciarJuego);
  $("checkoutBtn").addEventListener("click", irACaja);

  $("moneyOptions").querySelectorAll("button").forEach((boton) => {
    boton.addEventListener("click", () => {
      pagoSeleccionado = Number(boton.dataset.money);
      actualizarCaja();
    });
  });

  $("finishSaleBtn").addEventListener("click", finalizarVenta);
  $("modalBtn").addEventListener("click", () => {
    if (ventaLista) {
      nuevoCliente();
    } else {
      cerrarModal();
    }
  });

  $("menuBtn").addEventListener("click", () => {
    $("menuBtn").setAttribute("aria-expanded",
      String(!$("nav")?.classList.contains("active")));
    document.querySelector(".nav").classList.toggle("active");
  });

  document.querySelectorAll(".nav a").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      document.querySelector(".nav").classList.remove("active");
      $("menuBtn").setAttribute("aria-expanded", "false");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderizarProductos();
  configurarEventos();
  crearPedido();
  actualizarMarcador();
  actualizarCaja();
});
