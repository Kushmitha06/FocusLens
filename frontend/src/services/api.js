
export async function apiRequest(path, method = 'GET', body) {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-FocusLens-Request': '1'
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {})
  })

  const data = await response.json().catch(() => null)

  if (response.status === 401) {
    throw new Error('Your login session has expired. Please sign in again.')
  }

  if (!response.ok || !data) {
    throw new Error(
      data?.error || 'Unable to connect to the server. Please try again.'
    )
  }

  return data
}
