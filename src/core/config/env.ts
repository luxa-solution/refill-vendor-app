// Environment-specific configuration
const ENV = {
  development: {
    apiBaseUrl: "https://refil.onrender.com/api/v1",
  },
  production: {
    apiBaseUrl: "https://api.refillvendor.com/api",
  },
};

const getEnvConfig = () => {
  return ENV.development;
};

export default getEnvConfig();
