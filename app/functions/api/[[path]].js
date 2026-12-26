import { createApp } from '../../server/api.mjs';
import { appCatalog } from '../../server/catalog.mjs';
import site from '../../../src/data/site.json';
import brands from '../../../src/data/brands.json';
import categories from '../../../src/data/categories.json';
import products from '../../../src/data/products.json';
import enTable from '../../../src/i18n/en-data.json';
const app = createApp({ catalog: appCatalog({ site, brands, categories, products, enTable }) });
export const onRequest = (c) => app(c.request, c.env, c);
