import { Storage, Message } from '../utils'
import _ from 'lodash'

const defaultOptions = {
  blacklist: {
    word: [], user: ['댓글돌이'], regex: [], jjal: []
  },
  font: true,
  style: 'responsive',
  check: {
    user: true,
    word: false,
    jjal: false,
    regex: false,
  },
  nsfw: {
    enable: false,
    drawing: 50,
    hentai: 50,
    porn: 50,
    sexy: 50
  },
  clickAnimation: false,
  blockUdong: false
}

function makeDefaultOptions () {
  return _.cloneDeep(defaultOptions)
}

async function initOptions () {
  let options = await Storage.get('options')
  if (options) {
    const merged = _.merge(makeDefaultOptions(), options)
    merged.nsfw.enable = false
    await Storage.set('options', merged)
    return merged
  }
  const setting = await Storage.get('setting') // 이전 옵션 찾음
  try {
    options = JSON.parse(setting)
  } catch (e) {
    const fresh = makeDefaultOptions()
    await Storage.set('options', fresh)
    return fresh
  }
  if (!options) {
    const fresh = makeDefaultOptions()
    await Storage.set('options', fresh)
    return fresh
  }
  // 구버전 옵션 변경
  options.style = ['slim', 'normal', 'responsive'][(options.style || 3) - 1]
  const {
    chk_blacklist: user,
    chk_blackword: word,
    chk_blackjjal: jjal,
    chk_regex: regex,
  } = options
  Object.assign(options, { check: { user, word, jjal, regex } })
  options.font = options.nanumgothic
  if (options.blacklist && Array.isArray(options.blacklist.nick)) {
    options.blacklist.user = options.blacklist.nick.map(x => x.replace(/\.\*\.\*$/, ''))
  }
  _.forEach(['chk_blacklist', 'chk_blackword', 'chk_blackjjal', 'chk_regex', 'nanumgothic', 'blacklist.nick'], x => _.unset(options, x))
  const merged = _.merge(makeDefaultOptions(), options)
  merged.nsfw.enable = false
  await Storage.set('options', merged) // 있으면 이전 옵션을 저장
  return merged
}

async function getOrInitOptions () {
  const options = await Storage.get('options')
  if (options) return options
  return initOptions()
}

const MENU_ADD_USER = 'cleandc-add-user'
const MENU_REMOVE_USER = 'cleandc-remove-user'

function setupContextMenus () {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ADD_USER,
      title: '차단 유저 추가',
      contexts: ['link'],
      documentUrlPatterns: ['*://gall.dcinside.com/*', '*://job.dcinside.com/*']
    })
    chrome.contextMenus.create({
      id: MENU_REMOVE_USER,
      title: '차단 유저 삭제',
      contexts: ['link'],
      documentUrlPatterns: ['*://gall.dcinside.com/*', '*://job.dcinside.com/*']
    })
  })
}

chrome.runtime.onInstalled.addListener(() => {
  initOptions()
  setupContextMenus()
})

chrome.runtime.onStartup.addListener(() => {
  initOptions()
  setupContextMenus()
})

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || tab.id === undefined) return
  if (info.menuItemId === MENU_ADD_USER) {
    const id = await Message.sendTab('requestTargetId', tab.id)
    if (!id) return
    const options = await getOrInitOptions()
    const { blacklist } = options
    if (blacklist.user.includes(id)) {
      return Message.sendTab('notify', tab.id, '이미 추가 되어 있는 유저 입니다.')
    }
    blacklist.user.push(id)
    await Storage.set('options', options)
    Message.sendAllTabs('optionsUpdated', options)
    Message.sendTab('notify', tab.id, `${id}가 차단 유저 리스트에 추가 되었습니다.`)
  } else if (info.menuItemId === MENU_REMOVE_USER) {
    const id = await Message.sendTab('requestTargetId', tab.id)
    if (!id) return
    const options = await getOrInitOptions()
    const removed = _.remove(options.blacklist.user, v => v === id)
    if (!removed.length) {
      return Message.sendTab('notify', tab.id, '추가 되어있지 않은 유저입니다.')
    }
    await Storage.set('options', options)
    Message.sendAllTabs('optionsUpdated', options)
    Message.sendTab('notify', tab.id, `${id}가 차단 유저 리스트에서 제거 되었습니다.`)
  }
})

Message.listen('nsfw', (pl, sdr, res) => res(null))
Message.listen('requestGjjal', (pl, sdr, res) => {
  Storage.getLocal('gjjal').then(val => res(val || {}))
})
Message.listen('requestOptions', (pl, sdr, res) => {
  getOrInitOptions().then(res)
})
Message.listen('optionsUpdated', options => {
  Message.sendAllTabs('optionsUpdated', options)
}, false)
