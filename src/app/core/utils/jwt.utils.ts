export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;

  try {
    const payloadBase64 = token.split('.')[1];
    const decodedJson = atob(payloadBase64);
    const decoded = JSON.parse(decodedJson);

    if (!decoded.exp) return false;

    const expirationDate = decoded.exp * 1000;
    return Date.now() >= expirationDate - 5000;
  } catch {
    return true;
  }
}
