// Limpeza manual da massa do k6 deixada por execução interrompida (Ctrl+C antes do teardown).
// Apaga só registros com a etiqueta: medicamentos "[K6] …" e usuários "qa.k6.…@clinix.com".
// Uso: npm run perf -- cleanup
import http from 'k6/http';
import {
  adminToken,
  auth,
  deleteTaggedMedications,
  deleteUsers,
  field,
  SOURCE_TAG,
  url,
} from './lib/api.js';

export const options = { vus: 1, iterations: 1, setupTimeout: '15m' };

export default function () {
  const token = adminToken();
  const medications = deleteTaggedMedications(token, SOURCE_TAG);
  const found = field(http.get(url('/users?search=qa.k6.'), auth(token, 'setup'))) ?? [];
  const users = found.filter((u) => /^qa\.k6\..+@clinix\.com$/.test(u.usuario));
  deleteUsers(token, users);
  console.log(
    `Limpeza k6: ${medications} medicamento(s) e ${users.length} usuário(s) [K6] apagados.`,
  );
}
