
const loginScreen = document.getElementById('login-screen');
const appScreen = document.getElementById('app-screen');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const errorMsg = document.getElementById('login-error');
const navItems = document.querySelectorAll('.nav-item[data-target]');
const pages = document.querySelectorAll('.page-content');
const pageTitle = document.getElementById('page-title');


const procesarLogin = () => {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;

    if(user === 'admin@eventpro.com' && pass === '123456') {
        loginScreen.classList.remove('active');
        appScreen.classList.add('active');
        errorMsg.style.display = 'none';
        cargarEventos();
    } else {
        errorMsg.style.display = 'block';
    }
};

const navegarA = (targetId, titulo) => {
    navItems.forEach(item => item.classList.remove('active'));
    pages.forEach(page => page.classList.remove('active'));

    document.querySelector(`[data-target="${targetId}"]`).classList.add('active');
    document.getElementById(`page-${targetId}`).classList.add('active');
    
    pageTitle.textContent = titulo;
};

btnLogin.addEventListener('click', procesarLogin);


btnLogout.addEventListener('click', () => {
    appScreen.classList.remove('active');
    loginScreen.classList.add('active');
});


navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        const target = e.currentTarget.getAttribute('data-target');
        const titulo = e.currentTarget.textContent.trim();
        navegarA(target, titulo);
    });
});

const cargarEventos = async () => {
    try {
        const respuesta = await fetch('/api/eventos');
        const eventos = await respuesta.json(); 

        const contenedor = document.getElementById('lista-eventos-dashboard');
        contenedor.innerHTML = ''; 

        eventos.forEach(evento => {
            const div = document.createElement('div');
            div.className = 'event-row';
            
            let badgeClass = 'badge-info';
            if (evento.ESTADO === 'Confirmado') badgeClass = 'badge-success';
            if (evento.ESTADO === 'Pendiente') badgeClass = 'badge-warning';

            div.innerHTML = `
                <div>
                    <div style="font-weight:600;font-size:14px;">${evento.NOMBRE_EVENTO}</div>
                    <div class="text-muted">Cliente: ${evento.CLIENTE}</div>
                </div>
                <span class="badge ${badgeClass}">${evento.ESTADO}</span>
            `;
            contenedor.appendChild(div);
        });

    } catch (error) {
        console.error("Error al cargar desde la API:", error);
    }
};