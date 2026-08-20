import type { ViteHarmonyCompilerContext } from '@tarojs/taro/types/compile/viteCompilerContext'

jest.mock('@babel/core', () => ({
  transformSync: jest.fn(),
}))

jest.mock('@rollup/pluginutils', () => ({
  dataToEsm: jest.fn(),
}))

jest.mock('@tarojs/helper', () => ({
  chalk: {
    cyan: (value: string) => value,
    gray: (value: string) => value,
    yellow: (value: string) => value,
  },
  CSS_EXT: ['.css', '.scss', '.less'],
  fs: {
    existsSync: () => false,
    readFileSync: () => '',
  },
  REG_JS: /\.js(\?.*)?$/,
  REG_NODE_MODULES: /node_modules/,
  REG_SCRIPTS: /\.[jt]sx?(\?.*)?$/,
  resolveSync: () => undefined,
}))

jest.mock('@tarojs/parse-css-to-stylesheet', () => ({
  parse: jest.fn(() => ({ code: '' })),
}))

jest.mock('lodash', () => ({
  isEqual: () => false,
}))

jest.mock('magic-string', () => {
  return class MagicString {
    constructor (public raw: string) {}
    toString () {
      return this.raw
    }

    generateMap () {
      return {}
    }

    appendLeft () {
      return this
    }
  }
})

jest.mock('stylelint', () => ({
  lint: () => Promise.resolve({ errored: false, results: [] }),
}))

jest.mock('../utils', () => ({
  appendVirtualModulePrefix: (id: string) => id,
  stripVirtualModulePrefix: (id: string) => id,
}))

jest.mock('../harmony/asset', () => ({
  checkPublicFile: () => false,
  fileToUrl: () => '',
  publicFileToBuiltUrl: () => '',
  renderAssetUrlInJS: () => null,
}))

jest.mock('../harmony/postcss', () => ({
  compileCSS: jest.fn(),
}))

jest.mock('../harmony/postcss/utils', () => ({
  finalizeCss: (css: string) => css,
  stripBomTag: (css: string) => css,
}))

import { stylePlugin } from '../harmony/style'

describe('harmony style plugin loaderMeta', () => {
  async function runTransform (viteCompilerContext: Partial<ViteHarmonyCompilerContext>) {
    const plugin = await stylePlugin(viteCompilerContext as ViteHarmonyCompilerContext)
    const transform = plugin.transform as (this: unknown, raw: string, id: string) => Promise<unknown>
    return transform.call({}, 'export default {}', 'virtual-module.js?commonjs-proxy')
  }

  it('does not throw when loaderMeta is undefined', async () => {
    const viteCompilerContext = { loaderMeta: undefined } as Partial<ViteHarmonyCompilerContext>

    await expect(runTransform(viteCompilerContext)).resolves.toBeUndefined()
    expect(viteCompilerContext.loaderMeta).toBeUndefined()
  })

  it('does not invent a parseJSXStyleMapCache when loaderMeta is missing', async () => {
    const viteCompilerContext = {} as Partial<ViteHarmonyCompilerContext>

    await expect(runTransform(viteCompilerContext)).resolves.toBeUndefined()
    expect(viteCompilerContext.loaderMeta).toBeUndefined()
  })
})
