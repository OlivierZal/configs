export const pending: PromiseWithResolvers<string> =
  // eslint-disable-next-line es-x/no-promise-withresolvers -- no exemption
  Promise.withResolvers<string>()
