// eslint-disable-next-line import-x/no-nodejs-modules -- no exemption
import { readFileSync } from 'node:fs'

export const text: string = readFileSync('x', 'utf8')
