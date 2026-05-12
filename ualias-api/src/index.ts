import { Elysia } from 'elysia';
import apiRoutes from './routes/api';

new Elysia().get('/', 'Hello Elysia~').use(apiRoutes).listen(3000);

console.log('Server started at http://localhost:3000');
