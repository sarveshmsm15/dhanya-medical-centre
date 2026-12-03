import serverless from 'serverless-http';
import { app, bootBackend } from '../../src/server.js';

const serverlessHandler = serverless(app);

export const handler = async (event: any, context: any) => {
  await bootBackend();
  return serverlessHandler(event, context);
};
