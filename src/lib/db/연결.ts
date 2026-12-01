import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { 환경값 } from "@/lib/auth/키";

/**
 * 데이터베이스로 가는 **유일한** 문입니다.
 *
 * 브라우저는 이 모듈을 보지 않습니다 ("server-only" 가 가져다 쓰는 순간 빌드를 깨뜨립니다).
 * Supabase 를 쓰지만 PostgREST(supabase-js) 대신 Postgres 연결 문자열로 들어옵니다.
 * 그렇게 한 까닭:
 *   1. service_role 키를 아예 만들 필요가 없습니다. 없는 키는 새지 않습니다.
 *   2. 점수·집계를 한 번의 질의로 끝낼 수 있습니다.
 *   3. 로컬 Postgres 로도 똑같이 돌아갑니다. 손에 쥐고 고칠 수 있습니다.
 * RLS 는 마이그레이션에서 모든 표에 켜 두었고 정책은 하나도 없습니다.
 */
/** 표가 사는 스키마. 바꿀 일이 생기면 DB_SCHEMA 로 덮습니다. */
const 스키마 = (process.env.DB_SCHEMA ?? "daehakbu").replace(/[^a-z0-9_]/gi, "");

declare global {
  // 개발 중 파일을 고칠 때마다 모듈이 다시 불려 연결이 쌓이는 것을 막습니다.
  var __예배풀: Pool | undefined;
}

function 풀만들기(): Pool {
  const url = 환경값("DATABASE_URL");
  if (!url) {
    throw new Error(
      "DATABASE_URL 이 없습니다. .env.local 에 Supabase 연결 문자열을 넣으세요 (.env.example 참고).",
    );
  }
  const pool = new Pool({
    connectionString: url,
    max: 4,
    idleTimeoutMillis: 30_000,
    // Supabase 는 TLS 로 받지만 인증서 체인이 컨테이너마다 달라 검증에서 걸립니다.
    // 로컬(127.0.0.1)에는 TLS 자체가 없습니다.
    ssl: url.includes("localhost") || url.includes("127.0.0.1")
      ? undefined
      : { rejectUnauthorized: false },
  });

  // 표는 public 이 아니라 daehakbu 스키마에 있습니다(기도담과 한 프로젝트를 나눠 쓰므로).
  // 연결이 새로 열릴 때마다 길을 깔아 줍니다.
  //
  // **중요**: Supabase 에서는 Session pooler(또는 직접 연결)를 쓰십시오.
  // Transaction pooler(6543)는 연결을 매번 바꿔 끼워서 이 SET 이 날아갑니다.
  // 그러면 "relation members does not exist" 가 납니다. docs/겪은것.md 참고.
  pool.on("connect", (client) => {
    client.query(`set search_path to ${스키마}, public`).catch((e) => {
      console.error("[db] search_path 를 깔지 못했습니다", e);
    });
  });

  return pool;
}

export function 풀(): Pool {
  globalThis.__예배풀 ??= 풀만들기();
  return globalThis.__예배풀;
}

export async function 질의<T extends QueryResultRow>(
  sql: string,
  값: unknown[] = [],
): Promise<T[]> {
  const r = await 풀().query<T>(sql, 값);
  return r.rows;
}

export async function 한줄<T extends QueryResultRow>(
  sql: string,
  값: unknown[] = [],
): Promise<T | null> {
  const rows = await 질의<T>(sql, 값);
  return rows[0] ?? null;
}

/** 여러 쓰기를 한 덩어리로. 하나라도 실패하면 전부 없던 일이 됩니다. */
export async function 묶어쓰기<T>(일: (q: (sql: string, 값?: unknown[]) => Promise<QueryResultRow[]>) => Promise<T>): Promise<T> {
  const client = await 풀().connect();
  try {
    await client.query("begin");
    const 결과 = await 일(async (sql, 값 = []) => (await client.query(sql, 값)).rows);
    await client.query("commit");
    return 결과;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}
