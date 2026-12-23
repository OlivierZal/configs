/* eslint es-x/no-promise-withresolvers: "off" -- no exemption */
export const pending: PromiseWithResolvers<string> =
  Promise.withResolvers<string>()
