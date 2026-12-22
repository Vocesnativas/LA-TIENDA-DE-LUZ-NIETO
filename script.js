/* LA TIENDA DE LUCY · Tienda virtual y juego educativo */
"use strict";

const productosIniciales = [
 {id:"arroz",nombre:"Arroz",icono:"🍚",precio:2500,categoria:"alimentos",stock:20},
 {id:"leche",nombre:"Leche",icono:"🥛",precio:3000,categoria:"bebidas",stock:18},
 {id:"pan",nombre:"Pan",icono:"🍞",precio:1500,categoria:"alimentos",stock:25},
 {id:"manzana",nombre:"Manzana",icono:"🍎",precio:1200,categoria:"alimentos",stock:24},
 {id:"banano",nombre:"Banano",icono:"🍌",precio:800,categoria:"alimentos",stock:30},
 {id:"huevos",nombre:"Huevos",icono:"🥚",precio:6000,categoria:"alimentos",stock:12},
 {id:"jugo",nombre:"Jugo",icono:"🧃",precio:2200,categoria:"bebidas",stock:16},
 {id:"galletas",nombre:"Galletas",icono:"🍪",precio:1800,categoria:"alimentos",stock:20}
];
const clientes=[{nombre:"Mateo",icono:"👦"},{nombre:"Sofía",icono:"👧"},{nombre:"Samuel",icono:"🧒"},{nombre:"Valentina",icono:"👩"},{nombre:"Tomás",icono:"👨"},{nombre:"Isabella",icono:"👧"}];
const $=id=>document.getElementById(id);
const formatoDinero=n=>"$"+Number(n).toLocaleString("es-CO");
const guardar=(clave,valor)=>{try{localStorage.setItem("lucy_"+clave,JSON.stringify(valor));}catch(e){console.warn("No se pudo guardar en este navegador.",e);}};
const cargar=(clave,alternativa)=>{try{const v=JSON.parse(localStorage.getItem("lucy_"+clave));return v??alternativa;}catch{return alternativa;}};
let productos=cargar("productos",productosIniciales);
if(!Array.isArray(productos)||!productos.length)productos=productosIniciales.map(p=>({...p}));
const categoriasIniciales={arroz:"granos",pan:"granos",manzana:"frutas",banano:"frutas",huevos:"carnes",galletas:"dulces"};
productos=productos.map(p=>p.categoria==="alimentos"?{...p,categoria:categoriasIniciales[p.id]||"granos"}:p);
let carrito=[],pedidoActual=[],total=0,pagoSeleccionado=0,puntos=cargar("puntos",0),dinero=cargar("dinero",0),ventasCorrectas=cargar("ventas",0),ventaLista=false;

