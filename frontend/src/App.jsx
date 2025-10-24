import React, { useState, useEffect } from 'react';
import * as api from './api';
import './App.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await api.login(username, password);
      onLogin({ username, password, user });
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Login</h2>
      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit" className="btn-login">Login</button>
      {error && <div style={{color:'red'}}>{error}</div>}
    </form>
  );
}

function Register({ onRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await api.registerUser(username, password);
      onRegister({ username, password, user });
    } catch {
      setError('Registration failed');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register</h2>
      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit" className="btn-register">Register</button>
      {error && <div style={{color:'red'}}>{error}</div>}
    </form>
  );
}

function Dashboard({ auth, onLogout, onGenerateDemo }) {
  const [users, setUsers] = useState([]);
  const [userMap, setUserMap] = useState({});
  const [received, setReceived] = useState([]);
  const [given, setGiven] = useState([]);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [applauseLeft, setApplauseLeft] = useState(3);
  const [refresh, setRefresh] = useState(0);
  const [info, setInfo] = useState('');

  useEffect(() => {
    api.getUsers(auth.username, auth.password).then(users => {
      setUsers(users);
      const map = {};
      users.forEach(u => { map[u.id] = u.username; });
      map[auth.user.id] = auth.user.username; // include self
      setUserMap(map);
    });
    api.getReceivedApplause(auth.username, auth.password).then(setReceived);
    api.getGivenApplause(auth.username, auth.password).then(given => {
      setGiven(given);
      setApplauseLeft(3 - given.length);
    });
  }, [auth, refresh]);

  const handleGive = async () => {
    if (!selected || !message) return;
    try {
      await api.giveApplause(auth.username, auth.password, selected, message);
      setInfo('Applause given!');
      setMessage('');
      setSelected(null);
      setRefresh(r => r + 1);
    } catch (e) {
      setInfo(e.message);
    }
  };

  const handleGenerate = async () => {
    await api.generateFixtures();
    setRefresh(r => r + 1);
  };

  return (
    <div>
      <div className="top-actions">
        <button onClick={onGenerateDemo} className="btn-demo"><span className="icon">🛠️</span>Demo Data</button>
        <button onClick={onLogout} className="btn-logout"><span className="icon">🚪</span>Logout</button>
      </div>
      <h2>Welcome, {auth.user.username}</h2>
      <h3>Give Applause ({applauseLeft} left this week)</h3>
      <select value={selected || ''} onChange={e => setSelected(e.target.value)}>
        <option value="">Select user</option>
        {users.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
      </select>
      <input placeholder="Message" value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleGive} className="btn-applause">Give Applause</button>
      {info && <div>{info}</div>}
      <h3>Applause Received</h3>
      <table className="applause-table">
        <thead>
          <tr>
            <th>From</th>
            <th>Message</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {received.map(a => (
            <tr key={a.id}>
              <td>{userMap[a.giver_id] ? userMap[a.giver_id] : `User #${a.giver_id}`}</td>
              <td>{a.message}</td>
              <td><em>{new Date(a.created_at).toLocaleString()}</em></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Applause Given</h3>
      <table className="applause-table">
        <thead>
          <tr>
            <th>To</th>
            <th>Message</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {given.map(a => (
            <tr key={a.id}>
              <td>{userMap[a.receiver_id] ? userMap[a.receiver_id] : `User #${a.receiver_id}`}</td>
              <td>{a.message}</td>
              <td><em>{new Date(a.created_at).toLocaleString()}</em></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Contact() {
  return (
    <div className="contact-section">
      <img src="/contact.svg" alt="Get in Touch" className="contact-hero" />
      <h2 className="contact-title">Get In Touch</h2>
      <p className="contact-subtitle">
        Ready to transform your ideas into reality? Let's discuss your project and explore how we can help you achieve your goals.
      </p>
      <div className="contact-grid">
        <div className="contact-card">
          <h3>Email</h3>
          <a href="mailto:info@logicpuse.com">info@logicpuse.com</a>
          <a href="mailto:support@logicpuse.com">support@logicpuse.com</a>
        </div>
        <div className="contact-card">
          <h3>Phone</h3>
          <a href="tel:+919876543210">+91 98765 43210</a>
          <a href="tel:+918765432109">+91 87654 32109</a>
        </div>
        <div className="contact-card">
          <h3>Address</h3>
          <p>Tech Park, Se</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showContact, setShowContact] = useState(false);

  // Handler for demo data generation, passed to Dashboard
  const handleGenerate = async () => {
    if (auth) {
      await api.generateFixtures();
      setAuth({ ...auth }); // force refresh
    }
  };

  return (
    <div className="app-container">
      <div className="header-row">
        <h1>Applause App</h1>
        <div className="header-actions">
          {showContact ? (
            <button onClick={() => setShowContact(false)} className="btn-secondary">Back</button>
          ) : (
            <button onClick={() => setShowContact(true)} className="btn-contact">Contact</button>
          )}
        </div>
      </div>
      {showContact ? (
        <Contact />
      ) : auth ? (
        <Dashboard auth={auth} onLogout={() => setAuth(null)} onGenerateDemo={handleGenerate} />
      ) : (
        <>
          {showRegister ? (
            <>
              <Register onRegister={setAuth} />
              <div className="button-row">
                <button onClick={() => setShowRegister(false)} className="btn-login">Login</button>
              </div>
            </>
          ) : (
            <>
              <Login onLogin={setAuth} />
              <div className="button-row">
                <button onClick={() => setShowRegister(true)} className="btn-register">Register</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default App;
