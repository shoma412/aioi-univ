// 保存。localStorage が使えない環境では、同じタブの中だけで引き継ぐ

const PREFIX = 'aioi-univ.';
const NAME_MARK = 'aioi-univ:';

function localBackend() {
  try {
    const probe = `${PREFIX}probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return {
      get: (key) => window.localStorage.getItem(PREFIX + key),
      set: (key, text) => window.localStorage.setItem(PREFIX + key, text),
    };
  } catch {
    return null;
  }
}

function tabBackend() {
  const load = () => {
    if (!window.name.startsWith(NAME_MARK)) return {};
    try {
      return JSON.parse(window.name.slice(NAME_MARK.length)) ?? {};
    } catch {
      return {};
    }
  };
  return {
    get: (key) => load()[key] ?? null,
    set: (key, text) => {
      window.name = NAME_MARK + JSON.stringify({ ...load(), [key]: text });
    },
  };
}

const backend = localBackend() ?? tabBackend();

export function read(key) {
  try {
    return JSON.parse(backend.get(key));
  } catch {
    return null;
  }
}

export function write(key, value) {
  try {
    backend.set(key, JSON.stringify(value));
  } catch {
    // 保存できなくても、画面はそのまま動かす
  }
}