function mostrarModal(icono,titulo,mensaje,boton="Continuar"){$("modalIcon").textContent=icono;$("modalTitle").textContent=titulo;$("modalMessage").textContent=mensaje;$("modalBtn").textContent=boton;$("resultModal").classList.add("show");$("resultModal").setAttribute("aria-hidden","false");}
function cerrarModal(){$("resultModal").classList.remove("show");$("resultModal").setAttribute("aria-hidden","true");}
function actualizarMarcador(){$("score").textContent=puntos;$("money").textContent=formatoDinero(dinero);$("level").textContent=Math.floor(ventasCorrectas/3)+1;}
function guardarEstado(){guardar("productos",productos);guardar("puntos",puntos);guardar("dinero",dinero);guardar("ventas",ventasCorrectas);}
function crearPedido(){
 const disponibles=productos.filter(p=>p.stock>0);if(!disponibles.length){mostrarModal("📦","Inventario agotado","Agrega existencias desde Administración de productos para continuar.");return;}
 const cantidad=Math.min(2+Math.floor(ventasCorrectas/3),4,disponibles.length);
 const elegidos=[...disponibles].sort(()=>Math.random()-.5).slice(0,cantidad);
 pedidoActual=elegidos.map(p=>({id:p.id,cantidad:Math.min(p.stock,Math.floor(Math.random()*2)+1)}));
 const cliente=clientes[Math.floor(Math.random()*clientes.length)];
 $("customerRequest").textContent="¡Hola Lucy! Soy "+cliente.nombre+". Necesito: "+pedidoActual.map(i=>{const p=productos.find(x=>x.id===i.id);return i.cantidad+" "+p.nombre.toLowerCase()+(i.cantidad>1?"s":"");}).join(", ")+". ¡Gracias!";
 document.querySelector(".customer-avatar").textContent=cliente.icono;
 carrito=[];total=0;pagoSeleccionado=0;ventaLista=false;renderizarCarrito();actualizarCaja();
}
function renderizarProductos(){
 const busqueda=($("productSearch")?.value||"").trim().toLocaleLowerCase("es");
 const categoria=$("categoryFilter")?.value||"todos";
 const lista=productos.filter(p=>(categoria==="todos"||p.categoria===categoria)&&p.nombre.toLocaleLowerCase("es").includes(busqueda));
 $("productsGrid").innerHTML=lista.map(p=>'<article class="product-card"><div class="product-icon" aria-hidden="true">'+p.icono+'</div><h4>'+p.nombre+'</h4><span class="product-price">'+formatoDinero(p.precio)+'</span><span class="product-stock '+(p.stock<5?"low":"")+'">Existencias: '+p.stock+'</span><button class="product-btn" type="button" data-producto="'+p.id+'" '+(p.stock<=0?"disabled":"")+'>➕ Agregar</button></article>').join("");
 $("productsMessage").textContent=lista.length?lista.length+" producto(s) disponible(s).":"No encontramos productos con esa búsqueda.";
 $("productsGrid").querySelectorAll("[data-producto]").forEach(b=>b.addEventListener("click",()=>agregarProducto(b.dataset.producto)));
}
function agregarProducto(id){
 if(ventaLista)return;const p=productos.find(x=>x.id===id);if(!p)return;
 const item=carrito.find(x=>x.id===id);const cantidad=item?.cantidad||0;
 if(cantidad>=p.stock){mostrarModal("📦","Existencias insuficientes","No quedan más unidades de este producto.");return;}
 if(item)item.cantidad++;else carrito.push({id,cantidad:1});renderizarCarrito();
}
function quitarProducto(id){carrito=carrito.filter(i=>i.id!==id);renderizarCarrito();}
function renderizarCarrito(){
 const el=$("cartItems"),cantidad=carrito.reduce((s,i)=>s+i.cantidad,0);
 $("cartCount").textContent=cantidad+(cantidad===1?" producto":" productos");
 if(!carrito.length)el.innerHTML='<p class="empty-cart">El carrito está vacío.</p>';
 else el.innerHTML=carrito.map(i=>{const p=productos.find(x=>x.id===i.id);return '<div class="cart-item"><div class="cart-item-info"><span class="cart-item-icon">'+p.icono+'</span><div><div class="cart-item-name">'+p.nombre+' × '+i.cantidad+'</div><div class="cart-item-price">'+formatoDinero(p.precio*i.cantidad)+'</div></div></div><button class="remove-item" type="button" data-quitar="'+i.id+'">Quitar</button></div>';}).join("");
 el.querySelectorAll("[data-quitar]").forEach(b=>b.addEventListener("click",()=>quitarProducto(b.dataset.quitar)));
 total=carrito.reduce((s,i)=>s+productos.find(p=>p.id===i.id).precio*i.cantidad,0);$("cartTotal").textContent=formatoDinero(total);
}
function pedidoCorrecto(){return carrito.length===pedidoActual.length&&pedidoActual.every(p=>{const i=carrito.find(x=>x.id===p.id);return i&&i.cantidad===p.cantidad;});}
function actualizarCaja(){
 $("checkoutTotal").textContent=formatoDinero(total);
 const cambio=pagoSeleccionado>=total&&total>0?pagoSeleccionado-total:0;
 $("changeAmount").textContent=formatoDinero(cambio);
 if($("receivedAmount"))$("receivedAmount").textContent=formatoDinero(pagoSeleccionado);
 if($("paymentStatus"))$("paymentStatus").textContent=!pagoSeleccionado?"Pendiente":pagoSeleccionado<total?"Falta dinero":"Pago suficiente";
 const detalle=$("changeDetails"),instrucciones=$("changeInstructions");
 if(detalle&&instrucciones){
  detalle.innerHTML="";
  if(!pagoSeleccionado||pagoSeleccionado<total){instrucciones.textContent="Registra un pago suficiente para calcular los vueltos.";}
  else if(cambio===0){instrucciones.textContent="Pago exacto. No necesitas entregar vueltos.";}
  else{
   instrucciones.textContent="Entrega estas denominaciones. Total de vueltos: "+formatoDinero(cambio)+".";
   let restante=cambio;
   const denominaciones=[100000,50000,20000,10000,5000,2000,1000,500,200,100,50];
   denominaciones.forEach(valor=>{const cantidad=Math.floor(restante/valor);if(cantidad>0){restante-=cantidad*valor;const item=document.createElement("div");item.className="change-coin";item.innerHTML="<span>"+(valor>=1000?"💵":"🪙")+"</span><strong>"+cantidad+" × "+formatoDinero(valor)+"</strong>";detalle.appendChild(item);}});
  }
 }
 document.querySelectorAll("#moneyOptions button").forEach(b=>{const activo=Number(b.dataset.money)===pagoSeleccionado;b.classList.toggle("selected",activo);b.setAttribute("aria-pressed",String(activo));});
}
function irACaja(){if(!carrito.length){mostrarModal("🛒","Carrito vacío","Agrega los productos que pidió el cliente.");return;}if(!pedidoCorrecto()){mostrarModal("🔎","Revisa el pedido","Compara los productos y las cantidades con la solicitud del cliente.");return;}$("caja").scrollIntoView({behavior:"smooth"});actualizarCaja();}
function finalizarVenta(){
 if(!total||!pedidoCorrecto()){mostrarModal("🛒","Pedido incompleto","Prepara correctamente el pedido antes de cobrar.");return;}
 if(!pagoSeleccionado){mostrarModal("💵","Falta el pago","Selecciona cuánto dinero entregó el cliente.");return;}
 if(pagoSeleccionado<total){mostrarModal("💡","Dinero insuficiente","El dinero entregado no alcanza para pagar la compra.");return;}
 carrito.forEach(i=>{const p=productos.find(x=>x.id===i.id);p.stock-=i.cantidad;});
 puntos+=10;dinero+=total;ventasCorrectas++;ventaLista=true;guardarEstado();actualizarMarcador();renderizarProductos();
 let msg="Total: "+formatoDinero(total)+". Pago: "+formatoDinero(pagoSeleccionado)+". Cambio: "+formatoDinero(pagoSeleccionado-total)+". Ganaste 10 puntos.";
 if(ventasCorrectas%3===0)msg+=" ¡Subiste al nivel "+(Math.floor(ventasCorrectas/3)+1)+"!";
 mostrarModal("🎉","¡Venta realizada!",msg,"Atender otro cliente");
}
function nuevoCliente(){cerrarModal();crearPedido();document.querySelectorAll(".module-panel,.hero,.checkout-section").forEach(x=>x.classList.remove("module-active"));$("modulo-productos").classList.add("module-active");window.scrollTo({top:0,behavior:"smooth"});}
function iniciarJuego(){document.querySelectorAll(".module-panel,.hero,.checkout-section").forEach(x=>x.classList.remove("module-active"));$("modulo-productos").classList.add("module-active");crearPedido();window.scrollTo({top:0,behavior:"smooth"});}
function agregarNuevoProducto(e){
 e.preventDefault();const nombre=$("newProductName").value.trim(),precio=Number($("newProductPrice").value),stock=Number($("newProductStock").value),icono=$("newProductIcon").value.trim(),categoria=$("newProductCategory").value;
 if(!nombre||!Number.isFinite(precio)||precio<=0||!Number.isInteger(stock)||stock<0){mostrarModal("⚠️","Revisa los datos","Escribe un nombre, un precio válido y existencias enteras.");return;}
 const existente=productos.find(p=>p.nombre.toLocaleLowerCase("es")===nombre.toLocaleLowerCase("es"));
 if(existente){existente.precio=precio;existente.stock+=stock;existente.icono=icono||"🛍️";existente.categoria=categoria;mostrarModal("✅","Producto actualizado","Se actualizó el precio y se sumaron las existencias.");}
 else productos.push({id:"prod_"+Date.now(),nombre,precio,stock,icono:icono||"🛍️",categoria});
 guardarEstado();renderizarProductos();$("productForm").reset();$("newProductStock").value=10;$("newProductIcon").value="🛍️";
 if(pedidoActual.some(i=>!productos.find(p=>p.id===i.id&&p.stock>=i.cantidad)))crearPedido();
}

