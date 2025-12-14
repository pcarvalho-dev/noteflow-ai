const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');

const isDevelopment = process.env.NODE_ENV !== 'production';

module.exports = {
  mode: isDevelopment ? 'development' : 'production',
  target: 'electron-main',
  entry: './src/main/index.ts',
  output: {
    path: path.resolve(__dirname, '../dist/main'),
    filename: 'index.js',
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@main': path.resolve(__dirname, '../src/main'),
      '@shared': path.resolve(__dirname, '../src/shared'),
    },
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: {
          loader: 'ts-loader',
          options: {
            configFile: 'tsconfig.main.json',
            transpileOnly: isDevelopment,
          },
        },
      },
    ],
  },
  optimization: {
    minimize: !isDevelopment,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: {
            drop_console: false, // Keep console in main process for debugging
          },
        },
      }),
    ],
  },
  devtool: isDevelopment ? 'eval-source-map' : 'source-map',
  node: {
    __dirname: false,
    __filename: false,
  },
  externals: {
    'electron': 'commonjs2 electron',
    'electron-store': 'commonjs2 electron-store',
    'chokidar': 'commonjs2 chokidar',
    'openai': 'commonjs2 openai',
    '@anthropic-ai/sdk': 'commonjs2 @anthropic-ai/sdk',
    'archiver': 'commonjs2 archiver',
    'extract-zip': 'commonjs2 extract-zip',
    'axios': 'commonjs2 axios',
    'gray-matter': 'commonjs2 gray-matter',
  },
};
