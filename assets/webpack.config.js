const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const { EsbuildPlugin } = require('esbuild-loader');
const CopyWebpackPlugin = require('copy-webpack-plugin');

// Root-relative url() references point at files served by Phoenix, not at sources to bundle.
const isBundledUrl = url => !url.startsWith('/');

module.exports = (env, options) => ({
  optimization: {
    minimizer: [
      new TerserPlugin({ parallel: true }),
      new EsbuildPlugin({ css: true, include: /\.css$/ })
    ]
  },
  entry: { app: './js/app.js' },
  output: {
    filename: 'js/[name].js',
    path: path.resolve(__dirname, '../priv/static'),
    publicPath: '/'
  },
  devtool: options.mode === 'production' ? false : 'source-map',
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: { loader: 'babel-loader' }
      },
      {
        test: /\.s?css$/,
        use: [
          MiniCssExtractPlugin.loader,
          { loader: 'css-loader', options: { url: { filter: isBundledUrl } } },
          'sass-loader'
        ]
      },
      {
        test: /\.(woff2?|ttf|eot|svg)(\?v=\d+\.\d+\.\d+)?$/,
        type: 'asset/resource',
        generator: { filename: 'fonts/[name][ext]' }
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: 'css/app.css' }),
    new CopyWebpackPlugin({ patterns: [{ from: 'static/', to: './' }] })
  ]
});
