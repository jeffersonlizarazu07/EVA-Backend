export async function authService(email, password) {
  const apiUrl = import.meta.env.VITE_API_URL_BE;
  const response = await fetch(`${apiUrl}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Error de autenticación.');
  }

  return data;
}
