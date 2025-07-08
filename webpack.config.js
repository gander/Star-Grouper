const path = require('path');
const webpack = require('webpack');

module.exports = {
    target: 'node',
    mode: 'production',
    entry: './src/app.js',
    output: {
        filename: 'app.js',
        path: path.resolve(__dirname, 'dist'),
        clean: true
    },
    plugins: [
        new webpack.BannerPlugin({
            banner: '#!/usr/bin/env node',
            raw: true
        })
    ],
    externals: {
        // Keep Node.js built-ins as external
        'fsevents': 'commonjs fsevents'
    },
    optimization: {
        minimize: false // Keep readable for debugging
    },
    node: {
        __dirname: false,
        __filename: false,
    }
};
