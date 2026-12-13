// The only bridge between the window and the computer. The window can read and add
// to the library, run Claude chats, talk to Roblox Studio and Roblox, and nothing else.
// Secrets go in through setSecret and never come back out.
const { contextBridge, ipcRenderer, webUtils } = require("electron");

const on = (channel) => (callback) => {
  const handler = (_e, payload) => callback(payload);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};
const call = (channel) => (...args) => ipcRenderer.invoke(channel, ...args);

contextBridge.exposeInMainWorld("romaker", {
  desktop: true,
  platform: process.platform,
  info: call("app:info"),
  pickFolder: call("app:pickFolder"),
  pickFile: call("app:pickFile"),
  relaunch: call("app:relaunch"),
  assets: {
    list: call("assets:list"),
    install: call("assets:install"),
    cancel: call("assets:cancel"),
    onProgress: on("assets:progress"),
  },
  update: {
    state: call("update:state"),
    check: call("update:check"),
    install: call("update:install"),
    onChange: on("update:changed"),
  },
  library: {
    scan: call("library:scan"),
    readText: call("library:readText"),
    reveal: call("library:reveal"),
    openFolder: call("library:openFolder"),
    importFiles: call("library:import"),
    saveThumb: call("library:saveThumb"),
    setSkill: call("library:setSkill"),
    setOverride: call("library:setOverride"),
    autoName: call("library:autoName"),
    pathForFile: (file) => webUtils.getPathForFile(file),
    onChange: (callback) => {
      const handler = () => callback();
      ipcRenderer.on("library:changed", handler);
      return () => ipcRenderer.removeListener("library:changed", handler);
    },
  },
  backup: {
    now: call("backup:now"),
    last: call("backup:last"),
  },
  settings: {
    get: call("settings:get"),
    set: call("settings:set"),
    setSecret: call("settings:setSecret"),
    testPhone: call("settings:testPhone"),
    mcpServers: call("mcp:servers"),
  },
  agent: {
    list: call("agent:list"),
    search: call("agent:search"),
    get: call("agent:get"),
    create: call("agent:create"),
    send: call("agent:send"),
    stop: call("agent:stop"),
    signIn: call("agent:signIn"),
    fresh: call("agent:fresh"),
    rename: call("agent:rename"),
    setOptions: call("agent:options"),
    remove: call("agent:delete"),
    move: call("agent:move"),
    peek: call("agent:peek"),
    onEvent: on("agent:event"),
  },
  studio: {
    list: call("studio:list"),
    call: call("studio:call"),
  },
  anim: {
    list: call("anim:list"),
    read: call("anim:read"),
    move: call("anim:move"),
    copy: call("anim:copy"),
    write: call("anim:write"),
    toStudio: call("anim:toStudio"),
    writeSheet: call("anim:writeSheet"),
    onChange: on("anim:changed"),
  },
  vfx: {
    list: call("vfx:list"),
    read: call("vfx:read"),
    write: call("vfx:write"),
    writeSheet: call("vfx:writeSheet"),
    toStudio: call("vfx:toStudio"),
    onChange: on("vfx:changed"),
  },
  team: {
    list: call("team:list"),
    read: call("team:read"),
    review: call("team:review"),
    lessons: call("team:lessons"),
    setLesson: call("team:setLesson"),
  },
  pipeline: {
    get: call("pipeline:get"),
    start: call("pipeline:start"),
    approve: call("pipeline:approve"),
    stop: call("pipeline:stop"),
    rerun: call("pipeline:rerun"),
    busy: call("pipeline:busy"),
    bake: call("pipeline:bake"),
    setBake: call("pipeline:setBake"),
    report: call("pipeline:report"),
    options: call("pipeline:options"),
    setOptions: call("pipeline:setOptions"),
    onChange: on("pipeline:changed"),
  },
  doctor: {
    run: call("doctor:run"),
    last: call("doctor:last"),
    onChange: on("doctor:changed"),
  },
  overview: {
    get: call("overview:get"),
    inbox: call("overview:inbox"),
  },
  windows: {
    openAnimator: call("windows:openAnimator"),
    animatorOpen: call("windows:animatorOpen"),
    onAnimator: on("windows:animator"),
  },
  knowledge: {
    map: call("knowledge:map"),
    openVault: call("knowledge:openVault"),
  },
  memory: {
    get: call("memory:get"),
    save: call("memory:save"),
    onChanged: on("memory:changed"),
  },
  games: {
    list: call("games:list"),
    save: call("games:save"),
    remove: call("games:delete"),
    readPicture: call("games:readPicture"),
    setIconPng: call("games:setIconPng"),
    getActive: call("games:getActive"),
    setActive: call("games:setActive"),
    onChanged: on("games:changed"),
    onActive: on("games:active"),
  },
  activity: {
    list: call("activity:list"),
    log: call("activity:log"),
  },
  playtest: {
    list: call("playtest:list"),
    run: call("playtest:run"),
    onProgress: on("playtest:progress"),
  },
  snapshots: {
    list: call("snapshots:list"),
    restore: call("snapshots:restore"),
  },
  uiKits: {
    list: call("uiKits:list"),
    install: call("uiKits:install"),
    uninstall: call("uiKits:uninstall"),
    studios: call("uiKits:studios"),
  },
  uploads: {
    list: call("uploads:list"),
    add: call("uploads:add"),
    remove: call("uploads:remove"),
    clearDone: call("uploads:clearDone"),
    run: call("uploads:run"),
    onChange: on("uploads:changed"),
  },
  cloud: {
    verify: call("cloud:verify"),
    publish: call("cloud:publish"),
  },
  stats: {
    public: call("stats:public"),
    history: call("stats:history"),
    universeForPlace: call("stats:universeForPlace"),
    icon: call("stats:icon"),
    onUpdate: on("stats:update"),
  },
  reference: {
    list: call("reference:list"),
    get: call("reference:get"),
    analyze: call("reference:analyze"),
    onProgress: on("reference:progress"),
  },
  refImages: {
    find: call("refimages:find"),
    tags: call("refimages:tags"),
    update: call("refimages:update"),
    add: call("refimages:add"),
  },
  roblox: {
    // Errors come back as { error } (main.cjs keeps them out of the log) and are thrown here as before.
    fetchAsset: async (...args) => {
      const r = await ipcRenderer.invoke("roblox:fetchAsset", ...args);
      if (r && !(r instanceof Uint8Array) && typeof r.error === "string") throw new Error(r.error);
      return r;
    },
    fetchThumb: async (...args) => {
      const r = await ipcRenderer.invoke("roblox:fetchThumb", ...args);
      if (r && !(r instanceof Uint8Array) && typeof r.error === "string") throw new Error(r.error);
      return r;
    },
    meshSource: call("roblox:meshSource"),
    meshesToLoad: call("roblox:meshesToLoad"),
    prefetchMeshes: call("roblox:prefetchMeshes"),
  },
  dialog: {
    open: call("dialog:open"),
  },
  reveal: call("shell:reveal"),
});
