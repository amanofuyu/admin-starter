export type MockRouteHandler<TResponse = unknown, TPayload = unknown> = (payload: TPayload) => TResponse | Promise<TResponse>

const routes = new Map<string, MockRouteHandler>()

export function registerMockRoute<TResponse, TPayload = unknown>(
  url: string,
  handler: MockRouteHandler<TResponse, TPayload>,
) {
  routes.set(url, handler as MockRouteHandler)
}

export async function dispatchMockRoute<TResponse, TPayload = unknown>(
  url: string,
  payload?: TPayload,
): Promise<TResponse> {
  const handler = routes.get(url)

  if (!handler)
    throw new Error(`Mock route not registered: ${url}`)

  return handler(payload) as Promise<TResponse>
}

export function hasMockRoutes() {
  return routes.size > 0
}

export function clearMockRoutes() {
  routes.clear()
}
