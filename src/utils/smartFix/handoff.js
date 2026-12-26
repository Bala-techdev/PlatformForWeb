// One pending tab-local transfer. Only an opaque identifier goes into router state.
let pending;
let expiry;
let sequence = 0;

export function offerFile(file, destination) {
  clearTimeout(expiry);
  const token = Date.now() + '-' + ++sequence;
  pending = { file, destination, token };
  expiry = setTimeout(() => { pending = undefined; }, 30000);
  return token;
}

export function takeFile(token, destination) {
  if (!pending || pending.token !== token || pending.destination !== destination) return null;
  clearTimeout(expiry);
  const { file } = pending;
  pending = undefined;
  return file;
}
