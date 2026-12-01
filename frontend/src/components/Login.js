import React, { useState } from 'react';
import authService from '../services/authService';

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [napaka, setNapaka] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setNapaka('');

    authService.prijava(username, password)
      .then((response) => {
        // Uspešna prijava – podatke o uporabniku shranimo v localStorage
        localStorage.setItem('uporabnik', JSON.stringify(response.data));
        if (onLoginSuccess) {
          onLoginSuccess(response.data);
        }
      })
      .catch((err) => {
        setNapaka(err.response?.data || 'Napaka pri prijavi. Preverite podatke.');
      });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Prijava</h2>
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <label>
          Uporabniško ime:
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
        </label>

        <label>
          Geslo:
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </label>

        <button type="submit" style={{ padding: '10px', background: '#315c42', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Prijavi se
        </button>
      </form>

      {napaka && <p style={{ color: 'red', marginTop: '10px' }}>{napaka}</p>}
    </div>
  );
}

export default Login;