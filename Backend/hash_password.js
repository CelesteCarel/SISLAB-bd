// hash_password.js
const bcrypt = require('bcryptjs');

const passwords = {
  'admin': 'admin123',
  'docente01': 'docente123', 
  'alumno01': 'alumno123',
  'alumno02': 'camila123'
};

console.log('🔐 GENERANDO HASHES PARA CONTRASEÑAS:');
console.log('=====================================');

Object.entries(passwords).forEach(([username, password]) => {
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  console.log(`UPDATE usuarios SET password = '${hash}' WHERE username = '${username}';`);
});

console.log('\n📋 COPIA Y EJECUTA ESTOS UPDATEs EN TU BASE DE DATOS');