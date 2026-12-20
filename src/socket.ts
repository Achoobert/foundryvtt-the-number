import { SOCKET_NAME, SOCKET_TIMEOUT_MS } from '~/constants';
import { advanceLocal, advanceShared } from '~/cursor';
import type { SequenceStep } from '~/sequence';

type RequestMsg = { type: 'request'; id: string; faces: number; from: string };
type ResponseMsg = { type: 'response'; id: string; to: string; step: SequenceStep };
type Msg = RequestMsg | ResponseMsg;

const pending = new Map<string, (step: SequenceStep) => void>();

function socket() {
  return game.socket as unknown as {
    on(name: string, fn: (msg: Msg) => void): void;
    emit(name: string, msg: Msg): void;
  };
}

function isActiveGm(): boolean {
  const active = game.users?.activeGM;
  return !!active && active.id === game.user?.id;
}

export function registerSocket(): void {
  socket().on(SOCKET_NAME, (msg) => {
    if (msg.type === 'request') {
      if (!isActiveGm()) return;
      void advanceShared(msg.faces).then((step) => {
        socket().emit(SOCKET_NAME, { type: 'response', id: msg.id, to: msg.from, step });
      });
      return;
    }
    if (msg.type === 'response' && msg.to === game.user?.id) {
      const resolve = pending.get(msg.id);
      if (resolve) {
        pending.delete(msg.id);
        resolve(msg.step);
      }
    }
  });
}

function askGm(faces: number): Promise<SequenceStep | null> {
  const id = foundry.utils.randomID();
  const from = game.user!.id!;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve(null);
    }, SOCKET_TIMEOUT_MS);
    pending.set(id, (step) => {
      clearTimeout(timer);
      resolve(step);
    });
    socket().emit(SOCKET_NAME, { type: 'request', id, faces, from });
  });
}

/**
 * Next value for a die of this size. The active GM reads the shared cursor
 * directly; everyone else asks that GM, and falls back to a local cursor if
 * no GM is online or the GM does not answer in time.
 */
export async function nextDieValue(faces: number): Promise<SequenceStep> {
  if (isActiveGm()) return advanceShared(faces);
  if (game.users?.activeGM) {
    const step = await askGm(faces);
    if (step) return step;
    console.warn('delta-green-number | GM did not answer, using local cursor');
  }
  return advanceLocal(faces);
}
