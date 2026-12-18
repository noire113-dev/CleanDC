import Deferred from './Deferred'
export function get (name) {
  const deferred = new Deferred()
  chrome.storage.sync.get(name, x => deferred.resolve(x[name]))
  return deferred.promise
}

export function set (name, value) {
  const deferred = new Deferred()
  chrome.storage.sync.set({ [name]: value }, deferred.resolve)
  return deferred.promise
}
export function remove (name) {
  return chrome.storage.sync.remove(name)
}

export function getLocal (name) {
  const deferred = new Deferred()
  chrome.storage.local.get(name, x => deferred.resolve(x[name]))
  return deferred.promise
}

export function setLocal (name, value) {
  const deferred = new Deferred()
  chrome.storage.local.set({ [name]: value }, deferred.resolve)
  return deferred.promise
}

export function removeLocal (name) {
  return chrome.storage.local.remove(name)
}

export default { get, set, remove, getLocal, setLocal, removeLocal }
