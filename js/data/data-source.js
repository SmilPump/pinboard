import { APP_CONFIG } from "../config/app-config.js";
import { MockPhotoRepository } from "./mock/mock-photo-repository.js";


// TODO: do database
const DATA_SOURCES = {
  mock: {
    photos: new MockPhotoRepository(),
  },
};

export const dataSource = DATA_SOURCES[APP_CONFIG.dataSource];

if (!dataSource) {
  throw new Error(`Unknown data source: ${APP_CONFIG.dataSource}`);
}
