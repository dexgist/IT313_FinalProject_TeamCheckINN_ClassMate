import { resolve } from 'node:path';
import { createClassMateServer } from './api.mjs';

const port = Number(process.env.PORT ?? 3000);
const dataDirectory = resolve(process.env.CLASSMATE_DATA_DIR ?? 'server/data');
createClassMateServer({ dataDirectory }).listen(port, '0.0.0.0', () => {
  console.log(`ClassMate REST API listening on port ${port}`);
});
