import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);

/**
 * Container do PostgreSQL do próprio projeto (`container_name` no Compose do backend), o
 * mesmo local e na CI. `QA_DB_CONTAINER` aponta para um PostgreSQL descartável local quando
 * a API em teste não pode usar o banco do projeto (ex.: branch com mudança de esquema).
 * A leitura é só SELECT, com as credenciais que o próprio container já tem (nenhuma senha
 * passa pelo QA).
 */
export const DB_CONTAINER = process.env.QA_DB_CONTAINER ?? 'clinix-saude-postgres';

/** Executa uma consulta somente leitura e devolve a primeira coluna da primeira linha. */
export async function query(sql: string): Promise<string> {
  try {
    const { stdout } = await run(
      'docker',
      [
        'exec',
        DB_CONTAINER,
        'sh',
        '-c',
        'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At -c "$0"',
        sql,
      ],
      { timeout: 10_000 },
    );
    return stdout.trim();
  } catch (error) {
    throw new Error(
      `Consulta ao banco falhou: esta verificação só roda com a API usando o PostgreSQL do ` +
        `container ${DB_CONTAINER}. ${(error as Error).message}`,
    );
  }
}
