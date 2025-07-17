const API_URL = 'http://localhost:8000';

function getAuthHeader(username, password) {
  return {
    'Authorization': 'Basic ' + btoa(`${username}:${password}`),
    'Content-Type': 'application/json',
  };
}

export async function login(username, password) {
  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: getAuthHeader(username, password),
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}

export async function getMe(username, password) {
  const res = await fetch(`${API_URL}/me`, {
    headers: getAuthHeader(username, password),
  });
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

export async function getUsers(username, password) {
  const res = await fetch(`${API_URL}/users`, {
    headers: getAuthHeader(username, password),
  });
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}

export async function getReceivedApplause(username, password) {
  const res = await fetch(`${API_URL}/applause/received`, {
    headers: getAuthHeader(username, password),
  });
  if (!res.ok) throw new Error('Failed to fetch applause');
  return res.json();
}

export async function getGivenApplause(username, password) {
  const res = await fetch(`${API_URL}/applause/given`, {
    headers: getAuthHeader(username, password),
  });
  if (!res.ok) throw new Error('Failed to fetch given applause');
  return res.json();
}

export async function giveApplause(username, password, receiver_id, message) {
  const res = await fetch(`${API_URL}/applause/give`, {
    method: 'POST',
    headers: getAuthHeader(username, password),
    body: JSON.stringify({ receiver_id, message }),
  });
  if (!res.ok) throw new Error('Failed to give applause');
  return res.json();
}

export async function generateFixtures() {
  const res = await fetch(`${API_URL}/fixtures/generate`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to generate fixtures');
  return res.json();
}

export async function registerUser(username, password) {
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Registration failed');
  return res.json();
} 