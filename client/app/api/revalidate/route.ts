import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

/**
 * On-demand revalidation hook.
 *
 * The Express API posts here after an editor publishes, so a public page refreshes
 * immediately instead of waiting out the revalidate window. The caller proves itself with
 * a shared secret; without a configured secret the route stays closed rather than open.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const provided = request.headers.get('x-revalidate-secret') ?? '';

  if (!secret || provided !== secret) {
    return NextResponse.json(
      { ok: false, error: { code: 'UNAUTHORIZED', message: 'Invalid revalidation secret.' } },
      { status: 401 },
    );
  }

  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    payload = null;
  }

  const rawPaths = (payload as { paths?: unknown } | null)?.paths;
  const paths = Array.isArray(rawPaths)
    ? rawPaths.filter((entry): entry is string => typeof entry === 'string' && entry.length > 0)
    : [];

  if (paths.length === 0) {
    return NextResponse.json(
      { ok: false, error: { code: 'BAD_REQUEST', message: 'No paths were supplied.' } },
      { status: 400 },
    );
  }

  for (const path of paths) revalidatePath(path);

  return NextResponse.json({ ok: true, data: { revalidated: paths, at: Date.now() } });
}
