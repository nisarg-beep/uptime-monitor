import axios from "axios";

const TIMEOUT_MS = 5000;

const checkService = async (service) => {
  const start = Date.now();

  try {
    const res = await axios.get(service.url, {
      timeout: TIMEOUT_MS,
      validateStatus: () => true, // don't throw on 4xx/5xx, we judge it ourselves
    });

    return {
      isUp: res.status >= 200 && res.status < 400,
      statusCode: res.status,
      responseTimeMs: Date.now() - start,
    };
  } catch (err) {
    return {
      isUp: false,
      responseTimeMs: Date.now() - start,
      error: err.code || err.message,
    };
  }
};

export default checkService;