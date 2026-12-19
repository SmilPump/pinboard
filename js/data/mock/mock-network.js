import { APP_CONFIG } from "../../config/app-config.js";
import { AppError } from "../../core/errors/app-error.js";

// Имитирует сеть для заглушек
export async function simulateNetwork() {
  await new Promise((resolve) => setTimeout(resolve, APP_CONFIG.mock.networkDelayMs));

  if (APP_CONFIG.mock.simulateFailure) {
    throw new AppError("DATA_LOAD_FAILED", "Simulated failure");
  }
}
