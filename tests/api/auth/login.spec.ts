import { test, expect } from '../../../src/fixtures/test.ts';
import { getUser, newUser } from '../../../src/data/users.ts';
import { EMAIL_PREFIX } from '../../../src/data/source-tag.ts';
import { apiErrorSchema, JWT_PATTERN, loginResponseSchema } from '../../../src/schemas/auth.ts';

const story = { type: 'story', description: 'SCRUM-1' };
// Nunca é a senha de um usuário: a massa é gerada a partir de 100000.
const WRONG_PASSWORD = '000000';

test.describe(
  'Login › credenciais válidas',
  { tag: ['@api', '@smoke', '@critical'], annotation: story },
  () => {
    test('deve retornar token aceito em /auth/me quando as credenciais são válidas', async ({
      api,
      request,
    }) => {
      const user = getUser('user');

      const response = await api.login(user.usuario, user.senha);

      expect(response.status()).toBe(200);
      const { token } = loginResponseSchema.parse(await response.json());
      const me = await request.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      expect(me.status()).toBe(200);
      expect(await me.json()).toMatchObject({ email: user.usuario, accountStatus: 'ACTIVE' });
    });
  },
);

test.describe(
  'Login › credenciais inválidas',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    const invalidCredentials = [
      { condition: 'a senha está incorreta', email: 'qa.user@clinix.com' },
      { condition: 'o e-mail não está cadastrado', email: 'qa.naocadastrado@clinix.com' },
    ];
    for (const { condition, email } of invalidCredentials) {
      test(`deve recusar com a mesma mensagem quando ${condition}`, async ({ api }) => {
        const response = await api.login(email, WRONG_PASSWORD);

        expect(response.status()).toBe(401);
        const error = apiErrorSchema.parse(await response.json());
        expect(error.code).toBe('AUTH_UNAUTHORIZED');
        expect(error.message).toBe('E-mail ou senha incorretos.');
      });
    }

    for (const size of [5, 7]) {
      test(`deve recusar o acesso quando a senha tem ${size} dígitos`, async ({ api }) => {
        const user = getUser('user');
        const password = `${user.senha}0`.slice(0, size);

        const response = await api.login(user.usuario, password);

        expect(response.status()).toBe(401);
        expect(apiErrorSchema.parse(await response.json()).code).toBe('AUTH_UNAUTHORIZED');
      });
    }

    // Regra da SCRUM-1: exatamente 6 dígitos numéricos; letra no lugar de um dígito é recusada.
    test('deve recusar o acesso quando a senha tem 6 caracteres com letra', async ({ api }) => {
      const user = getUser('user');

      const response = await api.login(user.usuario, '12a456');

      expect(response.status()).toBe(401);
      expect(apiErrorSchema.parse(await response.json()).code).toBe('AUTH_UNAUTHORIZED');
    });
  },
);

test.describe(
  'Login › campos obrigatórios',
  { tag: ['@api', '@regression'], annotation: story },
  () => {
    const missingFields = [
      { label: 'o e-mail', field: 'username', email: '', password: '123456' },
      { label: 'a senha', field: 'password', email: 'qa.user@clinix.com', password: '' },
    ];
    for (const { label, field, email, password } of missingFields) {
      test(`deve indicar o campo obrigatório quando falta ${label}`, async ({ api }) => {
        const response = await api.login(email, password);

        expect(response.status()).toBe(400);
        const error = apiErrorSchema.parse(await response.json());
        expect(error.code).toBe('VALIDATION_ERROR');
        expect(Object.keys(error.fields ?? {})).toEqual([field]);
      });
    }
  },
);

test.describe(
  'Login › usuário inativo',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    test(
      'deve recusar com conta inativa e sem token quando o usuário está inativo',
      // Defeito aberto: o cartão do README mostra a falha como conhecida. Remover ao corrigir.
      { annotation: { type: 'defect', description: 'Jira SCRUM-43' } },
      async ({ api }) => {
        const inactive = getUser('inactive');

        const response = await api.login(inactive.usuario, inactive.senha);

        expect(response.status(), 'conta inativa não é erro interno do servidor').toBe(423);
        const body: unknown = await response.json();
        expect(apiErrorSchema.parse(body).code).toBe('ACCOUNT_LOCKED');
        expect(body).not.toHaveProperty('token');
      },
    );
  },
);

test.describe(
  'Login › e-mail com maiúsculas',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    test(
      'deve autenticar quando o usuário digita o e-mail com as maiúsculas usadas no cadastro',
      // Defeito aberto: o cartão do README mostra a falha como conhecida. Remover ao corrigir.
      { annotation: { type: 'defect', description: 'Jira SCRUM-46' } },
      async ({ api, users }) => {
        const data = newUser();
        const typedAtSignUp = data.usuario.replace(EMAIL_PREFIX, 'QA.PW.');
        await users.seed({ ...data, usuario: typedAtSignUp });

        const response = await api.login(typedAtSignUp, data.senha);

        expect(response.status(), 'CA05: e-mail e senha corretos entram no sistema').toBe(200);
        expect(loginResponseSchema.parse(await response.json()).token).toMatch(JWT_PATTERN);
      },
    );
  },
);

// Sem história: o token JWT é a base de toda autorização da API.
test.describe(
  'Sessão › token adulterado',
  {
    tag: ['@api', '@regression', '@critical', '@security'],
    annotation: { type: 'feature', description: 'segurança da sessão' },
  },
  () => {
    const base64url = (value: string) => Buffer.from(value).toString('base64url');
    const decode = (part: string) =>
      JSON.parse(Buffer.from(part, 'base64url').toString()) as Record<string, unknown>;
    const tamperings = [
      {
        condition: 'a assinatura foi alterada',
        tamper: ([header, payload, signature]: string[]) =>
          [header, payload, `${signature?.slice(0, -4)}AAAA`].join('.'),
      },
      {
        condition: 'o conteúdo foi trocado para outro usuário',
        tamper: ([header, payload, signature]: string[]) =>
          [
            header,
            base64url(
              JSON.stringify({ ...decode(String(payload)), sub: getUser('admin').usuario }),
            ),
            signature,
          ].join('.'),
      },
      {
        condition: 'o algoritmo foi trocado para none',
        tamper: ([, payload]: string[]) =>
          [base64url(JSON.stringify({ alg: 'none', typ: 'JWT' })), payload, ''].join('.'),
      },
    ];
    for (const { condition, tamper } of tamperings) {
      test(`deve recusar com 401 quando ${condition}`, async ({ api, users }) => {
        const tampered = tamper(users.userToken.split('.'));

        const response = await api.me(tampered);

        expect(response.status()).toBe(401);
        expect(apiErrorSchema.omit({ requestId: true }).parse(await response.json()).code).toBe(
          'AUTH_UNAUTHORIZED',
        );
      });
    }
  },
);
