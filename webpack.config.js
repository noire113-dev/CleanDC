const fs = require('fs')
const path = require('path')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const VueLoaderPlugin = require('vue-loader/lib/plugin')
const _ = require('lodash')

module.exports = function (env, { mode = 'development' }) {
  const { production } = { [mode]: true }
  const buildDir = path.resolve(__dirname, 'build')
  if (production && fs.existsSync(buildDir)) {
    fs.rmSync(buildDir, { recursive: true, force: true })
  }
  const base = opt => _.mergeWith({
    mode,
    devtool: production ? false : 'inline-source-map',
    module: {
      rules: [
        { test: /\.vue$/, loader: 'vue-loader' },
        { test: /\.(css|scss)$/, exclude: path.resolve(__dirname, 'src'), loader: 'vue-style-loader' },
        { test: /\.scss$/, loader: 'css-loader!sass-loader' },
        { test: /\.css$/, loader: 'css-loader' },
        { test: /\.(png|woff2|svg|jpg|gif)$/, loader: 'file-loader?outputPath=files/' }
      ],
    },
    node: { fs: 'empty', global: false },
    plugins: [new VueLoaderPlugin()],
    performance: { maxAssetSize: 1000 * 1024, maxEntrypointSize: 500 * 1024 },
    output: {
      filename: '[name].js',
      path: buildDir
    }
  }, opt, (o, n) => {
    if (_.isArray(o)) return o.concat(n).filter(x => x)
    return undefined
  })
  return [
    base({
      entry: {
        background: './src/background.js'
      },
      output: {
        globalObject: 'self'
      }
    }),
    base({
      entry: {
        cleandc: './src/cleandc.js'
      },
      plugins: [
        new CopyWebpackPlugin([
          './node_modules/jquery/dist/jquery.min.js',
          './manifest.json',
          { from: './icons/', to: path.resolve(buildDir, 'icons'), toType: 'dir' }
        ]),
      ],
    }),
    base({
      entry: {
        popup: './pages/popup.js',
        options: './pages/options.js',
      },
      plugins: [new CopyWebpackPlugin(['./pages/options.html', './pages/popup.html'])]
    }),
    base({ entry: { helper: './helper/helper.js' } })
  ]
}
