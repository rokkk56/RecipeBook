import React, { useState } from 'react';
import authService from '../services/authService';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sporocilo, setSporocilo] = useState('');
  const [napaka, setNapaka] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setSporocilo('');
    setNapaka('');

    authService.registriraj(username, email, password)
      .then(() => {
        setSporocilo('Uporabnik je bil uspešno registriran!');
        setUsername('');
        setEmail('');
        setPassword('');
      })
      .catch((err) => {
        setNapaka(err.response?.data || 'Napaka pri registraciji uporabnika.');
      });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Registracija</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
          E-pošta:
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </label>

        <label>
          Geslo:
          <input 
            type="password" 
            value= {password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </label>

        <button type="submit" style={{ padding: '10px', background: '#315c42', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Registriraj se
        </button>
      </form>

      {sporocilo && <p style={{ color: 'green' }}>{sporocilo}</p>}
      {napaka && <p style={{ color: 'red' }}>{napaka}</p>}
    </div>
  );
}

export default Register;