const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getToken() {
    return localStorage.getItem('ccis_token');
}

export function setToken(token) {
    if (token) {
        localStorage.setItem('ccis_token', token);
    } else {
        localStorage.removeItem('ccis_token');
    }
}

export async function apiFetch(path, options = {}) {
    const token = getToken();
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}