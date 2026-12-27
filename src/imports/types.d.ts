declare module 'mammoth/mammoth.browser.min.js' {
  const api: { extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }> }
  export default api
}
