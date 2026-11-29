//import { mostrarMensajeAdvertencia } from "./agr-carrito.js";

const botonCrearPedido = document.getElementById("boton-realizar-pedido");
const popUp = document.getElementById("carrito-pedido");

function obtenerSesion(){
  const sesionUsuario = JSON.parse(localStorage.getItem("kitbox_sesion"))
  const token = localStorage.getItem("kitbox_token")
  return {sesionUsuario, token}
}

// obtenerSesion();
//   console.log(sesionUsuario)


botonCrearPedido.addEventListener("click", async () => {
  const carrito = JSON.parse(localStorage.getItem("kitbox_carrito")) || [];
  if (carrito.length === 0) {
    alert("El carrito está vacío. Agrega productos antes de realizar el pedido.");
    return;
  }

  const {sesionUsuario} = obtenerSesion();
  if (!sesionUsuario){
    alert("Debes iniciar sesión")
    return 
  }

  try {
    await realizarPedido(carrito, sesionUsuario.clienteId)
  } catch (error) {
    console.error(error)
  }
})

  // Aquí puedes agregar la lógica para crear el pedido, como enviar los datos al servidor
  // Por ejemplo, podrías hacer una solicitud fetch para enviar el carrito al backend

async function realizarPedido(carrito, idUsuario) {

  const {sesionUsuario, token} = obtenerSesion();

  const pedidoBody = {
    total_pedido: 0,
    direccion_entrega: sesionUsuario.direccion,
    estado: "PENDIENTE",
    clienteId: Number(sesionUsuario.clienteId)
  }

  console.log(token)
  const response = await fetch ("http://localhost:8080/api/pedidos", {
    method: "POST",
    headers: {"Content-Type": "application/json", "Authorization": `Bearer ${kitbox_token}`},
    body: JSON.stringify(pedidoBody)
  })

  if (!response.ok){
    throw new Error ("Error al crear el pedido" + response.status)
  }

}