let retoActual=null,retosCorrectos=0;
function entero(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
function nuevoReto(){
 const grado=Number($("mathGrade").value),seleccion=$("mathOperation").value;
 const ops=seleccion==="aleatoria"?["suma","resta","multiplicacion","division"]:[seleccion];
 const op=ops[entero(0,ops.length-1)];
 const max=[10,30,100,500,1000,5000][grado];
 let a,b,respuesta,simbolo,contexto,pregunta;
 if(op==="suma"){a=entero(2,max);b=entero(2,max);respuesta=a+b;simbolo="+";contexto="Lucy recibió dos grupos de productos. ¿Cuántos tiene en total?";pregunta=a+" + "+b+" = ?";}
 if(op==="resta"){a=entero(5,max);b=entero(1,a);respuesta=a-b;simbolo="−";contexto="En la tienda había "+a+" productos y se vendieron "+b+". ¿Cuántos quedan?";pregunta=a+" − "+b+" = ?";}
 if(op==="multiplicacion"){a=entero(2,Math.max(3,grado*3));b=entero(2,Math.max(3,grado*4));respuesta=a*b;simbolo="×";contexto="Cada bolsa tiene "+b+" productos. Si Lucy prepara "+a+" bolsas, ¿cuántos productos necesita?";pregunta=a+" × "+b+" = ?";}
 if(op==="division"){b=entero(2,Math.max(3,grado*3));respuesta=entero(2,Math.max(3,grado*4));a=b*respuesta;contexto="Lucy reparte "+a+" productos en "+b+" grupos iguales. ¿Cuántos van en cada grupo?";pregunta=a+" ÷ "+b+" = ?";}
 retoActual={respuesta,op};$("mathTag").textContent=op.toUpperCase()+" · GRADO "+grado;$("mathQuestion").textContent=pregunta;$("mathContext").textContent=contexto;$("mathAnswer").value="";$("mathFeedback").textContent="";$("mathAnswer").focus();
}
function comprobarReto(){
 if(!retoActual){nuevoReto();return;}
 const valor=$("mathAnswer").value;
 if(valor===""){ $("mathFeedback").textContent="Escribe tu respuesta antes de comprobar.";return;}
 if(Number(valor)===retoActual.respuesta){
  retosCorrectos++;puntos+=5;guardarEstado();actualizarMarcador();$("mathProgress").textContent="Retos correctos: "+retosCorrectos;$("mathFeedback").textContent="¡Correcto! Ganaste 5 puntos. 🎉";$("mathFeedback").className="math-feedback correct";
 }else{$("mathFeedback").textContent="Todavía no. Revisa la operación y vuelve a intentarlo."; $("mathFeedback").className="math-feedback incorrect";}
}


function configurarModulos(){
 const main=document.querySelector("main"),tienda=$("tienda"),caja=$("caja"),ayuda=$("como-jugar");
 const cont=tienda.querySelector(".container"),escena=cont.querySelector(".market-scene"),marcador=cont.querySelector(".game-info"),cliente=cont.querySelector(".customer-card"),productosArea=cont.querySelector(".products-area"),carritoArea=cont.querySelector(".cart-area");
 const crear=(id,titulo,subtitulo)=>{const s=document.createElement("section");s.id="modulo-"+id;s.className="module-panel";s.innerHTML='<div class="container"><div class="section-title"><span>LA TIENDA DE LUCY</span><h2>'+titulo+'</h2><p>'+subtitulo+'</p></div><div class="module-content"></div></div>';main.insertBefore(s,caja);return s.querySelector(".module-content");};
 const inicio=crear("inicio","¡Bienvenido al supermercado!","Explora cada espacio y aprende jugando.");
 const compra=crear("productos","Selecciona los productos","Elige una sección y prepara el pedido del cliente.");
 const cesta=crear("carrito","Tu carrito de compras","Revisa los productos antes de pasar a la caja.");
 const mate=crear("matematicas","Laboratorio de matemáticas","Practica las cuatro operaciones con situaciones de la tienda.");
 const info=crear("ayuda","¿Cómo jugar?","Sigue los pasos para completar una compra.");
 inicio.append(escena,marcador);compra.append(cliente);
 const selector=document.createElement("div");selector.className="category-tiles";selector.innerHTML='<button data-category="frutas">🍎<strong>Frutas y verduras</strong><small>Productos frescos</small></button><button data-category="granos">🌾<strong>Granos y cereales</strong><small>Despensa</small></button><button data-category="lacteos">🥛<strong>Lácteos</strong><small>Leche y derivados</small></button><button data-category="carnes">🥚<strong>Carnes y huevos</strong><small>Proteínas</small></button><button data-category="bebidas">🧃<strong>Bebidas</strong><small>Para tomar</small></button><button data-category="dulces">🍬<strong>Dulces y pasabocas</strong><small>Antojos</small></button><button data-category="aseo">🧼<strong>Aseo personal</strong><small>Cuidado personal</small></button><button data-category="limpieza">🧹<strong>Limpieza</strong><small>Hogar limpio</small></button><button data-category="papeleria">✏️<strong>Útiles escolares</strong><small>Estudio</small></button><button data-category="hogar">🏠<strong>Hogar</strong><small>Artículos del hogar</small></button>';
 compra.append(selector,productosArea);cesta.append(carritoArea);info.append(ayuda.querySelector(".steps-grid"));
 const admin=document.createElement("div");admin.className="module-admin-link";admin.innerHTML="<p>Administración del inventario</p>";admin.append(productosArea.querySelector(".admin-products"));compra.append(admin);
 mate.innerHTML='<div class="math-panel"><label>Grado <select id="mathGrade"><option value="1">1.º</option><option value="2">2.º</option><option value="3">3.º</option><option value="4">4.º</option><option value="5">5.º</option></select></label><label>Operación <select id="mathOperation"><option value="aleatoria">Aleatoria</option><option value="suma">Suma</option><option value="resta">Resta</option><option value="multiplicacion">Multiplicación</option><option value="division">División</option></select></label><span id="mathTag">RETO</span><h3 id="mathQuestion">Pulsa “Nuevo reto” para comenzar.</h3><p id="mathContext">Resuelve la situación matemática.</p><label>Tu respuesta <input id="mathAnswer" type="number" inputmode="numeric"></label><p id="mathFeedback" class="math-feedback" aria-live="polite"></p><p id="mathProgress">Retos correctos: 0</p><div class="math-actions"><button class="btn btn-secondary" id="newMathBtn" type="button">🔄 Nuevo reto</button><button class="btn btn-primary" id="checkMathBtn" type="button">Comprobar</button></div></div>';
 tienda.hidden=true;ayuda.hidden=true;
 const nav=document.querySelector(".nav");
 function abrir(id,cat){document.querySelectorAll(".module-panel,.hero,.checkout-section").forEach(x=>x.classList.remove("module-active"));const destino=id==="inicio"?$("inicio"):id==="caja"?caja:$("modulo-"+id);if(destino)destino.classList.add("module-active");if(cat){$("categoryFilter").value=cat;renderizarProductos();}nav.classList.remove("active");window.scrollTo({top:0,behavior:"smooth"});}
 nav.addEventListener("click",e=>{const b=e.target.closest("[data-module]");if(b)abrir(b.dataset.module,b.dataset.category);});
 selector.addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;$("categoryFilter").value=b.dataset.category;renderizarProductos();selector.querySelectorAll("button").forEach(x=>x.classList.toggle("chosen",x===b));});

 $("startGameBtn").addEventListener("click",()=>{abrir("productos");crearPedido();});
 $("checkoutBtn").addEventListener("click",()=>{if(!carrito.length){mostrarModal("🛒","Carrito vacío","Agrega los productos que pidió el cliente.");return;}if(!pedidoCorrecto()){mostrarModal("🔎","Revisa el pedido","Compara los productos y las cantidades con la solicitud del cliente.");return;}abrir("caja");actualizarCaja();});
 $("newMathBtn").addEventListener("click",nuevoReto);$("checkMathBtn").addEventListener("click",comprobarReto);$("mathAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")comprobarReto();});
 abrir("inicio");
}

