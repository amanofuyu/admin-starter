export class MockRouteError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MockRouteError'
  }
}
