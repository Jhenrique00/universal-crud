import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`CRUD Universal API rodando em http://localhost:${env.PORT}`);
  console.log(`Documentação Swagger disponível em http://localhost:${env.PORT}/api/docs`);
});