function configurarEventos(){
 $("finishSaleBtn").addEventListener("click",finalizarVenta);
 $("moneyOptions").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{pagoSeleccionado=Number(b.dataset.money);$("cashReceived").value=pagoSeleccionado;actualizarCaja();}));
 $("cashReceived").addEventListener("input",()=>{pagoSeleccionado=Math.max(0,Number($("cashReceived").value)||0);actualizarCaja();});
 $("clearPaymentBtn").addEventListener("click",()=>{pagoSeleccionado=0;$("cashReceived").value="";actualizarCaja();});
 $("modalBtn").addEventListener("click",()=>ventaLista?nuevoCliente():cerrarModal());
 $("menuBtn").addEventListener("click",()=>{const n=document.querySelector(".nav");n.classList.toggle("active");$("menuBtn").setAttribute("aria-expanded",String(n.classList.contains("active")));});
 document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav").classList.remove("active")));
 $("productSearch").addEventListener("input",renderizarProductos);$("categoryFilter").addEventListener("change",renderizarProductos);$("productForm").addEventListener("submit",agregarNuevoProducto);
 $("newMathBtn").addEventListener("click",nuevoReto);$("checkMathBtn").addEventListener("click",comprobarReto);$("mathAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")comprobarReto();});
}
document.addEventListener("DOMContentLoaded",()=>{configurarModulos();configurarEventos();renderizarProductos();crearPedido();actualizarMarcador();actualizarCaja();});
