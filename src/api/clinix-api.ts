import type { APIRequestContext } from '@playwright/test';

export type UserPayload = {
  nome: string;
  usuario: string;
  senha: string;
  role: 'ADMIN' | 'USER';
  ativo: boolean;
};
type UserRecord = Omit<UserPayload, 'senha'> & { id: number };

const auth = (token: string | null): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

/** Cliente fino: devolve a resposta crua; asserções ficam nos testes. */
export class ClinixApi {
  constructor(private readonly request: APIRequestContext) {}

  login(username: string, password: string) {
    return this.request.post('/auth/login', { data: { username, password } });
  }

  async getToken(username: string, password: string): Promise<string> {
    const response = await this.login(username, password);
    if (!response.ok()) throw new Error(`Login de preparação falhou: HTTP ${response.status()}`);
    return ((await response.json()) as { token: string }).token;
  }

  createMedication(token: string | null, data: unknown) {
    return this.request.post('/medications', { headers: auth(token), data });
  }

  getMedication(token: string, id: number) {
    return this.request.get(`/medications/${id}`, { headers: auth(token) });
  }

  listMedications(token: string, search: string) {
    return this.request.get('/medications', { headers: auth(token), params: { search } });
  }

  /** GET /medications com qualquer combinação de parâmetros de busca, página e ordenação. */
  listMedicationPage(token: string | null, params: Record<string, string | number> = {}) {
    return this.request.get('/medications', { headers: auth(token), params });
  }

  medicationOptions(token: string) {
    return this.request.get('/medications/options', { headers: auth(token) });
  }

  /**
   * PUT /medications/{id}. `updatedAt` é a data da última alteração que o cliente leu (o
   * frontend envia como parâmetro de consulta); sem ela, a requisição vai sem o parâmetro.
   */
  updateMedication(token: string | null, id: number, data: unknown, updatedAt?: string) {
    return this.request.put(`/medications/${id}`, {
      headers: auth(token),
      data,
      ...(updatedAt === undefined ? {} : { params: { updatedAt } }),
    });
  }

  /** DELETE cru, para testar a autorização; a limpeza de massa usa `deleteMedication`. */
  deleteMedicationRequest(token: string | null, id: number) {
    return this.request.delete(`/medications/${id}`, { headers: auth(token) });
  }

  /** GET em qualquer caminho autenticado (ex.: rota inexistente). */
  getPath(token: string | null, path: string) {
    return this.request.get(path, { headers: auth(token) });
  }

  /** GET /auth/me com um token qualquer (inclusive adulterado). */
  me(token: string | null) {
    return this.request.get('/auth/me', { headers: auth(token) });
  }

  /** Limpeza de massa; usado pela fixture, não é comportamento testado (sem história). */
  async deleteMedication(token: string, id: number): Promise<void> {
    const response = await this.request.delete(`/medications/${id}`, { headers: auth(token) });
    if (![204, 404].includes(response.status())) {
      throw new Error(`Limpeza do medicamento ${id} falhou: HTTP ${response.status()}`);
    }
  }

  createUser(token: string | null, data: unknown) {
    return this.request.post('/users', { headers: auth(token), data });
  }

  listUsers(token: string | null, search?: string) {
    return this.request.get('/users', {
      headers: auth(token),
      params: search === undefined ? undefined : { search },
    });
  }

  getUserById(token: string | null, id: number) {
    return this.request.get(`/users/${id}`, { headers: auth(token) });
  }

  updateUser(token: string | null, id: number, data: unknown) {
    return this.request.put(`/users/${id}`, { headers: auth(token), data });
  }

  deleteUser(token: string | null, id: number) {
    return this.request.delete(`/users/${id}`, { headers: auth(token) });
  }

  /** Idempotente: funciona no H2 vazio e no PostgreSQL já populado. */
  async ensureUser(token: string, user: UserPayload): Promise<void> {
    const headers = { Authorization: `Bearer ${token}` };
    const list = await this.request.get('/users', { headers, params: { search: user.usuario } });
    if (!list.ok()) throw new Error(`Busca de usuário falhou: HTTP ${list.status()}`);
    let found = ((await list.json()) as UserRecord[]).find((u) => u.usuario === user.usuario);

    if (!found) {
      const created = await this.request.post('/users', { headers, data: user });
      if (!created.ok()) throw new Error(`Criação de usuário falhou: HTTP ${created.status()}`);
      found = (await created.json()) as UserRecord;
    }
    // O PUT garante senha e situação esperadas, inclusive para usuário inativo.
    const updated = await this.request.put(`/users/${found.id}`, { headers, data: user });
    if (!updated.ok()) throw new Error(`Ajuste de usuário falhou: HTTP ${updated.status()}`);
    const state = ((await updated.json()) as UserRecord).ativo;
    if (state !== user.ativo) throw new Error(`Situação divergente para ${user.usuario}`);
  }
}
