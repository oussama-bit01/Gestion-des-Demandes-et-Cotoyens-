module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      const sourceMapLoader = webpackConfig.module.rules.find(
        (rule) => rule.enforce === "pre"
      );
      if (sourceMapLoader) {
        sourceMapLoader.exclude = /node_modules/;
      }
      return webpackConfig;
    },
  },
};