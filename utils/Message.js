function getAllTabs () {
  return new Promise(resolve => chrome.tabs.query({}, tabs => resolve(tabs || [])))
}
const listeners = {}
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    if (!message || !listeners[message.name]) return
    listeners[message.name].callback(message.payload, sender, sendResponse)
    return listeners[message.name].willResponse
  }
)

export function listen (name, callback = (payload, sender, sendResponse) => {}, willResponse = true) { // 콜백이 있을 경우 콜백으로 응답
  const cb = callback
  listeners[name] = {
    callback (payload, sender, sendResponse) {
      cb(payload, sender, sendResponse)
    },
    willResponse
  }
}

export function send (name, payload) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ name, payload }, response => {
      if (chrome.runtime.lastError) return resolve(undefined)
      resolve(response)
    })
  })
}

export function sendTab (name, tabId, payload) {
  if (tabId === undefined || tabId === null) return Promise.resolve(undefined)
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, { name, payload }, response => {
      if (chrome.runtime.lastError) return resolve(undefined)
      resolve(response)
    })
  })
}
export async function sendAllTabs (name, payload) {
  const tabs = await getAllTabs()
  return Promise.all(tabs.map(tab => sendTab(name, tab.id, payload)))
}
export async function sendActiveTabs (name, payload) {
  const tabs = await getAllTabs()
  return Promise.all(tabs.filter(tab => tab.active).map(tab => sendTab(name, tab.id, payload)))
}

export default {
  listen,
  send,
  sendTab,
  sendAllTabs,
  sendActiveTabs
}
