/** @type {import('@babel/core').TransformOptions} */
module.exports = function (api) {
  api.cache(true)
  return {
    presets: ["babel-preset-expo"],
    env: {
      development: {
        plugins: [
          [
            "module:react-native-dotenv",
            {
              moduleName: "@env",
              path: ".env.dev",
              allowUndefined: true,
            },
          ],
        ],
      },
      production: {
        plugins: [
          [
            "module:react-native-dotenv",
            {
              moduleName: "@env",
              path: ".env.prod",
              allowUndefined: true,
            },
          ],
        ],
      },
    },
  }
}
