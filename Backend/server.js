import express from 'express';
import pkg from 'pg';
const { Pool } = pkg;
import cors from 'cors';
import bcrypt from 'bcryptjs'; // Usando bcryptjs
import 'dotenv/config'; // Usamos la sintaxis ESM para dotenv

const app = express();
// Se recomienda usar Number() ya que process.env devuelve strings
const port = Number(process.env.PORT) || 5001; 

// Configuración de la conexión a PostgreSQL (Asegúrate que tu .env usa DB_KEY)
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE, // CLAVE CORRECTA
    password: process.env.DB_PASSWORD, // CLAVE CORRECTA
    port: Number(process.env.DB_PORT), // CLAVE CORRECTA (usualmente 5432)
});

// Middleware CORREGIDO: Ampliado para cubrir más posibles puertos de desarrollo de frontend
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'], 
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

app.use(express.json()); // Para parsear application/json

// Conexión a la base de datos
pool.connect((err, client, done) => {
    if (err) {
        // Si tienes problemas de conexión, verifica aquí
        console.error('❌ Error conectando a PostgreSQL. Revisa tus credenciales en el archivo .env', err.stack);
        return;
    }
    console.log('✅ Conectado a PostgreSQL');
    done();
});

// Ruta de Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    console.log(`--- INTENTO DE LOGIN RECIBIDO para usuario: ${username} ---`);

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Usuario y contraseña son requeridos.' });
    }

    try {
        // Consulta para obtener el usuario y su rol (asumiendo una tabla 'usuarios')
        const result = await pool.query(
            'SELECT id_usuario, username, password, rol, nombre FROM usuarios WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            console.log(`❌ Login fallido: Usuario ${username} no encontrado.`);
            return res.status(401).json({ success: false, message: 'Usuario o contraseña incorrectos.' });
        }

        const user = result.rows[0];
        const storedHash = user.password; 
        
        let isMatch;
        // La comparación directa está descomentada porque es probable que tu BD use texto plano.
        isMatch = (password === storedHash); 
        // Cuando empieces a usar hashes, COMENTA la línea de arriba y DESCOMENTA esta:
        // isMatch = await bcrypt.compare(password, storedHash); 

        console.log(`Password BD: ${storedHash} | Password Ingresada: ${password}`);
        console.log(`Coincidencia (directa/bcrypt): ${isMatch}`);

        if (isMatch) {
            console.log('✅ Login exitoso. Generando respuesta...');
            
            // PREPARA EL OBJETO DE USUARIO PARA EL FRONTEND
            const userData = {
                id: user.id_usuario,
                username: user.username,
                rol: user.rol,
                nombre: user.nombre
            };

            // ÉXITO: Siempre devuelve 200 con success: true
            return res.status(200).json({ 
                success: true, 
                message: 'Login exitoso', 
                user: userData // El objeto completo del usuario
            });
        } else {
            console.log('❌ Login fallido: Contraseña incorrecta.');
            return res.status(401).json({ success: false, message: 'Usuario o contraseña incorrectos.' });
        }

    } catch (error) {
        console.error('❌ Error en el servidor durante el login:', error);
        return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});
