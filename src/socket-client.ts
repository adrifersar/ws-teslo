import { io, Manager, Socket } from "socket.io-client";

let socket: Socket;
export const connectToServer = (token?: string) => {
  // const manager = new Manager('http://localhost:4000', {
  //   extraHeaders: {
  //     hola: 'mundo',
  //     authentication: token || 'Hola',
  //     location: 'CCTA'
  //   }
  // });
  //http://notamaq.aeronav.avianet.cu/api
  //http://localhost:4000
  socket = io('http://notamaq.aeronav.avianet.cu', {
    path: '/sock/socket.io',
    // Enviar autenticación
    auth: {
      token: token || '',
      location: 'CCTA'
    },

    // Configuraciones útiles
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
  });

  socket?.removeAllListeners();

  socket.on('connect', () => {
    console.log('✅ Conectado al servidor');
    updateServerStatus('connected');
  });

  socket.on('disconnect', () => {
    console.log('❌ Desconectado del servidor');
    updateServerStatus('disconnected');
  });

  //socket = manager.socket('/');

  addListeners();

};

const updateServerStatus = (status: string) => {
  const serverStatusLabel = document.querySelector('#server-status');
  if (serverStatusLabel) {
    serverStatusLabel.innerHTML = status;
  }
};

const addListeners = () => {
  //const serverStatusLaber = document.querySelector('#server-status')!;

  const clientsUl = document.querySelector('#clients-ul')!;
  const messageForm = document.querySelector<HTMLFormElement>('#message-form')!;
  const messageInput = document.querySelector<HTMLInputElement>('#message-input')!;
  const messagesUl = document.querySelector<HTMLUListElement>('#messages-ul')!;
  const serverStatusLabel = document.querySelector('#server-status')!;
  const groupUl = document.querySelector('#groups-ul')!;


  // Verificar si el elemento existe
  if (!serverStatusLabel) {
    console.error('Element #server-status not found');
    return;
  }

  // //escuvhar mensajes del servidor
  // socket.on('connect', () => {
  //   serverStatusLabel.innerHTML = 'connected';
  //   console.log('Connected to server');
  // });

  // socket.on('disconnect', () => {
  //   serverStatusLabel.innerHTML = 'disconnected';
  //   console.log('Disconnected from server');
  // });

  socket.on('clients-updated', (clients: string[]) => {
    let clientsHtml = '';
    clients.forEach(clientId => {
      clientsHtml += `
      <li>${clientId}</li>`
    });
    groupUl.innerHTML = clientsHtml;


  });


  socket.on('group-list', (group: any[]) => {
    let groupHtml = '';
    console.log(group);
    group.forEach((item: any) => {
      // item es un objeto con propiedades "Grupo" y "Serie"
      groupHtml += `
      <li>
        <strong>Grupo:</strong> ${item.Grupo || item.grupo || 'N/A'} 
        - <strong>Serie:</strong> ${item.Serie || item.serie || 'N/A'}
      </li>
    `;
    });

    clientsUl.innerHTML = groupHtml;

    // Opcional: si el array está vacío
    if (group.length === 0) {
      clientsUl.innerHTML = '<li>No hay grupos disponibles</li>';
    }


  });



  //emitir un sms desde el front
  messageForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (messageInput.value.trim().length <= 0) return
    socket.emit('message-from-client', {
      id: 'yo',
      message: messageInput.value
    });
    messageInput.value = '';
  });

  socket.on('message-from-server', (payload: { fullName: string, message: string }) => {
    const newMessage = `
            <li>
                <strong>${payload.fullName}</strong>
                <span>${payload.message}</span>
            </li>
        `;
    const li = document.createElement('li');
    li.innerHTML = newMessage;
    messagesUl.append(li);

  })
    ;



}
