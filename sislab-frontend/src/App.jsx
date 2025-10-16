import React, { useState, useEffect } from 'react';
import axios from 'axios';

// URL base del backend
const API_URL = 'http://localhost:5001/api';

// --- COMPONENTES INTERNOS SIMPLIFICADOS (Para evitar errores de importación) ---

// Componente Login
const Login = ({ handleLogin, loading, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Enviamos el username y password a la función handleLogin
    if (username && password) {
      handleLogin(username, password);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-indigo-900 font-sans p-4">
      <div className="w-full max-w-sm bg-white p-8 rounded-xl shadow-2xl">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-indigo-800">UNACH</h1>
          <h2 className="text-xl mt-1 text-indigo-900">Universidad Autónoma de Chiapas</h2>
          <p className="text-sm text-gray-600 mt-1">Sistema de Gestión de Laboratorios - SISLAB</p>
          <hr className="my-4 border-indigo-200" />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="username">
              Usuario
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alumno02"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Mensaje de error (si existe) */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white font-bold rounded-lg transition duration-300 ${
              loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-700 hover:bg-indigo-800 shadow-lg hover:shadow-xl'
            }`}
          >
            {loading ? 'Accediendo...' : 'Acceder al Sistema'}
          </button>
        </form>
        <div className="text-center mt-4">
          <a href="#" className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
      </div>
    </div>
  );
};

// Componente Placeholder de Dashboard
const Dashboard = ({ user, handleLogout, title }) => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-green-50 p-6">
        <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-2xl text-center">
            <h1 className="text-4xl font-extrabold text-green-700 mb-4">Bienvenido, {title}</h1>
            <p className="text-lg text-gray-600 mb-6">Usuario: <span className="font-mono text-indigo-600">{user.username}</span> | Rol: <span className="font-mono text-red-600">{user.rol}</span></p>
            <p className="text-md text-gray-500 mb-8">¡El login ha sido exitoso! Ahora se muestra el Dashboard de prueba.</p>
            <button 
                onClick={handleLogout} 
                className="py-2 px-6 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition duration-300 shadow-md"
            >
                Cerrar Sesión
            </button>
        </div>
    </div>
);

// PLACEHOLDERS para cada rol (usando el Dashboard genérico)
const AdminDashboard = (props) => <Dashboard {...props} title="Administrador" />;
const DocenteDashboard = (props) => <Dashboard {...props} title="Docente" />;
const AlumnoDashboard = (props) => <Dashboard {...props} title="Alumno" />;


// --------------------------------------------------------------------
// Componente principal de la aplicación (Lógica de autenticación)
// --------------------------------------------------------------------

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Función de manejo de login
  const handleLogin = async (username, password) => {
    setLoading(true);
    setError(null);
    console.log('FRONTEND: Intentando iniciar sesión con:', { username, password });

    try {
      // ESTA ES LA LLAMADA AXIOS REAL AL BACKEND
      const response = await axios.post(`${API_URL}/login`, {
        username: username.trim(),
        password: password.trim()
      });

      console.log('FRONTEND: Respuesta completa de la API:', response.data);

      if (response.data.success) {
        // Si el backend dice success: true, actualizamos el estado y guardamos en localStorage.
        console.log('FRONTEND: Login exitoso, redirigiendo a dashboard.');
        setUser(response.data.user); 
        localStorage.setItem('currentUser', JSON.stringify(response.data.user)); // Guardar usuario
      } else {
        // Si el backend dice success: false, mostramos el error.
        console.error('FRONTEND: Error de credenciales reportado por el backend:', response.data.message);
        const errorMessage = response.data.message || 'Credenciales incorrectas.';
        setError(errorMessage);
        // NO USAR alert(). Se ha dejado en el código que enviaste, pero lo ideal es usar el div de error.
      }
        
    } catch (err) {
      // Manejo de errores de red (ej: el servidor no responde) o errores HTTP (ej: 401 Unauthorized)
      console.error('FRONTEND: Error en la conexión o respuesta del servidor:', err);
      
      // Intenta obtener el mensaje de error de la respuesta 401/400 del backend
      const message = err.response?.data?.message || 'Error de conexión con el servidor. Inténtalo de nuevo.';
      setError(message);
      // NO USAR alert(). Se ha dejado en el código que enviaste, pero lo ideal es usar el div de error.
    } finally {
      setLoading(false);
    }
  };
  
  // Función para cerrar sesión
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    console.log('FRONTEND: Sesión cerrada.');
  };

  // Efecto para cargar el usuario de sesión al inicio
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error parsing user data from localStorage", e);
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  // Función de renderizado condicional del Dashboard
  const renderDashboard = () => {
    if (!user) {
      // Mostrar la pantalla de Login
      return <Login handleLogin={handleLogin} loading={loading} error={error} />;
    }

    // Mostrar el Dashboard basado en el rol del usuario
    switch (user.rol) {
      case 'admin':
        return <AdminDashboard user={user} handleLogout={handleLogout} />;
      case 'docente':
        return <DocenteDashboard user={user} handleLogout={handleLogout} />;
      case 'alumno':
        return <AlumnoDashboard user={user} handleLogout={handleLogout} />;
      default:
        // Si el rol no es reconocido, mostrar un error o redirigir al login
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-red-100">
            <h1 className="text-2xl text-red-600">Error de Rol Desconocido</h1>
            <p className='text-gray-700 mt-2'>El rol '{user.rol}' no es válido para esta aplicación.</p>
            <button 
              onClick={handleLogout} 
              className="mt-4 p-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              Volver al Login
            </button>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      {renderDashboard()}
    </div>
  );
};

export default App;
