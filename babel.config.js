module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            'react-native-reanimated/plugin',
            [
                'module-resolver',
                {
                    root: ['./src'],
                    extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
                    alias: {
                        '@': './src',
                        '@core': './src/core',
                        '@features': './src/features',
                        '@navigation': './src/navigation',
                        '@theme': './src/theme',
                        '@components': './src/components',
                        '@hooks': './src/hooks',
                        '@utils': './src/utils',
                        '@types': './src/types',
                        '@i18n': './src/i18n',
                    },
                },
            ],
        ],
    };
};
