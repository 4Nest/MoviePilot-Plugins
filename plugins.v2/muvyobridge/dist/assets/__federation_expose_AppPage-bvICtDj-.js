import { importShared } from './__federation_fn_import-JrT3xvdd.js';
import Config, { _ as _export_sfc, M as MvDirPickerDialog } from './__federation_expose_Config-BmrKG2XP.js';

function formatBytes(bytes) {
  const num = Number(bytes || 0);
  if (!Number.isFinite(num) || num <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let val = num;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(val >= 100 ? 0 : 2)} ${units[idx]}`;
}
function formatSpeed(bps) {
  const num = Number(bps || 0);
  if (!Number.isFinite(num) || num <= 0) return "";
  return `${formatBytes(num)}/s`;
}
function formatNumber(num) {
  const val = Number(num || 0);
  if (!Number.isFinite(val)) return "0";
  return val.toLocaleString("zh-CN");
}
function formatTimeShort(raw) {
  if (raw === null || raw === void 0 || raw === "") return "-";
  let date;
  if (typeof raw === "number" || /^\d{9,13}$/.test(String(raw))) {
    const n = Number(raw);
    date = new Date(n > 1e12 ? n : n * 1e3);
  } else {
    date = new Date(String(raw));
  }
  if (Number.isNaN(date.getTime())) return String(raw).slice(0, 16);
  const pad = (v) => String(v).padStart(2, "0");
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const {defineComponent:_defineComponent$1} = await importShared('vue');

const {resolveComponent:_resolveComponent$1,createVNode:_createVNode$1,toDisplayString:_toDisplayString$1,openBlock:_openBlock$1,createElementBlock:_createElementBlock$1,createCommentVNode:_createCommentVNode$1,createTextVNode:_createTextVNode$1,normalizeClass:_normalizeClass$1,createElementVNode:_createElementVNode$1,unref:_unref$1,Fragment:_Fragment$1,withCtx:_withCtx$1,createBlock:_createBlock$1,withModifiers:_withModifiers$1,withKeys:_withKeys,renderList:_renderList$1} = await importShared('vue');

const _hoisted_1$1 = { class: "inbox-wrap" };
const _hoisted_2$1 = { class: "inbox-topbar mb-3" };
const _hoisted_3$1 = {
  class: "inbox-seg",
  role: "tablist"
};
const _hoisted_4$1 = ["aria-selected"];
const _hoisted_5$1 = {
  key: 0,
  class: "inbox-seg__badge"
};
const _hoisted_6$1 = ["aria-selected"];
const _hoisted_7$1 = { class: "inbox-quota-strip" };
const _hoisted_8$1 = { class: "mv-tabular" };
const _hoisted_9$1 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-tabular"
};
const _hoisted_10$1 = { class: "mv-card mb-3" };
const _hoisted_11$1 = { class: "inbox-head" };
const _hoisted_12$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_13$1 = { class: "d-flex align-center ga-2" };
const _hoisted_14$1 = {
  key: 0,
  class: "inbox-dir-pills mt-2"
};
const _hoisted_15$1 = ["onClick"];
const _hoisted_16$1 = { class: "mv-table-card" };
const _hoisted_17$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_18$1 = { class: "text-body-2 font-weight-semibold mv-tabular" };
const _hoisted_19$1 = { class: "text-primary" };
const _hoisted_20$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_21$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_22$1 = { class: "mv-section-title" };
const _hoisted_23$1 = { class: "text-caption text-medium-emphasis ml-1 mv-tabular" };
const _hoisted_24$1 = { class: "inbox-filter-strip" };
const _hoisted_25$1 = ["onClick"];
const _hoisted_26$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_27$1 = {
  key: 0,
  class: "px-4 py-3 text-caption text-warning"
};
const _hoisted_28$1 = {
  key: 1,
  class: "mv-empty-box"
};
const _hoisted_29$1 = { class: "mv-desktop-only" };
const _hoisted_30$1 = {
  style: { "width": "42px" },
  class: "pr-0"
};
const _hoisted_31$1 = { class: "pr-0" };
const _hoisted_32$1 = { class: "inbox-task-cell" };
const _hoisted_33$1 = ["title"];
const _hoisted_34$1 = ["title"];
const _hoisted_35$1 = { class: "inbox-tr-path mv-mono" };
const _hoisted_36$1 = ["title"];
const _hoisted_37$1 = { class: "inbox-tr-path is-fail" };
const _hoisted_38$1 = { class: "text-no-wrap mv-tabular" };
const _hoisted_39$1 = { class: "d-flex align-center justify-space-between ga-1 mb-1" };
const _hoisted_40$1 = { class: "text-caption text-info mv-tabular" };
const _hoisted_41$1 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-tabular"
};
const _hoisted_42$1 = { class: "text-no-wrap text-caption text-medium-emphasis mv-tabular" };
const _hoisted_43$1 = { class: "text-right text-no-wrap" };
const _hoisted_44$1 = { class: "mv-mobile-only pa-3" };
const _hoisted_45$1 = { class: "mv-list-group" };
const _hoisted_46$1 = { class: "d-flex align-start ga-2 mb-1" };
const _hoisted_47$1 = { class: "min-w-0 flex-grow-1" };
const _hoisted_48$1 = { class: "font-weight-medium text-body-2 text-truncate" };
const _hoisted_49$1 = ["title"];
const _hoisted_50$1 = { class: "inbox-tr-path mv-mono" };
const _hoisted_51$1 = ["title"];
const _hoisted_52$1 = { class: "inbox-tr-path is-fail" };
const _hoisted_53$1 = { class: "d-flex align-center justify-space-between ga-2 mt-1" };
const _hoisted_54$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_55$1 = { class: "d-flex align-center ga-1" };
const _hoisted_56$1 = {
  key: 0,
  class: "inbox-pager"
};
const _hoisted_57$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_58$1 = { class: "d-flex ga-1" };
const _hoisted_59$1 = { class: "mv-card mb-3" };
const _hoisted_60$1 = { class: "inbox-head" };
const _hoisted_61$1 = {
  key: 0,
  class: "inbox-dir-pills mt-2"
};
const _hoisted_62$1 = ["onClick"];
const _hoisted_63$1 = { class: "d-flex align-center justify-space-between flex-wrap ga-2 mt-3" };
const _hoisted_64$1 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_65$1 = {
  key: 1,
  class: "inbox-well mt-3"
};
const _hoisted_66$1 = { class: "d-flex align-center justify-space-between flex-wrap ga-2" };
const _hoisted_67$1 = { class: "font-weight-medium text-body-2" };
const _hoisted_68$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_69$1 = {
  key: 0,
  class: "inbox-browse-list mt-2"
};
const _hoisted_70$1 = ["onClick"];
const _hoisted_71$1 = { class: "text-body-2 text-truncate flex-grow-1" };
const _hoisted_72$1 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-tabular flex-shrink-0"
};
const _hoisted_73$1 = { class: "mv-table-card" };
const _hoisted_74$1 = { class: "mv-table-head" };
const _hoisted_75$1 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_76$1 = { class: "mv-desktop-only" };
const _hoisted_77$1 = { class: "text-no-wrap text-caption text-medium-emphasis mv-tabular" };
const _hoisted_78$1 = { class: "mv-mono text-caption" };
const _hoisted_79$1 = { class: "text-right text-no-wrap" };
const _hoisted_80$1 = { class: "mv-mobile-only pa-3" };
const _hoisted_81$1 = { class: "mv-list-group" };
const _hoisted_82$1 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_83$1 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_84$1 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_85$1 = { class: "d-flex align-center justify-space-between mt-1" };
const _hoisted_86$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_87$1 = { class: "d-flex ga-1" };
const _hoisted_88$1 = { class: "mv-dialog__header" };
const _hoisted_89$1 = { class: "d-flex align-center ga-2" };
const _hoisted_90$1 = { class: "text-body-2 mb-2" };
const _hoisted_91$1 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_92$1 = { class: "mv-dialog__header" };
const _hoisted_93$1 = { class: "d-flex align-center ga-2" };
const _hoisted_94$1 = { class: "font-weight-semibold" };
const _hoisted_95$1 = { class: "inbox-well mb-3 text-caption text-medium-emphasis text-truncate" };
const _hoisted_96$1 = { class: "d-flex ga-2 mb-3" };
const _hoisted_97$1 = {
  key: 0,
  class: "inbox-cand-list mb-3"
};
const _hoisted_98$1 = ["onClick", "onDblclick"];
const _hoisted_99$1 = { class: "font-weight-medium text-truncate" };
const _hoisted_100$1 = { class: "text-caption text-medium-emphasis flex-shrink-0" };
const _hoisted_101$1 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_102$1 = { class: "mv-dialog__header" };
const _hoisted_103$1 = { class: "d-flex align-center ga-2" };
const _hoisted_104$1 = {
  key: 0,
  class: "text-caption text-error mt-2"
};
const _hoisted_105$1 = { class: "d-flex justify-end ga-2 mt-4" };
const {computed: computed$1,onBeforeUnmount: onBeforeUnmount$1,onMounted: onMounted$1,reactive: reactive$1,ref: ref$1,watch: watch$1} = await importShared('vue');
const CACHE_TTL_MS = 10 * 60 * 1e3;
const SOFT_STALE_MS = 15 * 1e3;
const _sfc_main$1 = /* @__PURE__ */ _defineComponent$1({
  __name: "CloudInboxPanel",
  props: {
    api: {},
    pluginId: {},
    config: {},
    drives: {},
    pathPairs: {},
    guardAtRisk: { type: Boolean },
    active: { type: Boolean }
  },
  emits: ["notify", "pick-dir", "trigger-strm", "updated"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const subMode = ref$1("offline");
    const isPanelActive = computed$1(() => props.active !== false);
    const memCacheByPlugin = /* @__PURE__ */ new Map();
    function getSessionKey() {
      return `muvyo_inbox_cache_v1:${props.pluginId || "MuvyoBridge"}`;
    }
    function readCacheStore() {
      const key = getSessionKey();
      const mem = memCacheByPlugin.get(key);
      if (mem) return mem;
      try {
        const raw = window.sessionStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            const store = {
              offline: parsed.offline && typeof parsed.offline === "object" ? parsed.offline : {},
              share: parsed.share && typeof parsed.share === "object" ? parsed.share : void 0
            };
            memCacheByPlugin.set(key, store);
            return store;
          }
        }
      } catch {
      }
      const empty = { offline: {} };
      memCacheByPlugin.set(key, empty);
      return empty;
    }
    function persistCacheStore(store) {
      const key = getSessionKey();
      memCacheByPlugin.set(key, store);
      try {
        window.sessionStorage.setItem(key, JSON.stringify(store));
      } catch {
      }
    }
    const offlineLoading = ref$1(false);
    const hasLoadedOffline = ref$1(false);
    const lastOfflineFetchedAt = ref$1(0);
    const lastShareFetchedAt = ref$1(0);
    const offlineSubmitting = ref$1(false);
    const offlineBusy = ref$1("");
    const offlineStorage = ref$1("");
    const offlineRoute = ref$1("native");
    const offlineDriveType = ref$1("115");
    const routeDrives = ref$1([]);
    const shareDrives = ref$1([]);
    const btDownloader = ref$1({});
    const quota = ref$1({});
    const tasks = ref$1([]);
    const taskTotal = ref$1(0);
    const taskPage = ref$1(1);
    const taskPageCount = ref$1(1);
    const taskFilter = ref$1("all");
    const offlineErrors = ref$1([]);
    const offlineForm = reactive$1({
      urls: "",
      wp_path: "",
      delete_after_upload: false
    });
    const deleteDialog = reactive$1({
      open: false,
      task: null,
      delSource: false,
      loading: false
    });
    const clearDialog = reactive$1({
      open: false,
      flag: 0,
      loading: false
    });
    const selectedTaskHashes = ref$1([]);
    const batchTransferring = ref$1(false);
    const manualDialog = reactive$1({
      open: false,
      tasks: [],
      query: "",
      searching: false,
      results: [],
      tmdbid: "",
      mtype: "电视剧",
      season: "",
      submitting: false
    });
    const shareRecords = ref$1([]);
    const shareLoading = ref$1(false);
    const shareForm = reactive$1({
      share_url: "",
      receive_code: "",
      storage: "",
      target_path: "",
      trigger_strm_after: false,
      parsing: false,
      browsing: false,
      receiving: false,
      parsed: null,
      browseItems: [],
      selectedFileIds: []
    });
    const isBtRoute = computed$1(() => offlineRoute.value === "bt");
    const isPan123 = computed$1(() => offlineDriveType.value === "123pan" && !isBtRoute.value);
    const neoTransferTargetPath = computed$1(() => String(props.config?.offline_download?.neo_transfer_target_path || "").trim());
    const neoTransferEngine = computed$1(() => String(props.config?.offline_download?.neo_transfer_engine || "auto"));
    const neoTransferAutoEnabled = computed$1(() => Boolean(props.config?.offline_download?.trigger_neo_transfer));
    const neoTransferStrmAfter = computed$1(() => props.config?.offline_download?.neo_transfer_strm_after !== false);
    const neoTransferBadgeText = computed$1(() => {
      const target = neoTransferTargetPath.value || "/media";
      return neoTransferStrmAfter.value ? `自动入库 ${target} + STRM` : `自动入库 ${target}`;
    });
    const transferringHash = ref$1("");
    const storageOptions = computed$1(() => {
      if (routeDrives.value.length) {
        return routeDrives.value.map((d) => ({
          title: `${d.name || d.slug}${d.route === "bt" ? " (BT)" : ""}`,
          value: d.slug
        }));
      }
      if (props.drives.length) {
        return props.drives.map((d) => ({ title: d.name || d.slug, value: d.slug }));
      }
      const fallback = props.config?.default_storage || "115-default";
      return [{ title: fallback, value: fallback }];
    });
    const shareStorageOptions = computed$1(() => {
      const list = shareDrives.value.filter((d) => d.share_receive !== false);
      if (list.length) {
        return list.map((d) => ({ title: d.name || d.slug, value: d.slug }));
      }
      return storageOptions.value;
    });
    const detectedLinks = computed$1(() => {
      const raw = offlineForm.urls || "";
      const magnets = raw.match(/magnet:\?xt=urn:btih:[A-Za-z0-9]{32,40}[^\s"'<>，。；]*/gi) || [];
      const ed2ks = raw.match(/ed2k:\/\/\|file\|[^\s"'<>]+/gi) || [];
      const shares = raw.match(/https?:\/\/(?:115\.com|115cdn\.com|anxia\.com)\/s\/[A-Za-z0-9]+(?:\?[^\s，。,;；]*)?/gi) || [];
      const allHttp = raw.match(/(?:https?|ftp|thunder):\/\/[^\s"'<>，。；]+/gi) || [];
      const direct = allHttp.filter(
        (u) => !/^https?:\/\/(?:115\.com|115cdn\.com|anxia\.com)\/s\//i.test(u)
      );
      const total = (/* @__PURE__ */ new Set([...magnets.map((s) => s.toLowerCase()), ...ed2ks, ...direct])).size;
      return {
        total,
        magnet: new Set(magnets.map((s) => s.toLowerCase())).size,
        ed2k: new Set(ed2ks).size,
        direct: new Set(direct).size,
        shareUrl: shares[0] || ""
      };
    });
    const clearFlagOptions = computed$1(() => {
      if (isPan123.value || isBtRoute.value) {
        return [
          { title: "已完成 / 已失败", value: 0 },
          { title: "全部任务", value: 1 }
        ];
      }
      return [
        { title: "已完成", value: 0 },
        { title: "已失败", value: 2 },
        { title: "进行中", value: 3 },
        { title: "全部任务", value: 1 },
        { title: "已完成 + 删源文件", value: 4 },
        { title: "全部任务 + 删源文件", value: 5 }
      ];
    });
    function isTransferFailed(t) {
      return t.neo_transfer?.status === "failed";
    }
    function isTransferOk(t) {
      return t.neo_transfer?.status === "ok";
    }
    const taskCounts = computed$1(() => {
      let active = 0;
      let finished = 0;
      let retry = 0;
      let failed = 0;
      for (const t of tasks.value) {
        if (isTaskFinished(t)) {
          finished += 1;
          if (isTransferFailed(t)) retry += 1;
        } else if (isTaskFailed(t)) {
          failed += 1;
        } else {
          active += 1;
        }
      }
      return { total: tasks.value.length, active, finished, retry, failed };
    });
    const filteredTasks = computed$1(() => {
      if (taskFilter.value === "all") return tasks.value;
      return tasks.value.filter((t) => {
        if (taskFilter.value === "finished") return isTaskFinished(t);
        if (taskFilter.value === "retry") return isTaskFinished(t) && isTransferFailed(t);
        if (taskFilter.value === "failed") return isTaskFailed(t);
        return !isTaskFinished(t) && !isTaskFailed(t);
      });
    });
    const selectableFilteredTasks = computed$1(() => filteredTasks.value.filter((t) => isTaskFinished(t)));
    const selectedTasksList = computed$1(() => {
      const chosen = new Set(selectedTaskHashes.value);
      return filteredTasks.value.filter((t) => chosen.has(t.info_hash) && isTaskFinished(t));
    });
    const lastSelectedHash = ref$1("");
    const allSelectableChecked = computed$1(
      () => selectableFilteredTasks.value.length > 0 && selectableFilteredTasks.value.every((t) => selectedTaskHashes.value.includes(t.info_hash))
    );
    function toggleSelectAllFiltered() {
      if (allSelectableChecked.value) {
        const rm = new Set(selectableFilteredTasks.value.map((t) => t.info_hash));
        selectedTaskHashes.value = selectedTaskHashes.value.filter((h) => !rm.has(h));
        lastSelectedHash.value = "";
      } else {
        const next = new Set(selectedTaskHashes.value);
        for (const t of selectableFilteredTasks.value) next.add(t.info_hash);
        selectedTaskHashes.value = Array.from(next);
      }
    }
    function toggleSelectTask(hash, shiftKey = false) {
      if (shiftKey && lastSelectedHash.value && lastSelectedHash.value !== hash) {
        const list = selectableFilteredTasks.value.map((t) => t.info_hash);
        const fromIdx = list.indexOf(lastSelectedHash.value);
        const toIdx = list.indexOf(hash);
        if (fromIdx !== -1 && toIdx !== -1) {
          const [start, end] = fromIdx < toIdx ? [fromIdx, toIdx] : [toIdx, fromIdx];
          const next = new Set(selectedTaskHashes.value);
          for (let i = start; i <= end; i += 1) {
            next.add(list[i]);
          }
          selectedTaskHashes.value = Array.from(next);
          lastSelectedHash.value = hash;
          return;
        }
      }
      if (selectedTaskHashes.value.includes(hash)) {
        selectedTaskHashes.value = selectedTaskHashes.value.filter((h) => h !== hash);
      } else {
        selectedTaskHashes.value = [...selectedTaskHashes.value, hash];
      }
      lastSelectedHash.value = hash;
    }
    function clearSelection() {
      selectedTaskHashes.value = [];
      lastSelectedHash.value = "";
    }
    watch$1([taskFilter, taskPage, offlineStorage], () => {
      if (selectedTaskHashes.value.length) {
        clearSelection();
      }
    });
    function guessSearchKeyword(taskName) {
      const raw = String(taskName || "").trim();
      if (!raw) return "";
      return raw.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/\[[^\]]*\]/g, " ").replace(/\([^)]*\)/g, " ").replace(/\s*[-–_]\s*\d{1,3}\b.*$/, "").replace(/\bS\d{1,2}E\d{1,3}.*$/i, "").replace(/\s+/g, " ").trim();
    }
    function openManualTransfer(targetTasks) {
      if (!targetTasks.length) return;
      manualDialog.tasks = targetTasks;
      manualDialog.query = guessSearchKeyword(targetTasks[0]?.name);
      manualDialog.results = [];
      manualDialog.tmdbid = "";
      manualDialog.mtype = "电视剧";
      manualDialog.season = "";
      manualDialog.open = true;
      if (manualDialog.query.trim()) {
        searchMediaForManual(true);
      }
    }
    async function searchMediaForManual(silentEmpty = false) {
      const q = manualDialog.query.trim();
      if (!q || !props.api?.get) return;
      manualDialog.searching = true;
      try {
        const res = await props.api.get("media/search", { params: { title: q, type: "media" } });
        const arr = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        manualDialog.results = arr.filter((it) => it?.tmdb_id).slice(0, 8).map((it) => ({
          title: String(it.title || it.original_title || ""),
          year: String(it.year || ""),
          tmdb_id: Number(it.tmdb_id),
          type: String(it.type || "电视剧")
        }));
        if (!manualDialog.results.length && !silentEmpty) {
          emit("notify", "未搜到匹配作品，请换完整中文/英文片名或直接填 TMDB ID", "info");
        }
      } catch (err) {
        if (!silentEmpty) emit("notify", err?.message || "搜索媒体失败", "error");
      } finally {
        manualDialog.searching = false;
      }
    }
    function pickManualCandidate(cand) {
      manualDialog.tmdbid = String(cand.tmdb_id);
      manualDialog.mtype = cand.type === "电影" ? "电影" : "电视剧";
    }
    function buildTaskTransferPayload(task) {
      return {
        info_hash: task.info_hash,
        name: task.name || "",
        file_id: task.file_id || "",
        pick_code: task.pick_code || "",
        del_path: task.del_path || "",
        wp_path: offlineForm.wp_path.trim(),
        storage: offlineStorage.value
      };
    }
    async function submitManualTransfer() {
      if (!props.api?.post || !manualDialog.tasks.length) return;
      const tmdbidStr = manualDialog.tmdbid.trim();
      if (!tmdbidStr || !/^\d+$/.test(tmdbidStr)) {
        emit("notify", "请搜索并选择作品，或输入有效的数字 TMDB ID", "warning");
        return;
      }
      manualDialog.submitting = true;
      try {
        const body = {
          tmdbid: Number(tmdbidStr),
          mtype: manualDialog.mtype,
          target_path: neoTransferTargetPath.value,
          storage: offlineStorage.value,
          wp_path: offlineForm.wp_path.trim()
        };
        if (manualDialog.season.trim()) {
          body.season = Number(manualDialog.season.trim());
        }
        if (manualDialog.tasks.length > 1) {
          body.tasks = manualDialog.tasks.map(buildTaskTransferPayload);
        } else {
          Object.assign(body, buildTaskTransferPayload(manualDialog.tasks[0]));
        }
        const res = await props.api.post(`plugin/${props.pluginId}/offline/transfer`, body);
        if (res?.success) {
          emit("notify", res.message || "指定作品整理完成", "success");
          manualDialog.open = false;
          selectedTaskHashes.value = [];
          await loadOfflineOverview(true, true);
          emit("updated");
        } else {
          emit("notify", res?.message || "整理失败", "warning");
          await loadOfflineOverview(true, true);
        }
      } catch (err) {
        emit("notify", err?.message || "指定作品整理异常", "error");
      } finally {
        manualDialog.submitting = false;
      }
    }
    async function triggerBatchTransfer() {
      if (!props.api?.post || !selectedTasksList.value.length) return;
      batchTransferring.value = true;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/offline/transfer`, {
          tasks: selectedTasksList.value.map(buildTaskTransferPayload),
          target_path: neoTransferTargetPath.value,
          storage: offlineStorage.value,
          wp_path: offlineForm.wp_path.trim()
        });
        if (res?.success) {
          emit("notify", res.message || "批量整理完成", "success");
          selectedTaskHashes.value = [];
        } else {
          emit("notify", res?.message || "批量整理未成功，可尝试「指定作品整理」", "warning");
        }
        await loadOfflineOverview(true, true);
        emit("updated");
      } catch (err) {
        emit("notify", err?.message || "批量整理异常", "error");
      } finally {
        batchTransferring.value = false;
      }
    }
    const quotaRemainPercent = computed$1(() => {
      const total = Number(quota.value?.count || 0);
      const surplus = Number(quota.value?.surplus ?? 0);
      if (total <= 0) return 0;
      return Math.max(0, Math.min(100, Math.round(surplus / total * 100)));
    });
    const quotaBarColor = computed$1(() => {
      if (quotaRemainPercent.value <= 10) return "error";
      if (quotaRemainPercent.value <= 25) return "warning";
      return "primary";
    });
    const quickCloudDirs = computed$1(() => {
      const dirs = [];
      const seen = /* @__PURE__ */ new Set();
      const odPath = String(props.config?.offline_download?.default_target_path || "").trim();
      if (odPath) {
        seen.add(odPath);
        dirs.push({ name: "默认离线", path: odPath, storage: offlineStorage.value });
      }
      for (const p of props.pathPairs) {
        const dir = String(p.source_dir || "").trim();
        if (!dir || seen.has(dir)) continue;
        seen.add(dir);
        dirs.push({ name: p.name, path: dir, storage: p.storage });
      }
      return dirs.slice(0, 6);
    });
    function isTaskFinished(task) {
      const ds = String(task.display_status || "").toLowerCase();
      return task.status === 2 || ds === "finished" || ds === "completed" || ds === "done";
    }
    function isTaskFailed(task) {
      const ds = String(task.display_status || "").toLowerCase();
      return task.status === -1 || ds === "failed" || ds === "error";
    }
    function taskStatusMeta(task) {
      if (isTaskFinished(task)) return { label: task.status_text || "已完成", color: "success" };
      if (isTaskFailed(task)) return { label: task.status_text || "失败", color: "error" };
      if (task.status === 1) return { label: task.status_text || "下载中", color: "info" };
      return { label: task.status_text || "分配中", color: "warning" };
    }
    function taskPercent(task) {
      const raw = Number(task.display_percent ?? task.percentDone ?? 0);
      if (!Number.isFinite(raw)) return 0;
      return Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
    }
    function browseItemId(item) {
      return String(item.fid || item.cid || item.id || "");
    }
    function browseItemName(item) {
      return String(item.n || item.name || item.file_name || "-");
    }
    let pollTimer = null;
    function syncOfflinePolling() {
      const hasActive = isPanelActive.value && taskCounts.value.active > 0 && subMode.value === "offline";
      if (hasActive && !pollTimer) {
        pollTimer = setInterval(() => {
          loadOfflineOverview(true, true);
        }, 5e3);
      } else if (!hasActive && pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }
    watch$1(
      () => [isPanelActive.value, taskCounts.value.active, subMode.value],
      () => syncOfflinePolling()
    );
    function currentOfflineCacheKey() {
      const st = offlineStorage.value || props.config?.offline_download?.default_storage || props.config?.default_storage || "";
      return `${st}::${taskPage.value}`;
    }
    function applyOfflineData(d) {
      if (!offlineStorage.value && d.storage) offlineStorage.value = d.storage;
      offlineRoute.value = d.route || "native";
      offlineDriveType.value = d.drive_type || "115";
      routeDrives.value = Array.isArray(d.routes) ? d.routes : [];
      shareDrives.value = Array.isArray(d.share_drives) ? d.share_drives : [];
      btDownloader.value = d.bt_downloader || {};
      quota.value = d.quota || {};
      tasks.value = Array.isArray(d.tasks) ? d.tasks : [];
      taskTotal.value = Number(d.total || tasks.value.length || 0);
      taskPage.value = Number(d.page || 1);
      taskPageCount.value = Math.max(1, Number(d.page_count || 1));
      offlineErrors.value = Array.isArray(d.errors) ? d.errors : [];
      if (!offlineForm.wp_path && d.default_path) {
        offlineForm.wp_path = d.default_path;
      }
      if (!shareForm.storage) {
        shareForm.storage = props.config?.default_storage || d.storage || "115-default";
      }
      hasLoadedOffline.value = true;
    }
    function hydrateOfflineFromCache() {
      const store = readCacheStore();
      const key = currentOfflineCacheKey();
      const entry = store.offline[key] || store.offline[`::${taskPage.value}`];
      if (!entry || !entry.data) return 0;
      if (Date.now() - entry.ts > CACHE_TTL_MS) return 0;
      applyOfflineData(entry.data);
      lastOfflineFetchedAt.value = entry.ts;
      syncOfflinePolling();
      return entry.ts;
    }
    function hydrateShareFromCache() {
      const store = readCacheStore();
      if (!store.share || !Array.isArray(store.share.items)) return 0;
      if (Date.now() - store.share.ts > CACHE_TTL_MS) return 0;
      shareRecords.value = store.share.items;
      lastShareFetchedAt.value = store.share.ts;
      return store.share.ts;
    }
    async function loadOfflineOverview(silent = false, force = false) {
      if (!props.api?.get) return;
      if (!silent) offlineLoading.value = true;
      try {
        const query = new URLSearchParams({ page: String(taskPage.value) });
        if (offlineStorage.value) query.set("storage", offlineStorage.value);
        if (force) query.set("force", "1");
        const res = await props.api.get(`plugin/${props.pluginId}/offline/overview?${query.toString()}`);
        if (res?.success && res.data) {
          const d = res.data;
          applyOfflineData(d);
          const now = Date.now();
          lastOfflineFetchedAt.value = now;
          const store = readCacheStore();
          const resolvedKey = `${d.storage || offlineStorage.value || ""}::${Number(d.page || taskPage.value || 1)}`;
          store.offline[resolvedKey] = { ts: now, data: d };
          store.offline[currentOfflineCacheKey()] = { ts: now, data: d };
          persistCacheStore(store);
          syncOfflinePolling();
        } else if (!silent && res?.message) {
          emit("notify", res.message, "warning");
        }
      } catch (err) {
        if (!silent) emit("notify", err?.message || "加载离线下载数据失败", "error");
      } finally {
        if (!silent) offlineLoading.value = false;
      }
    }
    async function loadShareRecords(silent = false, force = false) {
      if (!props.api?.get) return;
      if (!silent) shareLoading.value = true;
      try {
        const url = force ? `plugin/${props.pluginId}/share/records?force=1` : `plugin/${props.pluginId}/share/records`;
        const res = await props.api.get(url);
        if (res?.success && res.data) {
          const items = res.data.items || res.data.records || [];
          shareRecords.value = items;
          const now = Date.now();
          lastShareFetchedAt.value = now;
          const store = readCacheStore();
          store.share = { ts: now, items };
          persistCacheStore(store);
        }
      } catch {
      } finally {
        if (!silent) shareLoading.value = false;
      }
    }
    function handleStorageSwitch(slug) {
      offlineStorage.value = slug;
      taskPage.value = 1;
      const cachedTs = hydrateOfflineFromCache();
      loadOfflineOverview(cachedTs > 0, false);
    }
    function changePage(next) {
      if (next < 1 || next > taskPageCount.value || next === taskPage.value) return;
      taskPage.value = next;
      const cachedTs = hydrateOfflineFromCache();
      loadOfflineOverview(cachedTs > 0, false);
    }
    async function submitOffline() {
      if (!offlineForm.urls.trim()) {
        emit("notify", "请先粘贴磁力、电驴或直链下载地址", "warning");
        return;
      }
      offlineSubmitting.value = true;
      try {
        const payload = {
          urls: offlineForm.urls.trim(),
          wp_path: offlineForm.wp_path.trim(),
          storage: offlineStorage.value
        };
        if (isBtRoute.value) {
          payload.delete_after_upload = offlineForm.delete_after_upload;
        }
        const res = await props.api.post(`plugin/${props.pluginId}/offline/add`, payload);
        if (res?.success) {
          emit("notify", res.message || "离线下载任务已提交", "success");
          offlineForm.urls = "";
          taskPage.value = 1;
          await loadOfflineOverview(true, true);
          emit("updated");
        } else {
          emit("notify", res?.message || "提交离线下载失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "提交离线下载异常", "error");
      } finally {
        offlineSubmitting.value = false;
      }
    }
    function switchToShareWithLink() {
      if (detectedLinks.value.shareUrl) {
        shareForm.share_url = detectedLinks.value.shareUrl;
        offlineForm.urls = "";
      }
      subMode.value = "share";
    }
    function openDeleteTask(task) {
      deleteDialog.task = task;
      deleteDialog.delSource = String(task.info_hash || "").startsWith("bt:");
      deleteDialog.open = true;
    }
    async function triggerNeoTransfer(task) {
      if (!props.api?.post) return;
      if (neoTransferEngine.value === "neo_storage" && !neoTransferTargetPath.value) {
        emit("notify", "NEO 原生存储模式需先在配置中填写目标目录", "warning");
        return;
      }
      const key = task.info_hash || task.name || "";
      transferringHash.value = key;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/offline/transfer`, {
          ...buildTaskTransferPayload(task),
          target_path: neoTransferTargetPath.value
        });
        if (res?.success) {
          emit("notify", res.message || "整理入库完成", "success");
          await loadOfflineOverview(true, true);
          emit("updated");
        } else {
          const msg = String(res?.message || "整理失败");
          emit("notify", msg, "warning");
          await loadOfflineOverview(true, true);
          if (msg.includes("未识别") || msg.includes("无法解析")) {
            openManualTransfer([task]);
          }
        }
      } catch (err) {
        emit("notify", err?.message || "触发云端整理异常", "error");
      } finally {
        transferringHash.value = "";
      }
    }
    async function confirmDeleteTask() {
      if (!deleteDialog.task) return;
      deleteDialog.loading = true;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/offline/delete`, {
          info_hash: deleteDialog.task.info_hash,
          del_source_file: deleteDialog.delSource,
          storage: offlineStorage.value
        });
        if (res?.success) {
          emit("notify", res.message || "已删除离线任务", "success");
          deleteDialog.open = false;
          await loadOfflineOverview(true, true);
          emit("updated");
        } else {
          emit("notify", res?.message || "删除失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "删除请求异常", "error");
      } finally {
        deleteDialog.loading = false;
      }
    }
    async function confirmClearTasks() {
      clearDialog.loading = true;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/offline/clear`, {
          flag: clearDialog.flag,
          storage: offlineStorage.value
        });
        if (res?.success) {
          emit("notify", res.message || "离线任务已清理", "success");
          clearDialog.open = false;
          taskPage.value = 1;
          await loadOfflineOverview(true, true);
          emit("updated");
        } else {
          emit("notify", res?.message || "清理失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "清理请求异常", "error");
      } finally {
        clearDialog.loading = false;
      }
    }
    async function copyText(text) {
      const val = String(text || "").trim();
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        emit("notify", "链接已复制", "success");
      } catch {
        emit("notify", "复制失败，请手动复制", "warning");
      }
    }
    function triggerStrmForPath(cloudPath, storage) {
      const dir = String(cloudPath || offlineForm.wp_path || "").trim();
      if (!dir) {
        emit("notify", "请先指定目标云盘目录后再生成 STRM", "warning");
        return;
      }
      emit("trigger-strm", {
        source_dir: dir,
        storage: storage || offlineStorage.value || props.config?.default_storage || "115-default"
      });
    }
    async function parseAndBrowseShare() {
      if (!shareForm.share_url.trim()) {
        emit("notify", "请输入 115 分享链接", "warning");
        return;
      }
      shareForm.parsing = true;
      shareForm.parsed = null;
      shareForm.browseItems = [];
      shareForm.selectedFileIds = [];
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/share/parse`, {
          share_url: shareForm.share_url.trim()
        });
        if (res?.success && res.data) {
          shareForm.parsed = res.data;
          if (res.data.receive_code && !shareForm.receive_code) {
            shareForm.receive_code = String(res.data.receive_code);
          }
          emit("notify", "分享链接解析成功", "success");
          const shareCode = String(res.data.share_code || "").trim();
          if (shareCode) {
            shareForm.browsing = true;
            try {
              const bRes = await props.api.post(`plugin/${props.pluginId}/share/browse`, {
                share_code: shareCode,
                receive_code: shareForm.receive_code.trim(),
                storage: shareForm.storage || props.config?.default_storage || "115-default"
              });
              if (bRes?.success && Array.isArray(bRes.data?.items)) {
                shareForm.browseItems = bRes.data.items;
              }
            } catch {
            } finally {
              shareForm.browsing = false;
            }
          }
        } else {
          emit("notify", res?.message || "解析失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "解析请求异常", "error");
      } finally {
        shareForm.parsing = false;
      }
    }
    function toggleBrowseSelect(fid) {
      if (!fid) return;
      if (shareForm.selectedFileIds.includes(fid)) {
        shareForm.selectedFileIds = shareForm.selectedFileIds.filter((x) => x !== fid);
      } else {
        shareForm.selectedFileIds = [...shareForm.selectedFileIds, fid];
      }
    }
    async function receiveShare() {
      if (!shareForm.share_url.trim() && !shareForm.parsed?.share_code) {
        emit("notify", "请输入 115 分享链接", "warning");
        return;
      }
      shareForm.receiving = true;
      try {
        const payload = {
          share_url: shareForm.share_url.trim(),
          share_code: String(shareForm.parsed?.share_code || "").trim(),
          receive_code: shareForm.receive_code.trim(),
          target_path: shareForm.target_path.trim(),
          storage: shareForm.storage || props.config?.default_storage || "115-default",
          trigger_strm_after: shareForm.trigger_strm_after
        };
        if (shareForm.selectedFileIds.length > 0) {
          payload.file_ids = shareForm.selectedFileIds;
        }
        const res = await props.api.post(`plugin/${props.pluginId}/share/receive`, payload);
        if (res?.success) {
          emit("notify", res.message || "已提交转存", "success");
          shareForm.share_url = "";
          shareForm.receive_code = "";
          shareForm.parsed = null;
          shareForm.browseItems = [];
          shareForm.selectedFileIds = [];
          await loadShareRecords(true, true);
          emit("updated");
        } else {
          emit("notify", res?.message || "转存失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "转存请求异常", "error");
      } finally {
        shareForm.receiving = false;
      }
    }
    async function deleteShareRecord(rec) {
      if (!rec?.id) return;
      offlineBusy.value = `share_del_${rec.id}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/share/record/delete`, { id: rec.id });
        if (res?.success) {
          emit("notify", "已删除转存记录", "success");
          await loadShareRecords(true, true);
        } else {
          emit("notify", res?.message || "删除失败", "error");
        }
      } catch (err) {
        emit("notify", err?.message || "删除请求异常", "error");
      } finally {
        offlineBusy.value = "";
      }
    }
    watch$1(
      () => shareForm.share_url,
      (val) => {
        const raw = String(val || "").trim();
        if (!raw) return;
        const urlMatch = raw.match(/https?:\/\/(?:115\.com|115cdn\.com|anxia\.com)\/s\/[A-Za-z0-9]+(?:\?[^\s，。,;；]*)?/i);
        const codeMatch = raw.match(/(?:访问码|提取码|密码|code)[：:\s]*([A-Za-z0-9]{4})/i) || raw.match(/[?&]password=([A-Za-z0-9]{4})/i);
        if (codeMatch && !shareForm.receive_code.trim()) {
          shareForm.receive_code = codeMatch[1];
        }
        if (urlMatch && urlMatch[0] !== raw && raw.length > urlMatch[0].length + 2) {
          shareForm.share_url = urlMatch[0];
        }
      }
    );
    watch$1(
      () => props.config,
      (cfg) => {
        if (!offlineStorage.value) {
          offlineStorage.value = cfg?.offline_download?.default_storage || cfg?.default_storage || "115-default";
        }
        if (!offlineForm.wp_path && cfg?.offline_download?.default_target_path) {
          offlineForm.wp_path = cfg.offline_download.default_target_path;
        }
        offlineForm.delete_after_upload = Boolean(cfg?.offline_download?.delete_after_upload);
        if (!shareForm.target_path && cfg?.share_transfer?.default_target_path) {
          shareForm.target_path = cfg.share_transfer.default_target_path;
        }
        if (!shareForm.storage) {
          shareForm.storage = cfg?.default_storage || "115-default";
        }
        shareForm.trigger_strm_after = Boolean(cfg?.share_transfer?.trigger_strm_after);
      },
      { immediate: true, deep: true }
    );
    watch$1(subMode, (mode) => {
      const now = Date.now();
      if (mode === "share") {
        if (!lastShareFetchedAt.value || now - lastShareFetchedAt.value > SOFT_STALE_MS) {
          loadShareRecords(shareRecords.value.length > 0, false);
        }
      } else if (!lastOfflineFetchedAt.value || now - lastOfflineFetchedAt.value > SOFT_STALE_MS) {
        loadOfflineOverview(hasLoadedOffline.value, false);
      }
    });
    watch$1(
      () => props.active,
      (active) => {
        if (!active) return;
        const now = Date.now();
        if (subMode.value === "offline") {
          if (!lastOfflineFetchedAt.value || now - lastOfflineFetchedAt.value > SOFT_STALE_MS) {
            loadOfflineOverview(hasLoadedOffline.value, false);
          }
        } else if (!lastShareFetchedAt.value || now - lastShareFetchedAt.value > SOFT_STALE_MS) {
          loadShareRecords(shareRecords.value.length > 0, false);
        }
      }
    );
    __expose({
      refresh: (force = false) => Promise.all([loadOfflineOverview(hasLoadedOffline.value && !force, force), loadShareRecords(true, force)]),
      setMode: (mode) => {
        subMode.value = mode;
      }
    });
    onMounted$1(() => {
      const cachedOfflineTs = hydrateOfflineFromCache();
      const cachedShareTs = hydrateShareFromCache();
      const now = Date.now();
      if (!cachedOfflineTs) {
        loadOfflineOverview(false, false);
      } else if (now - cachedOfflineTs > SOFT_STALE_MS) {
        loadOfflineOverview(true, false);
      }
      if (!cachedShareTs || now - cachedShareTs > SOFT_STALE_MS) {
        loadShareRecords(true, false);
      }
    });
    onBeforeUnmount$1(() => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    });
    return (_ctx, _cache) => {
      const _component_VIcon = _resolveComponent$1("VIcon");
      const _component_VProgressLinear = _resolveComponent$1("VProgressLinear");
      const _component_VChip = _resolveComponent$1("VChip");
      const _component_VBtn = _resolveComponent$1("VBtn");
      const _component_VSelect = _resolveComponent$1("VSelect");
      const _component_VTextarea = _resolveComponent$1("VTextarea");
      const _component_VTextField = _resolveComponent$1("VTextField");
      const _component_VCol = _resolveComponent$1("VCol");
      const _component_VSwitch = _resolveComponent$1("VSwitch");
      const _component_VRow = _resolveComponent$1("VRow");
      const _component_VProgressCircular = _resolveComponent$1("VProgressCircular");
      const _component_VCheckboxBtn = _resolveComponent$1("VCheckboxBtn");
      const _component_VTable = _resolveComponent$1("VTable");
      const _component_VCardText = _resolveComponent$1("VCardText");
      const _component_VCard = _resolveComponent$1("VCard");
      const _component_VDialog = _resolveComponent$1("VDialog");
      return _openBlock$1(), _createElementBlock$1("div", _hoisted_1$1, [
        _createElementVNode$1("div", _hoisted_2$1, [
          _createElementVNode$1("div", _hoisted_3$1, [
            _createElementVNode$1("button", {
              type: "button",
              role: "tab",
              "aria-selected": subMode.value === "offline",
              class: _normalizeClass$1(["inbox-seg__btn", { "is-active": subMode.value === "offline" }]),
              onClick: _cache[0] || (_cache[0] = ($event) => subMode.value = "offline")
            }, [
              _createVNode$1(_component_VIcon, {
                icon: "mdi-cloud-download-outline",
                size: "15"
              }),
              _cache[37] || (_cache[37] = _createTextVNode$1(" 离线下载 ", -1)),
              taskCounts.value.active ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_5$1, _toDisplayString$1(taskCounts.value.active), 1)) : _createCommentVNode$1("", true)
            ], 10, _hoisted_4$1),
            _createElementVNode$1("button", {
              type: "button",
              role: "tab",
              "aria-selected": subMode.value === "share",
              class: _normalizeClass$1(["inbox-seg__btn", { "is-active": subMode.value === "share" }]),
              onClick: _cache[1] || (_cache[1] = ($event) => subMode.value = "share")
            }, [
              _createVNode$1(_component_VIcon, {
                icon: "mdi-share-variant",
                size: "15"
              }),
              _cache[38] || (_cache[38] = _createTextVNode$1(" 分享转存 ", -1))
            ], 10, _hoisted_6$1)
          ]),
          _createElementVNode$1("div", _hoisted_7$1, [
            subMode.value === "offline" && !isBtRoute.value && quota.value.count ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
              _cache[39] || (_cache[39] = _createElementVNode$1("span", { class: "inbox-quota-label" }, "115 离线余量", -1)),
              _createElementVNode$1("strong", _hoisted_8$1, _toDisplayString$1(_unref$1(formatNumber)(quota.value.surplus)) + " / " + _toDisplayString$1(_unref$1(formatNumber)(quota.value.count)), 1),
              _createVNode$1(_component_VProgressLinear, {
                "model-value": quotaRemainPercent.value,
                color: quotaBarColor.value,
                height: "4",
                rounded: "",
                style: { "width": "72px" }
              }, null, 8, ["model-value", "color"]),
              quota.value.max_size ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_9$1, " 单任务 ≤ " + _toDisplayString$1(quota.value.max_size) + " GB ", 1)) : _createCommentVNode$1("", true)
            ], 64)) : subMode.value === "offline" && isBtRoute.value ? (_openBlock$1(), _createBlock$1(_component_VChip, {
              key: 1,
              size: "x-small",
              variant: "tonal",
              color: btDownloader.value.ready ? "info" : "warning"
            }, {
              default: _withCtx$1(() => [
                _createTextVNode$1(" BT 桥接：" + _toDisplayString$1(btDownloader.value.ready ? "就绪" : "未就绪"), 1)
              ]),
              _: 1
            }, 8, ["color"])) : _createCommentVNode$1("", true),
            __props.guardAtRisk ? (_openBlock$1(), _createBlock$1(_component_VChip, {
              key: 2,
              size: "x-small",
              variant: "tonal",
              color: "error"
            }, {
              default: _withCtx$1(() => [
                _createVNode$1(_component_VIcon, {
                  icon: "mdi-shield-alert-outline",
                  size: "12",
                  class: "mr-1"
                }),
                _cache[40] || (_cache[40] = _createTextVNode$1(" CloudGuard 风控中 ", -1))
              ]),
              _: 1
            })) : _createCommentVNode$1("", true)
          ])
        ]),
        subMode.value === "offline" ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
          _createElementVNode$1("div", _hoisted_10$1, [
            _createElementVNode$1("div", _hoisted_11$1, [
              _createElementVNode$1("div", _hoisted_12$1, [
                _cache[42] || (_cache[42] = _createElementVNode$1("div", { class: "mv-section-title" }, "提交离线任务", -1)),
                neoTransferAutoEnabled.value ? (_openBlock$1(), _createBlock$1(_component_VChip, {
                  key: 0,
                  size: "x-small",
                  variant: "tonal",
                  color: "primary"
                }, {
                  default: _withCtx$1(() => [
                    _createTextVNode$1(_toDisplayString$1(neoTransferBadgeText.value), 1)
                  ]),
                  _: 1
                })) : _createCommentVNode$1("", true),
                detectedLinks.value.total > 0 ? (_openBlock$1(), _createBlock$1(_component_VChip, {
                  key: 1,
                  size: "x-small",
                  variant: "tonal",
                  color: "info",
                  class: "mv-tabular"
                }, {
                  default: _withCtx$1(() => [
                    _createTextVNode$1(" 已识别 " + _toDisplayString$1(detectedLinks.value.total) + " 条 ", 1),
                    detectedLinks.value.magnet ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                      _createTextVNode$1(" · 磁力 " + _toDisplayString$1(detectedLinks.value.magnet), 1)
                    ], 64)) : _createCommentVNode$1("", true),
                    detectedLinks.value.ed2k ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
                      _createTextVNode$1(" · 电驴 " + _toDisplayString$1(detectedLinks.value.ed2k), 1)
                    ], 64)) : _createCommentVNode$1("", true),
                    detectedLinks.value.direct ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 2 }, [
                      _createTextVNode$1(" · 直链 " + _toDisplayString$1(detectedLinks.value.direct), 1)
                    ], 64)) : _createCommentVNode$1("", true)
                  ]),
                  _: 1
                })) : _createCommentVNode$1("", true),
                detectedLinks.value.shareUrl ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                  key: 2,
                  size: "x-small",
                  variant: "tonal",
                  color: "warning",
                  onClick: switchToShareWithLink
                }, {
                  default: _withCtx$1(() => [..._cache[41] || (_cache[41] = [
                    _createTextVNode$1(" 检测到 115 分享 · 去转存 ", -1)
                  ])]),
                  _: 1
                })) : _createCommentVNode$1("", true)
              ]),
              _createElementVNode$1("div", _hoisted_13$1, [
                storageOptions.value.length > 1 ? (_openBlock$1(), _createBlock$1(_component_VSelect, {
                  key: 0,
                  "model-value": offlineStorage.value,
                  items: storageOptions.value,
                  "item-title": "title",
                  "item-value": "value",
                  density: "compact",
                  variant: "outlined",
                  "hide-details": "",
                  style: { "min-width": "150px" },
                  "onUpdate:modelValue": handleStorageSwitch
                }, null, 8, ["model-value", "items"])) : (_openBlock$1(), _createBlock$1(_component_VChip, {
                  key: 1,
                  size: "x-small",
                  variant: "tonal"
                }, {
                  default: _withCtx$1(() => [
                    _createTextVNode$1(_toDisplayString$1(storageOptions.value[0]?.title || offlineStorage.value), 1)
                  ]),
                  _: 1
                }))
              ])
            ]),
            _createVNode$1(_component_VTextarea, {
              modelValue: offlineForm.urls,
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => offlineForm.urls = $event),
              class: "mt-3 inbox-textarea",
              rows: "3",
              variant: "outlined",
              density: "compact",
              "hide-details": "",
              placeholder: isBtRoute.value ? "粘贴磁力链接，每行一条（Cmd/Ctrl + Enter 提交）" : "粘贴 magnet / ed2k / http(s) 链接，支持多行或整段文本（Cmd/Ctrl + Enter 提交）",
              onKeydown: [
                _withKeys(_withModifiers$1(submitOffline, ["meta", "prevent"]), ["enter"]),
                _withKeys(_withModifiers$1(submitOffline, ["ctrl", "prevent"]), ["enter"])
              ]
            }, null, 8, ["modelValue", "placeholder", "onKeydown"]),
            _createVNode$1(_component_VRow, {
              dense: "",
              class: "mt-3 align-center"
            }, {
              default: _withCtx$1(() => [
                _createVNode$1(_component_VCol, {
                  cols: "12",
                  md: "7"
                }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VTextField, {
                      modelValue: offlineForm.wp_path,
                      "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => offlineForm.wp_path = $event),
                      label: "保存目录",
                      placeholder: "/BT（留空用默认路径）",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
                    }, {
                      "append-inner": _withCtx$1(() => [
                        _createVNode$1(_component_VBtn, {
                          icon: "mdi-cloud-outline",
                          size: "x-small",
                          variant: "text",
                          title: "选择云盘目录",
                          onClick: _cache[3] || (_cache[3] = _withModifiers$1(($event) => emit("pick-dir", {
                            mode: "cloud",
                            path: offlineForm.wp_path || "/",
                            storage: offlineStorage.value || __props.config.default_storage || "115-default",
                            title: "选择离线下载保存目录",
                            onPicked: (res) => {
                              offlineForm.wp_path = res.path;
                              if (res.storage && res.storage !== offlineStorage.value) {
                                offlineStorage.value = res.storage;
                              }
                            }
                          }), ["stop"]))
                        })
                      ]),
                      _: 1
                    }, 8, ["modelValue"]),
                    quickCloudDirs.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_14$1, [
                      _cache[43] || (_cache[43] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis mr-1" }, "快捷目录:", -1)),
                      (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(quickCloudDirs.value, (dir) => {
                        return _openBlock$1(), _createElementBlock$1("button", {
                          key: dir.path,
                          type: "button",
                          class: _normalizeClass$1(["inbox-dir-pill", { "is-active": offlineForm.wp_path === dir.path }]),
                          onClick: ($event) => offlineForm.wp_path = dir.path
                        }, [
                          _createVNode$1(_component_VIcon, {
                            icon: "mdi-folder-outline",
                            size: "13"
                          }),
                          _createElementVNode$1("span", null, _toDisplayString$1(dir.name), 1)
                        ], 10, _hoisted_15$1);
                      }), 128))
                    ])) : _createCommentVNode$1("", true)
                  ]),
                  _: 1
                }),
                _createVNode$1(_component_VCol, {
                  cols: "12",
                  md: "5",
                  class: "d-flex align-center justify-end flex-wrap ga-2 align-self-start"
                }, {
                  default: _withCtx$1(() => [
                    isBtRoute.value ? (_openBlock$1(), _createBlock$1(_component_VSwitch, {
                      key: 0,
                      modelValue: offlineForm.delete_after_upload,
                      "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => offlineForm.delete_after_upload = $event),
                      label: "上传后删本地",
                      color: "primary",
                      density: "compact",
                      "hide-details": "",
                      class: "mr-2"
                    }, null, 8, ["modelValue"])) : _createCommentVNode$1("", true),
                    offlineForm.urls ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                      key: 1,
                      size: "small",
                      variant: "text",
                      onClick: _cache[6] || (_cache[6] = ($event) => offlineForm.urls = "")
                    }, {
                      default: _withCtx$1(() => [..._cache[44] || (_cache[44] = [
                        _createTextVNode$1(" 清空 ", -1)
                      ])]),
                      _: 1
                    })) : _createCommentVNode$1("", true),
                    _createVNode$1(_component_VBtn, {
                      size: "small",
                      variant: "flat",
                      color: "primary",
                      "prepend-icon": "mdi-download",
                      loading: offlineSubmitting.value,
                      disabled: !offlineForm.urls.trim(),
                      onClick: submitOffline
                    }, {
                      default: _withCtx$1(() => [..._cache[45] || (_cache[45] = [
                        _createTextVNode$1(" 提交离线下载 ", -1)
                      ])]),
                      _: 1
                    }, 8, ["loading", "disabled"])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _createElementVNode$1("div", _hoisted_16$1, [
            _createElementVNode$1("div", {
              class: _normalizeClass$1(["mv-table-head inbox-task-head", { "is-selecting": selectedTasksList.value.length > 0 }])
            }, [
              selectedTasksList.value.length > 0 ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                _createElementVNode$1("div", _hoisted_17$1, [
                  _createElementVNode$1("span", _hoisted_18$1, [
                    _cache[46] || (_cache[46] = _createTextVNode$1(" 已选 ", -1)),
                    _createElementVNode$1("strong", _hoisted_19$1, _toDisplayString$1(selectedTasksList.value.length), 1),
                    _cache[47] || (_cache[47] = _createTextVNode$1(" 项 ", -1))
                  ]),
                  _cache[49] || (_cache[49] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis" }, "按住 Shift 可区间连选", -1)),
                  _createVNode$1(_component_VBtn, {
                    size: "x-small",
                    variant: "text",
                    onClick: clearSelection
                  }, {
                    default: _withCtx$1(() => [..._cache[48] || (_cache[48] = [
                      _createTextVNode$1("取消选择", -1)
                    ])]),
                    _: 1
                  })
                ]),
                _createElementVNode$1("div", _hoisted_20$1, [
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    color: "primary",
                    "prepend-icon": "mdi-folder-move-outline",
                    loading: batchTransferring.value,
                    onClick: triggerBatchTransfer
                  }, {
                    default: _withCtx$1(() => [..._cache[50] || (_cache[50] = [
                      _createTextVNode$1(" 自动整理 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"]),
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    variant: "flat",
                    color: "primary",
                    "prepend-icon": "mdi-magnify",
                    disabled: batchTransferring.value,
                    onClick: _cache[7] || (_cache[7] = ($event) => openManualTransfer(selectedTasksList.value))
                  }, {
                    default: _withCtx$1(() => [..._cache[51] || (_cache[51] = [
                      _createTextVNode$1(" 指定作品整理 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["disabled"])
                ])
              ], 64)) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
                _createElementVNode$1("div", _hoisted_21$1, [
                  _createElementVNode$1("div", _hoisted_22$1, [
                    _cache[52] || (_cache[52] = _createTextVNode$1(" 离线任务 ", -1)),
                    _createElementVNode$1("span", _hoisted_23$1, "(" + _toDisplayString$1(taskTotal.value) + ")", 1)
                  ]),
                  _createElementVNode$1("div", _hoisted_24$1, [
                    (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1([
                      { key: "all", label: `全部 ${taskCounts.value.total}` },
                      { key: "active", label: `进行中 ${taskCounts.value.active}` },
                      { key: "finished", label: `已完成 ${taskCounts.value.finished}` },
                      { key: "retry", label: `待重试 ${taskCounts.value.retry}`, warn: taskCounts.value.retry > 0 },
                      { key: "failed", label: `失败 ${taskCounts.value.failed}` }
                    ], (opt) => {
                      return _openBlock$1(), _createElementBlock$1("button", {
                        key: opt.key,
                        type: "button",
                        class: _normalizeClass$1(["inbox-filter-pill mv-tabular", { "is-active": taskFilter.value === opt.key, "is-warn": opt.warn }]),
                        onClick: ($event) => taskFilter.value = opt.key
                      }, _toDisplayString$1(opt.label), 11, _hoisted_25$1);
                    }), 128))
                  ])
                ]),
                _createElementVNode$1("div", _hoisted_26$1, [
                  taskCounts.value.active > 0 ? (_openBlock$1(), _createBlock$1(_component_VChip, {
                    key: 0,
                    size: "x-small",
                    variant: "tonal",
                    color: "info"
                  }, {
                    default: _withCtx$1(() => [
                      _createVNode$1(_component_VProgressCircular, {
                        indeterminate: "",
                        size: "10",
                        width: "1.5",
                        color: "info",
                        class: "mr-1"
                      }),
                      _cache[53] || (_cache[53] = _createTextVNode$1(" 轮询中 ", -1))
                    ]),
                    _: 1
                  })) : _createCommentVNode$1("", true),
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    variant: "text",
                    "prepend-icon": "mdi-refresh",
                    loading: offlineLoading.value,
                    onClick: _cache[8] || (_cache[8] = ($event) => loadOfflineOverview(false, true))
                  }, {
                    default: _withCtx$1(() => [..._cache[54] || (_cache[54] = [
                      _createTextVNode$1(" 刷新 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"]),
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-delete-sweep-outline",
                    disabled: !tasks.value.length,
                    onClick: _cache[9] || (_cache[9] = ($event) => clearDialog.open = true)
                  }, {
                    default: _withCtx$1(() => [..._cache[55] || (_cache[55] = [
                      _createTextVNode$1(" 清理 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["disabled"])
                ])
              ], 64))
            ], 2),
            offlineErrors.value.length && !tasks.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_27$1, _toDisplayString$1(offlineErrors.value.join("；")), 1)) : _createCommentVNode$1("", true),
            !filteredTasks.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_28$1, [
              offlineLoading.value && !hasLoadedOffline.value ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                _createVNode$1(_component_VProgressCircular, {
                  indeterminate: "",
                  size: "22",
                  width: "2",
                  color: "primary"
                }),
                _cache[56] || (_cache[56] = _createElementVNode$1("div", null, "正在加载离线任务...", -1))
              ], 64)) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
                _createVNode$1(_component_VIcon, {
                  icon: "mdi-cloud-download-outline",
                  size: "26"
                }),
                _createElementVNode$1("div", null, _toDisplayString$1(tasks.value.length ? "当前筛选条件下无匹配任务" : "暂无离线下载任务"), 1)
              ], 64))
            ])) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 2 }, [
              _createElementVNode$1("div", _hoisted_29$1, [
                _createVNode$1(_component_VTable, {
                  density: "comfortable",
                  class: "inbox-task-table"
                }, {
                  default: _withCtx$1(() => [
                    _createElementVNode$1("thead", null, [
                      _createElementVNode$1("tr", null, [
                        _createElementVNode$1("th", _hoisted_30$1, [
                          _createVNode$1(_component_VCheckboxBtn, {
                            "model-value": allSelectableChecked.value,
                            disabled: !selectableFilteredTasks.value.length,
                            density: "compact",
                            color: "primary",
                            "onUpdate:modelValue": toggleSelectAllFiltered
                          }, null, 8, ["model-value", "disabled"])
                        ]),
                        _cache[57] || (_cache[57] = _createElementVNode$1("th", null, "任务与整理状态", -1)),
                        _cache[58] || (_cache[58] = _createElementVNode$1("th", { style: { "width": "92px" } }, "大小", -1)),
                        _cache[59] || (_cache[59] = _createElementVNode$1("th", { style: { "width": "110px" } }, "离线状态", -1)),
                        _cache[60] || (_cache[60] = _createElementVNode$1("th", { style: { "width": "116px" } }, "时间", -1)),
                        _cache[61] || (_cache[61] = _createElementVNode$1("th", {
                          class: "text-right",
                          style: { "width": "156px" }
                        }, "操作", -1))
                      ])
                    ]),
                    _createElementVNode$1("tbody", null, [
                      (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(filteredTasks.value, (task) => {
                        return _openBlock$1(), _createElementBlock$1("tr", {
                          key: task.info_hash,
                          class: _normalizeClass$1({ "is-selected": selectedTaskHashes.value.includes(task.info_hash) })
                        }, [
                          _createElementVNode$1("td", _hoisted_31$1, [
                            isTaskFinished(task) ? (_openBlock$1(), _createBlock$1(_component_VCheckboxBtn, {
                              key: 0,
                              "model-value": selectedTaskHashes.value.includes(task.info_hash),
                              density: "compact",
                              color: "primary",
                              onClick: _withModifiers$1(($event) => toggleSelectTask(task.info_hash, $event.shiftKey), ["prevent"])
                            }, null, 8, ["model-value", "onClick"])) : _createCommentVNode$1("", true)
                          ]),
                          _createElementVNode$1("td", _hoisted_32$1, [
                            _createElementVNode$1("div", {
                              class: "inbox-tr-name",
                              title: task.name || task.info_hash
                            }, _toDisplayString$1(task.name || task.info_hash), 9, _hoisted_33$1),
                            isTransferOk(task) ? (_openBlock$1(), _createElementBlock$1("div", {
                              key: 0,
                              class: "inbox-tr-sub",
                              title: task.neo_transfer?.target_path || task.neo_transfer?.title
                            }, [
                              _cache[62] || (_cache[62] = _createElementVNode$1("span", { class: "inbox-tr-badge is-ok" }, "已入库", -1)),
                              _createElementVNode$1("span", _hoisted_35$1, _toDisplayString$1(task.neo_transfer?.target_path || task.neo_transfer?.title), 1)
                            ], 8, _hoisted_34$1)) : isTransferFailed(task) ? (_openBlock$1(), _createElementBlock$1("div", {
                              key: 1,
                              class: "inbox-tr-sub",
                              title: task.neo_transfer?.message
                            }, [
                              _cache[63] || (_cache[63] = _createElementVNode$1("span", { class: "inbox-tr-badge is-fail" }, "识别失败", -1)),
                              _createElementVNode$1("span", _hoisted_37$1, _toDisplayString$1(task.neo_transfer?.message), 1)
                            ], 8, _hoisted_36$1)) : _createCommentVNode$1("", true)
                          ]),
                          _createElementVNode$1("td", _hoisted_38$1, _toDisplayString$1(task.size ? _unref$1(formatBytes)(task.size) : "-"), 1),
                          _createElementVNode$1("td", null, [
                            isTaskFinished(task) ? (_openBlock$1(), _createBlock$1(_component_VChip, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "success"
                            }, {
                              default: _withCtx$1(() => [..._cache[64] || (_cache[64] = [
                                _createTextVNode$1("离线完成", -1)
                              ])]),
                              _: 1
                            })) : isTaskFailed(task) ? (_openBlock$1(), _createBlock$1(_component_VChip, {
                              key: 1,
                              size: "x-small",
                              variant: "tonal",
                              color: "error"
                            }, {
                              default: _withCtx$1(() => [..._cache[65] || (_cache[65] = [
                                _createTextVNode$1("下载失败", -1)
                              ])]),
                              _: 1
                            })) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 2 }, [
                              _createElementVNode$1("div", _hoisted_39$1, [
                                _createElementVNode$1("span", _hoisted_40$1, _toDisplayString$1(taskPercent(task)) + "%", 1),
                                _unref$1(formatSpeed)(task.rateDownload) ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_41$1, _toDisplayString$1(_unref$1(formatSpeed)(task.rateDownload)), 1)) : _createCommentVNode$1("", true)
                              ]),
                              _createVNode$1(_component_VProgressLinear, {
                                "model-value": taskPercent(task),
                                color: "info",
                                height: "4",
                                rounded: ""
                              }, null, 8, ["model-value"])
                            ], 64))
                          ]),
                          _createElementVNode$1("td", _hoisted_42$1, _toDisplayString$1(_unref$1(formatTimeShort)(task.add_time)), 1),
                          _createElementVNode$1("td", _hoisted_43$1, [
                            isTaskFinished(task) ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                              isTransferFailed(task) ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                                _createVNode$1(_component_VBtn, {
                                  size: "x-small",
                                  variant: "tonal",
                                  color: "warning",
                                  "prepend-icon": "mdi-magnify",
                                  onClick: ($event) => openManualTransfer([task])
                                }, {
                                  default: _withCtx$1(() => [..._cache[66] || (_cache[66] = [
                                    _createTextVNode$1(" 指定作品 ", -1)
                                  ])]),
                                  _: 1
                                }, 8, ["onClick"]),
                                _createVNode$1(_component_VBtn, {
                                  icon: "mdi-restart",
                                  size: "x-small",
                                  variant: "text",
                                  title: "重新自动识别",
                                  loading: transferringHash.value === (task.info_hash || task.name || ""),
                                  onClick: ($event) => triggerNeoTransfer(task)
                                }, null, 8, ["loading", "onClick"])
                              ], 64)) : !isTransferOk(task) ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
                                _createVNode$1(_component_VBtn, {
                                  size: "x-small",
                                  variant: "tonal",
                                  color: "primary",
                                  loading: transferringHash.value === (task.info_hash || task.name || ""),
                                  onClick: ($event) => triggerNeoTransfer(task)
                                }, {
                                  default: _withCtx$1(() => [..._cache[67] || (_cache[67] = [
                                    _createTextVNode$1(" 整理 ", -1)
                                  ])]),
                                  _: 1
                                }, 8, ["loading", "onClick"]),
                                _createVNode$1(_component_VBtn, {
                                  icon: "mdi-magnify",
                                  size: "x-small",
                                  variant: "text",
                                  title: "指定 TMDB 作品整理",
                                  onClick: ($event) => openManualTransfer([task])
                                }, null, 8, ["onClick"])
                              ], 64)) : (_openBlock$1(), _createBlock$1(_component_VBtn, {
                                key: 2,
                                icon: "mdi-magnify",
                                size: "x-small",
                                variant: "text",
                                title: "重新指定作品整理",
                                onClick: ($event) => openManualTransfer([task])
                              }, null, 8, ["onClick"]))
                            ], 64)) : _createCommentVNode$1("", true),
                            task.url ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 1,
                              icon: "mdi-content-copy",
                              size: "x-small",
                              variant: "text",
                              title: "复制链接",
                              onClick: ($event) => copyText(task.url)
                            }, null, 8, ["onClick"])) : _createCommentVNode$1("", true),
                            _createVNode$1(_component_VBtn, {
                              icon: "mdi-delete-outline",
                              size: "x-small",
                              variant: "text",
                              color: "error",
                              title: "删除任务",
                              onClick: ($event) => openDeleteTask(task)
                            }, null, 8, ["onClick"])
                          ])
                        ], 2);
                      }), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode$1("div", _hoisted_44$1, [
                _createElementVNode$1("div", _hoisted_45$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(filteredTasks.value, (task) => {
                    return _openBlock$1(), _createElementBlock$1("div", {
                      key: task.info_hash,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode$1("div", _hoisted_46$1, [
                        isTaskFinished(task) ? (_openBlock$1(), _createBlock$1(_component_VCheckboxBtn, {
                          key: 0,
                          "model-value": selectedTaskHashes.value.includes(task.info_hash),
                          density: "compact",
                          color: "primary",
                          "onUpdate:modelValue": ($event) => toggleSelectTask(task.info_hash)
                        }, null, 8, ["model-value", "onUpdate:modelValue"])) : _createCommentVNode$1("", true),
                        _createElementVNode$1("div", _hoisted_47$1, [
                          _createElementVNode$1("div", _hoisted_48$1, _toDisplayString$1(task.name || task.info_hash), 1),
                          isTransferOk(task) ? (_openBlock$1(), _createElementBlock$1("div", {
                            key: 0,
                            class: "inbox-tr-sub",
                            title: task.neo_transfer?.target_path || task.neo_transfer?.title
                          }, [
                            _cache[68] || (_cache[68] = _createElementVNode$1("span", { class: "inbox-tr-badge is-ok" }, "已入库", -1)),
                            _createElementVNode$1("span", _hoisted_50$1, _toDisplayString$1(task.neo_transfer?.target_path || task.neo_transfer?.title), 1)
                          ], 8, _hoisted_49$1)) : isTransferFailed(task) ? (_openBlock$1(), _createElementBlock$1("div", {
                            key: 1,
                            class: "inbox-tr-sub",
                            title: task.neo_transfer?.message
                          }, [
                            _cache[69] || (_cache[69] = _createElementVNode$1("span", { class: "inbox-tr-badge is-fail" }, "识别失败", -1)),
                            _createElementVNode$1("span", _hoisted_52$1, _toDisplayString$1(task.neo_transfer?.message), 1)
                          ], 8, _hoisted_51$1)) : _createCommentVNode$1("", true)
                        ]),
                        _createVNode$1(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          class: "flex-shrink-0",
                          color: taskStatusMeta(task).color
                        }, {
                          default: _withCtx$1(() => [
                            _createTextVNode$1(_toDisplayString$1(taskStatusMeta(task).label), 1)
                          ]),
                          _: 2
                        }, 1032, ["color"])
                      ]),
                      !isTaskFinished(task) && !isTaskFailed(task) ? (_openBlock$1(), _createBlock$1(_component_VProgressLinear, {
                        key: 0,
                        "model-value": taskPercent(task),
                        color: "info",
                        height: "4",
                        rounded: "",
                        class: "my-2"
                      }, null, 8, ["model-value"])) : _createCommentVNode$1("", true),
                      _createElementVNode$1("div", _hoisted_53$1, [
                        _createElementVNode$1("span", _hoisted_54$1, _toDisplayString$1(task.size ? _unref$1(formatBytes)(task.size) : "-") + " · " + _toDisplayString$1(_unref$1(formatTimeShort)(task.add_time)), 1),
                        _createElementVNode$1("div", _hoisted_55$1, [
                          isTaskFinished(task) ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                            isTransferFailed(task) ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "warning",
                              onClick: ($event) => openManualTransfer([task])
                            }, {
                              default: _withCtx$1(() => [..._cache[70] || (_cache[70] = [
                                _createTextVNode$1(" 指定作品 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["onClick"])) : !isTransferOk(task) ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 1,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              loading: transferringHash.value === (task.info_hash || task.name || ""),
                              onClick: ($event) => triggerNeoTransfer(task)
                            }, {
                              default: _withCtx$1(() => [..._cache[71] || (_cache[71] = [
                                _createTextVNode$1(" 整理 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading", "onClick"])) : _createCommentVNode$1("", true)
                          ], 64)) : _createCommentVNode$1("", true),
                          _createVNode$1(_component_VBtn, {
                            icon: "mdi-delete-outline",
                            size: "x-small",
                            variant: "text",
                            color: "error",
                            onClick: ($event) => openDeleteTask(task)
                          }, null, 8, ["onClick"])
                        ])
                      ])
                    ]);
                  }), 128))
                ])
              ]),
              taskPageCount.value > 1 ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_56$1, [
                _createElementVNode$1("span", _hoisted_57$1, " 第 " + _toDisplayString$1(taskPage.value) + " / " + _toDisplayString$1(taskPageCount.value) + " 页 · 共 " + _toDisplayString$1(taskTotal.value) + " 条 ", 1),
                _createElementVNode$1("div", _hoisted_58$1, [
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-chevron-left",
                    size: "x-small",
                    variant: "tonal",
                    disabled: taskPage.value <= 1 || offlineLoading.value,
                    onClick: _cache[10] || (_cache[10] = ($event) => changePage(taskPage.value - 1))
                  }, null, 8, ["disabled"]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-chevron-right",
                    size: "x-small",
                    variant: "tonal",
                    disabled: taskPage.value >= taskPageCount.value || offlineLoading.value,
                    onClick: _cache[11] || (_cache[11] = ($event) => changePage(taskPage.value + 1))
                  }, null, 8, ["disabled"])
                ])
              ])) : _createCommentVNode$1("", true)
            ], 64))
          ])
        ], 64)) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
          _createElementVNode$1("div", _hoisted_59$1, [
            _createElementVNode$1("div", _hoisted_60$1, [
              _cache[72] || (_cache[72] = _createElementVNode$1("div", null, [
                _createElementVNode$1("div", { class: "mv-section-title" }, "115 分享链接转存"),
                _createElementVNode$1("div", { class: "mv-subtitle" }, "解析预览后可勾选部分文件或整链转存，也支持消息通道自动转存")
              ], -1)),
              shareStorageOptions.value.length > 1 ? (_openBlock$1(), _createBlock$1(_component_VSelect, {
                key: 0,
                modelValue: shareForm.storage,
                "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => shareForm.storage = $event),
                items: shareStorageOptions.value,
                "item-title": "title",
                "item-value": "value",
                density: "compact",
                variant: "outlined",
                "hide-details": "",
                style: { "min-width": "150px" }
              }, null, 8, ["modelValue", "items"])) : _createCommentVNode$1("", true)
            ]),
            _createVNode$1(_component_VRow, {
              dense: "",
              class: "mt-3"
            }, {
              default: _withCtx$1(() => [
                _createVNode$1(_component_VCol, {
                  cols: "12",
                  md: "6"
                }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VTextField, {
                      modelValue: shareForm.share_url,
                      "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => shareForm.share_url = $event),
                      label: "115 分享链接",
                      placeholder: "粘贴链接或含访问码整段文案（回车解析）",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": "",
                      onKeyup: _withKeys(parseAndBrowseShare, ["enter"])
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                }),
                _createVNode$1(_component_VCol, {
                  cols: "12",
                  sm: "4",
                  md: "2"
                }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VTextField, {
                      modelValue: shareForm.receive_code,
                      "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => shareForm.receive_code = $event),
                      label: "访问码",
                      placeholder: "4 位访问码",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
                    }, null, 8, ["modelValue"])
                  ]),
                  _: 1
                }),
                _createVNode$1(_component_VCol, {
                  cols: "12",
                  sm: "8",
                  md: "4"
                }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VTextField, {
                      modelValue: shareForm.target_path,
                      "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => shareForm.target_path = $event),
                      label: "目标网盘目录（可选）",
                      placeholder: "/media/Inbox",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
                    }, {
                      "append-inner": _withCtx$1(() => [
                        _createVNode$1(_component_VBtn, {
                          icon: "mdi-cloud-outline",
                          size: "x-small",
                          variant: "text",
                          title: "浏览选择云盘目录",
                          onClick: _cache[15] || (_cache[15] = _withModifiers$1(($event) => emit("pick-dir", {
                            mode: "cloud",
                            path: shareForm.target_path || "/",
                            storage: shareForm.storage || __props.config.default_storage || "115-default",
                            title: "选择分享转存目标目录",
                            onPicked: (res) => {
                              shareForm.target_path = res.path;
                            }
                          }), ["stop"]))
                        })
                      ]),
                      _: 1
                    }, 8, ["modelValue"])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            quickCloudDirs.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_61$1, [
              _cache[73] || (_cache[73] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis mr-1" }, "快捷目录:", -1)),
              (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(quickCloudDirs.value, (dir) => {
                return _openBlock$1(), _createElementBlock$1("button", {
                  key: dir.path,
                  type: "button",
                  class: _normalizeClass$1(["inbox-dir-pill", { "is-active": shareForm.target_path === dir.path }]),
                  onClick: ($event) => shareForm.target_path = dir.path
                }, [
                  _createVNode$1(_component_VIcon, {
                    icon: "mdi-folder-outline",
                    size: "13"
                  }),
                  _createElementVNode$1("span", null, _toDisplayString$1(dir.name), 1)
                ], 10, _hoisted_62$1);
              }), 128))
            ])) : _createCommentVNode$1("", true),
            _createElementVNode$1("div", _hoisted_63$1, [
              _createVNode$1(_component_VSwitch, {
                modelValue: shareForm.trigger_strm_after,
                "onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => shareForm.trigger_strm_after = $event),
                label: "转存后自动增量生成 STRM",
                color: "primary",
                density: "compact",
                "hide-details": ""
              }, null, 8, ["modelValue"]),
              _createElementVNode$1("div", _hoisted_64$1, [
                _createVNode$1(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-magnify",
                  loading: shareForm.parsing || shareForm.browsing,
                  onClick: parseAndBrowseShare
                }, {
                  default: _withCtx$1(() => [..._cache[74] || (_cache[74] = [
                    _createTextVNode$1(" 解析预览 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"]),
                _createVNode$1(_component_VBtn, {
                  size: "small",
                  variant: "flat",
                  color: "primary",
                  "prepend-icon": "mdi-send",
                  loading: shareForm.receiving,
                  onClick: receiveShare
                }, {
                  default: _withCtx$1(() => [
                    _createTextVNode$1(_toDisplayString$1(shareForm.selectedFileIds.length ? `转存所选 (${shareForm.selectedFileIds.length})` : "立即转存到 115"), 1)
                  ]),
                  _: 1
                }, 8, ["loading"])
              ])
            ]),
            shareForm.parsed ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_65$1, [
              _createElementVNode$1("div", _hoisted_66$1, [
                _createElementVNode$1("div", _hoisted_67$1, _toDisplayString$1(shareForm.parsed.title || shareForm.parsed.share_title || shareForm.parsed.share_code || "已解析"), 1),
                _createElementVNode$1("span", _hoisted_68$1, [
                  _createTextVNode$1(" 文件数 " + _toDisplayString$1(shareForm.parsed.count ?? shareForm.parsed.file_count ?? shareForm.browseItems.length) + " ", 1),
                  shareForm.selectedFileIds.length ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                    _createTextVNode$1(" · 已勾选 " + _toDisplayString$1(shareForm.selectedFileIds.length) + " 项 ", 1)
                  ], 64)) : _createCommentVNode$1("", true)
                ])
              ]),
              shareForm.browseItems.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_69$1, [
                (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(shareForm.browseItems.slice(0, 50), (item, idx) => {
                  return _openBlock$1(), _createElementBlock$1("div", {
                    key: browseItemId(item) || idx,
                    class: "inbox-browse-row",
                    onClick: ($event) => toggleBrowseSelect(browseItemId(item))
                  }, [
                    _createVNode$1(_component_VCheckboxBtn, {
                      "model-value": shareForm.selectedFileIds.includes(browseItemId(item)),
                      density: "compact",
                      color: "primary",
                      onClick: _cache[18] || (_cache[18] = _withModifiers$1(() => {
                      }, ["stop"])),
                      "onUpdate:modelValue": ($event) => toggleBrowseSelect(browseItemId(item))
                    }, null, 8, ["model-value", "onUpdate:modelValue"]),
                    _createVNode$1(_component_VIcon, {
                      icon: item.is_dir || !item.s && !item.size ? "mdi-folder-outline" : "mdi-file-outline",
                      size: "16",
                      class: "flex-shrink-0 text-medium-emphasis"
                    }, null, 8, ["icon"]),
                    _createElementVNode$1("span", _hoisted_71$1, _toDisplayString$1(browseItemName(item)), 1),
                    item.s || item.size ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_72$1, _toDisplayString$1(_unref$1(formatBytes)(item.s || item.size)), 1)) : _createCommentVNode$1("", true)
                  ], 8, _hoisted_70$1);
                }), 128))
              ])) : _createCommentVNode$1("", true)
            ])) : _createCommentVNode$1("", true)
          ]),
          _createElementVNode$1("div", _hoisted_73$1, [
            _createElementVNode$1("div", _hoisted_74$1, [
              _cache[76] || (_cache[76] = _createElementVNode$1("div", { class: "mv-section-title" }, "最近转存记录", -1)),
              _createVNode$1(_component_VBtn, {
                size: "small",
                variant: "text",
                "prepend-icon": "mdi-refresh",
                loading: shareLoading.value,
                onClick: _cache[19] || (_cache[19] = ($event) => loadShareRecords(false, true))
              }, {
                default: _withCtx$1(() => [..._cache[75] || (_cache[75] = [
                  _createTextVNode$1(" 刷新 ", -1)
                ])]),
                _: 1
              }, 8, ["loading"])
            ]),
            !shareRecords.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_75$1, [
              _createVNode$1(_component_VIcon, {
                icon: "mdi-link-variant",
                size: "26"
              }),
              _cache[77] || (_cache[77] = _createElementVNode$1("div", null, "暂无分享转存记录", -1))
            ])) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
              _createElementVNode$1("div", _hoisted_76$1, [
                _createVNode$1(_component_VTable, { density: "comfortable" }, {
                  default: _withCtx$1(() => [
                    _cache[79] || (_cache[79] = _createElementVNode$1("thead", null, [
                      _createElementVNode$1("tr", null, [
                        _createElementVNode$1("th", { style: { "width": "120px" } }, "时间"),
                        _createElementVNode$1("th", null, "标题 / 分享码"),
                        _createElementVNode$1("th", null, "目标目录"),
                        _createElementVNode$1("th", { style: { "width": "90px" } }, "状态"),
                        _createElementVNode$1("th", {
                          class: "text-right",
                          style: { "width": "130px" }
                        }, "操作")
                      ])
                    ], -1)),
                    _createElementVNode$1("tbody", null, [
                      (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(shareRecords.value, (rec, idx) => {
                        return _openBlock$1(), _createElementBlock$1("tr", {
                          key: rec.id || idx
                        }, [
                          _createElementVNode$1("td", _hoisted_77$1, _toDisplayString$1(_unref$1(formatTimeShort)(rec.created_at)), 1),
                          _createElementVNode$1("td", null, _toDisplayString$1(rec.title || rec.share_title || rec.share_code || rec.share_url || "-"), 1),
                          _createElementVNode$1("td", _hoisted_78$1, _toDisplayString$1(rec.target_path || "-"), 1),
                          _createElementVNode$1("td", null, [
                            _createVNode$1(_component_VChip, {
                              size: "x-small",
                              variant: "tonal",
                              color: rec.status === "failed" ? "error" : "success"
                            }, {
                              default: _withCtx$1(() => [
                                _createTextVNode$1(_toDisplayString$1(rec.status === "failed" ? "失败" : "成功"), 1)
                              ]),
                              _: 2
                            }, 1032, ["color"])
                          ]),
                          _createElementVNode$1("td", _hoisted_79$1, [
                            rec.target_path ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              class: "mr-1",
                              onClick: ($event) => triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)
                            }, {
                              default: _withCtx$1(() => [..._cache[78] || (_cache[78] = [
                                _createTextVNode$1(" 出 STRM ", -1)
                              ])]),
                              _: 1
                            }, 8, ["onClick"])) : _createCommentVNode$1("", true),
                            rec.id ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 1,
                              icon: "mdi-delete-outline",
                              size: "x-small",
                              variant: "text",
                              color: "error",
                              loading: offlineBusy.value === `share_del_${rec.id}`,
                              onClick: ($event) => deleteShareRecord(rec)
                            }, null, 8, ["loading", "onClick"])) : _createCommentVNode$1("", true)
                          ])
                        ]);
                      }), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode$1("div", _hoisted_80$1, [
                _createElementVNode$1("div", _hoisted_81$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(shareRecords.value, (rec, idx) => {
                    return _openBlock$1(), _createElementBlock$1("div", {
                      key: rec.id || idx,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode$1("div", _hoisted_82$1, [
                        _createElementVNode$1("span", _hoisted_83$1, _toDisplayString$1(rec.title || rec.share_title || rec.share_code || rec.share_url), 1),
                        _createVNode$1(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          class: "flex-shrink-0",
                          color: rec.status === "failed" ? "error" : "success"
                        }, {
                          default: _withCtx$1(() => [
                            _createTextVNode$1(_toDisplayString$1(rec.status === "failed" ? "失败" : "成功"), 1)
                          ]),
                          _: 2
                        }, 1032, ["color"])
                      ]),
                      _createElementVNode$1("div", _hoisted_84$1, _toDisplayString$1(rec.target_path || "-"), 1),
                      _createElementVNode$1("div", _hoisted_85$1, [
                        _createElementVNode$1("span", _hoisted_86$1, _toDisplayString$1(_unref$1(formatTimeShort)(rec.created_at)), 1),
                        _createElementVNode$1("div", _hoisted_87$1, [
                          rec.target_path ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                            key: 0,
                            size: "x-small",
                            variant: "tonal",
                            color: "primary",
                            onClick: ($event) => triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)
                          }, {
                            default: _withCtx$1(() => [..._cache[80] || (_cache[80] = [
                              _createTextVNode$1(" 出 STRM ", -1)
                            ])]),
                            _: 1
                          }, 8, ["onClick"])) : _createCommentVNode$1("", true),
                          rec.id ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                            key: 1,
                            icon: "mdi-delete-outline",
                            size: "x-small",
                            variant: "text",
                            color: "error",
                            onClick: ($event) => deleteShareRecord(rec)
                          }, null, 8, ["onClick"])) : _createCommentVNode$1("", true)
                        ])
                      ])
                    ]);
                  }), 128))
                ])
              ])
            ], 64))
          ])
        ], 64)),
        _createVNode$1(_component_VDialog, {
          modelValue: deleteDialog.open,
          "onUpdate:modelValue": _cache[23] || (_cache[23] = ($event) => deleteDialog.open = $event),
          "max-width": "430"
        }, {
          default: _withCtx$1(() => [
            _createVNode$1(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx$1(() => [
                _createElementVNode$1("div", _hoisted_88$1, [
                  _createElementVNode$1("div", _hoisted_89$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: "mdi-delete-outline",
                      size: "18",
                      color: "error"
                    }),
                    _cache[81] || (_cache[81] = _createElementVNode$1("span", { class: "font-weight-semibold" }, "删除离线任务", -1))
                  ]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[20] || (_cache[20] = ($event) => deleteDialog.open = false)
                  })
                ]),
                _createVNode$1(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx$1(() => [
                    _createElementVNode$1("div", _hoisted_90$1, [
                      _cache[82] || (_cache[82] = _createTextVNode$1(" 确定删除离线任务 ", -1)),
                      _createElementVNode$1("strong", null, _toDisplayString$1(deleteDialog.task?.name || deleteDialog.task?.info_hash), 1),
                      _cache[83] || (_cache[83] = _createTextVNode$1(" 吗？ ", -1))
                    ]),
                    !isPan123.value ? (_openBlock$1(), _createBlock$1(_component_VSwitch, {
                      key: 0,
                      modelValue: deleteDialog.delSource,
                      "onUpdate:modelValue": _cache[21] || (_cache[21] = ($event) => deleteDialog.delSource = $event),
                      label: "同时删除已下载的云盘/本地源文件",
                      color: "error",
                      density: "compact",
                      "hide-details": ""
                    }, null, 8, ["modelValue"])) : _createCommentVNode$1("", true),
                    _createElementVNode$1("div", _hoisted_91$1, [
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[22] || (_cache[22] = ($event) => deleteDialog.open = false)
                      }, {
                        default: _withCtx$1(() => [..._cache[84] || (_cache[84] = [
                          _createTextVNode$1("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        color: "error",
                        variant: "flat",
                        loading: deleteDialog.loading,
                        onClick: confirmDeleteTask
                      }, {
                        default: _withCtx$1(() => [..._cache[85] || (_cache[85] = [
                          _createTextVNode$1(" 确认删除 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"]),
        _createVNode$1(_component_VDialog, {
          modelValue: manualDialog.open,
          "onUpdate:modelValue": _cache[32] || (_cache[32] = ($event) => manualDialog.open = $event),
          "max-width": "520"
        }, {
          default: _withCtx$1(() => [
            _createVNode$1(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx$1(() => [
                _createElementVNode$1("div", _hoisted_92$1, [
                  _createElementVNode$1("div", _hoisted_93$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: "mdi-magnify",
                      size: "18",
                      color: "primary"
                    }),
                    _createElementVNode$1("span", _hoisted_94$1, " 指定作品整理" + _toDisplayString$1(manualDialog.tasks.length > 1 ? ` (${manualDialog.tasks.length} 项)` : ""), 1)
                  ]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[24] || (_cache[24] = ($event) => manualDialog.open = false)
                  })
                ]),
                _createVNode$1(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx$1(() => [
                    _createElementVNode$1("div", _hoisted_95$1, _toDisplayString$1(manualDialog.tasks.length === 1 ? manualDialog.tasks[0]?.name || manualDialog.tasks[0]?.info_hash : `${manualDialog.tasks[0]?.name || ""} 等 ${manualDialog.tasks.length} 个任务`), 1),
                    _createElementVNode$1("div", _hoisted_96$1, [
                      _createVNode$1(_component_VTextField, {
                        modelValue: manualDialog.query,
                        "onUpdate:modelValue": _cache[25] || (_cache[25] = ($event) => manualDialog.query = $event),
                        label: "搜索片名",
                        placeholder: "输入中文或英文完整片名回车搜索",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": "",
                        onKeyup: _cache[26] || (_cache[26] = _withKeys(($event) => searchMediaForManual(false), ["enter"]))
                      }, null, 8, ["modelValue"]),
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "tonal",
                        color: "primary",
                        "prepend-icon": "mdi-magnify",
                        loading: manualDialog.searching,
                        style: { "height": "40px" },
                        onClick: _cache[27] || (_cache[27] = ($event) => searchMediaForManual(false))
                      }, {
                        default: _withCtx$1(() => [..._cache[86] || (_cache[86] = [
                          _createTextVNode$1(" 搜索 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading"])
                    ]),
                    manualDialog.results.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_97$1, [
                      (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(manualDialog.results, (cand) => {
                        return _openBlock$1(), _createElementBlock$1("button", {
                          key: `${cand.type}_${cand.tmdb_id}`,
                          type: "button",
                          class: _normalizeClass$1(["inbox-cand-row", { "is-active": manualDialog.tmdbid === String(cand.tmdb_id) }]),
                          title: "单击选中，双击立即整理",
                          onClick: ($event) => pickManualCandidate(cand),
                          onDblclick: ($event) => {
                            pickManualCandidate(cand);
                            submitManualTransfer();
                          }
                        }, [
                          _createElementVNode$1("span", _hoisted_99$1, _toDisplayString$1(cand.title), 1),
                          _createElementVNode$1("span", _hoisted_100$1, _toDisplayString$1(cand.year || "-") + " · " + _toDisplayString$1(cand.type) + " · #" + _toDisplayString$1(cand.tmdb_id), 1)
                        ], 42, _hoisted_98$1);
                      }), 128))
                    ])) : _createCommentVNode$1("", true),
                    _createVNode$1(_component_VRow, { dense: "" }, {
                      default: _withCtx$1(() => [
                        _createVNode$1(_component_VCol, { cols: "5" }, {
                          default: _withCtx$1(() => [
                            _createVNode$1(_component_VTextField, {
                              modelValue: manualDialog.tmdbid,
                              "onUpdate:modelValue": _cache[28] || (_cache[28] = ($event) => manualDialog.tmdbid = $event),
                              label: "TMDB ID",
                              placeholder: "如 283692",
                              variant: "outlined",
                              density: "compact",
                              "hide-details": "",
                              onKeyup: _withKeys(submitManualTransfer, ["enter"])
                            }, null, 8, ["modelValue"])
                          ]),
                          _: 1
                        }),
                        _createVNode$1(_component_VCol, { cols: "4" }, {
                          default: _withCtx$1(() => [
                            _createVNode$1(_component_VSelect, {
                              modelValue: manualDialog.mtype,
                              "onUpdate:modelValue": _cache[29] || (_cache[29] = ($event) => manualDialog.mtype = $event),
                              label: "类型",
                              items: ["电视剧", "电影"],
                              variant: "outlined",
                              density: "compact",
                              "hide-details": ""
                            }, null, 8, ["modelValue"])
                          ]),
                          _: 1
                        }),
                        _createVNode$1(_component_VCol, { cols: "3" }, {
                          default: _withCtx$1(() => [
                            _createVNode$1(_component_VTextField, {
                              modelValue: manualDialog.season,
                              "onUpdate:modelValue": _cache[30] || (_cache[30] = ($event) => manualDialog.season = $event),
                              label: "季(可选)",
                              placeholder: "自动",
                              type: "number",
                              variant: "outlined",
                              density: "compact",
                              "hide-details": ""
                            }, null, 8, ["modelValue"])
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    }),
                    _createElementVNode$1("div", _hoisted_101$1, [
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[31] || (_cache[31] = ($event) => manualDialog.open = false)
                      }, {
                        default: _withCtx$1(() => [..._cache[87] || (_cache[87] = [
                          _createTextVNode$1("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        color: "primary",
                        variant: "flat",
                        "prepend-icon": "mdi-check",
                        loading: manualDialog.submitting,
                        disabled: !manualDialog.tmdbid.trim(),
                        onClick: submitManualTransfer
                      }, {
                        default: _withCtx$1(() => [..._cache[88] || (_cache[88] = [
                          _createTextVNode$1(" 开始整理 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading", "disabled"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"]),
        _createVNode$1(_component_VDialog, {
          modelValue: clearDialog.open,
          "onUpdate:modelValue": _cache[36] || (_cache[36] = ($event) => clearDialog.open = $event),
          "max-width": "430"
        }, {
          default: _withCtx$1(() => [
            _createVNode$1(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx$1(() => [
                _createElementVNode$1("div", _hoisted_102$1, [
                  _createElementVNode$1("div", _hoisted_103$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: "mdi-delete-sweep-outline",
                      size: "18",
                      color: "warning"
                    }),
                    _cache[89] || (_cache[89] = _createElementVNode$1("span", { class: "font-weight-semibold" }, "批量清理离线任务", -1))
                  ]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[33] || (_cache[33] = ($event) => clearDialog.open = false)
                  })
                ]),
                _createVNode$1(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VSelect, {
                      modelValue: clearDialog.flag,
                      "onUpdate:modelValue": _cache[34] || (_cache[34] = ($event) => clearDialog.flag = $event),
                      items: clearFlagOptions.value,
                      "item-title": "title",
                      "item-value": "value",
                      label: "选择清理范围",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
                    }, null, 8, ["modelValue", "items"]),
                    clearDialog.flag === 4 || clearDialog.flag === 5 ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_104$1, " 注意：该选项会同步删除对应已下载的源文件，请谨慎确认。 ")) : _createCommentVNode$1("", true),
                    _createElementVNode$1("div", _hoisted_105$1, [
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[35] || (_cache[35] = ($event) => clearDialog.open = false)
                      }, {
                        default: _withCtx$1(() => [..._cache[90] || (_cache[90] = [
                          _createTextVNode$1("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        color: clearDialog.flag >= 4 ? "error" : "primary",
                        variant: "flat",
                        loading: clearDialog.loading,
                        onClick: confirmClearTasks
                      }, {
                        default: _withCtx$1(() => [..._cache[91] || (_cache[91] = [
                          _createTextVNode$1(" 执行清理 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["color", "loading"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"])
      ]);
    };
  }
});

const CloudInboxPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-88e6f43a"]]);

const {defineComponent:_defineComponent} = await importShared('vue');

const {resolveComponent:_resolveComponent,createVNode:_createVNode,createElementVNode:_createElementVNode,toDisplayString:_toDisplayString,createTextVNode:_createTextVNode,withCtx:_withCtx,openBlock:_openBlock,createBlock:_createBlock,createCommentVNode:_createCommentVNode,createElementBlock:_createElementBlock,normalizeClass:_normalizeClass,renderList:_renderList,Fragment:_Fragment,unref:_unref,withModifiers:_withModifiers,vShow:_vShow,withDirectives:_withDirectives} = await importShared('vue');

const _hoisted_1 = { class: "mv-page" };
const _hoisted_2 = { class: "mv-header" };
const _hoisted_3 = { class: "mv-header__lead" };
const _hoisted_4 = { class: "mv-icon-badge mv-icon-badge--lg" };
const _hoisted_5 = { class: "min-w-0" };
const _hoisted_6 = { class: "mv-title" };
const _hoisted_7 = { class: "mv-header__actions" };
const _hoisted_8 = {
  key: 0,
  class: "mv-card"
};
const _hoisted_9 = { class: "mv-empty-box ma-0" };
const _hoisted_10 = { class: "mv-icon-badge mv-icon-badge--lg" };
const _hoisted_11 = {
  class: "mv-pills",
  role: "tablist"
};
const _hoisted_12 = ["aria-selected"];
const _hoisted_13 = ["aria-selected"];
const _hoisted_14 = {
  key: 0,
  class: "mv-pill__badge mv-pill__badge--info"
};
const _hoisted_15 = ["aria-selected"];
const _hoisted_16 = {
  key: 0,
  class: "mv-pill__badge"
};
const _hoisted_17 = ["aria-selected"];
const _hoisted_18 = {
  key: 0,
  class: "mv-card mv-running-banner mb-3"
};
const _hoisted_19 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_20 = { class: "d-flex align-center ga-2" };
const _hoisted_21 = { class: "text-body-2 font-weight-medium" };
const _hoisted_22 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_23 = { class: "mv-stat-card__head" };
const _hoisted_24 = { class: "mv-icon-badge mv-icon-badge--sm" };
const _hoisted_25 = { class: "mv-card__value mv-tabular" };
const _hoisted_26 = { class: "mv-card__meta mv-tabular" };
const _hoisted_27 = { class: "mv-stat-card__head" };
const _hoisted_28 = { class: "mv-card__value mv-tabular" };
const _hoisted_29 = { class: "mv-card__unit" };
const _hoisted_30 = { class: "mv-card__meta mv-tabular" };
const _hoisted_31 = { class: "mv-card mv-stat-card" };
const _hoisted_32 = { class: "mv-stat-card__head" };
const _hoisted_33 = { class: "mv-icon-badge mv-icon-badge--sm mv-icon-badge--info" };
const _hoisted_34 = { class: "mv-card__value mv-tabular" };
const _hoisted_35 = { class: "mv-card__meta mv-tabular" };
const _hoisted_36 = { class: "mv-stat-card__head" };
const _hoisted_37 = { class: "mv-card__meta mv-tabular" };
const _hoisted_38 = { class: "mv-card mt-3" };
const _hoisted_39 = { class: "mv-ops-head" };
const _hoisted_40 = {
  key: 0,
  class: "mv-pair-strip mt-3"
};
const _hoisted_41 = ["onClick"];
const _hoisted_42 = { class: "mv-pair-chip__top" };
const _hoisted_43 = { class: "mv-pair-chip__name" };
const _hoisted_44 = {
  key: 0,
  class: "mv-pair-chip__tag"
};
const _hoisted_45 = ["onClick"];
const _hoisted_46 = { class: "mv-pair-chip__path mv-mono" };
const _hoisted_47 = { class: "mv-tile-grid mt-3" };
const _hoisted_48 = ["disabled"];
const _hoisted_49 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_50 = { class: "mv-tile__body" };
const _hoisted_51 = { class: "mv-tile__title" };
const _hoisted_52 = ["disabled"];
const _hoisted_53 = { class: "mv-tile__icon mv-icon-badge mv-icon-badge--info" };
const _hoisted_54 = { class: "mv-tile__body" };
const _hoisted_55 = { class: "mv-tile__title" };
const _hoisted_56 = ["disabled"];
const _hoisted_57 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_58 = { class: "mv-tile__body" };
const _hoisted_59 = { class: "mv-tile__title" };
const _hoisted_60 = { class: "mv-tile__desc" };
const _hoisted_61 = { class: "mv-ops-head" };
const _hoisted_62 = { class: "d-flex align-center ga-2 min-w-0" };
const _hoisted_63 = { class: "min-w-0" };
const _hoisted_64 = { class: "mv-section-title" };
const _hoisted_65 = { class: "mv-subtitle mv-tabular" };
const _hoisted_66 = { class: "d-flex align-center ga-2 flex-wrap" };
const _hoisted_67 = {
  key: 0,
  class: "mv-well mt-3"
};
const _hoisted_68 = {
  key: 0,
  class: "d-flex justify-center py-3"
};
const _hoisted_69 = {
  key: 1,
  class: "text-caption text-medium-emphasis text-center py-2"
};
const _hoisted_70 = {
  key: 2,
  class: "mv-list-group"
};
const _hoisted_71 = { class: "d-flex align-center justify-space-between ga-2" };
const _hoisted_72 = { class: "text-body-2 font-weight-medium" };
const _hoisted_73 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_74 = {
  key: 0,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_75 = { class: "mv-table-card mb-3" };
const _hoisted_76 = { class: "mv-table-head" };
const _hoisted_77 = { class: "mv-section-title" };
const _hoisted_78 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_79 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_80 = { class: "mv-desktop-only" };
const _hoisted_81 = { class: "min-w-0" };
const _hoisted_82 = ["title"];
const _hoisted_83 = ["title"];
const _hoisted_84 = { class: "text-no-wrap" };
const _hoisted_85 = { class: "text-right text-no-wrap" };
const _hoisted_86 = { class: "mv-mobile-only pa-3" };
const _hoisted_87 = { class: "mv-list-group" };
const _hoisted_88 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_89 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_90 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_91 = { class: "d-flex ga-2 justify-end" };
const _hoisted_92 = { class: "mv-table-card" };
const _hoisted_93 = { class: "mv-table-head" };
const _hoisted_94 = { class: "mv-subtitle" };
const _hoisted_95 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_96 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_97 = { class: "mv-desktop-only" };
const _hoisted_98 = { class: "text-no-wrap mv-tabular" };
const _hoisted_99 = { class: "min-w-0" };
const _hoisted_100 = ["title"];
const _hoisted_101 = ["title"];
const _hoisted_102 = { class: "text-no-wrap" };
const _hoisted_103 = { class: "mv-err-cell" };
const _hoisted_104 = { class: "text-no-wrap mv-tabular" };
const _hoisted_105 = { class: "text-right text-no-wrap" };
const _hoisted_106 = { class: "mv-mobile-only pa-3" };
const _hoisted_107 = { class: "mv-list-group" };
const _hoisted_108 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_109 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_110 = { class: "text-caption text-error mb-1" };
const _hoisted_111 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_112 = { class: "d-flex align-center justify-space-between" };
const _hoisted_113 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_114 = { class: "d-flex ga-1" };
const _hoisted_115 = {
  key: 3,
  class: "mv-table-card"
};
const _hoisted_116 = { class: "mv-table-head" };
const _hoisted_117 = { class: "d-flex align-center ga-2" };
const _hoisted_118 = { class: "d-flex flex-wrap ga-2 align-center" };
const _hoisted_119 = {
  class: "mv-log-filter",
  role: "tablist"
};
const _hoisted_120 = {
  key: 0,
  class: "mv-log-filter__cnt mv-log-filter__cnt--warn"
};
const _hoisted_121 = {
  key: 0,
  class: "mv-log-filter__cnt mv-log-filter__cnt--err"
};
const _hoisted_122 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_123 = {
  key: 1,
  class: "mv-log-stream"
};
const _hoisted_124 = { class: "mv-log-item__meta" };
const _hoisted_125 = { class: "mv-log-item__cat" };
const _hoisted_126 = ["title"];
const _hoisted_127 = ["onClick"];
const _hoisted_128 = { class: "mv-log-item__summary" };
const _hoisted_129 = {
  key: 0,
  class: "mv-log-item__detail"
};
const _hoisted_130 = {
  key: 0,
  class: "mv-log-transfer"
};
const _hoisted_131 = { class: "mv-log-transfer__row" };
const _hoisted_132 = { class: "mv-mono" };
const _hoisted_133 = { class: "mv-log-transfer__row" };
const _hoisted_134 = { class: "mv-mono" };
const _hoisted_135 = {
  key: 1,
  class: "mv-log-kv"
};
const _hoisted_136 = { class: "mv-log-tag" };
const _hoisted_137 = { key: 4 };
const _hoisted_138 = { class: "mv-dialog__header" };
const _hoisted_139 = { class: "d-flex align-center ga-2" };
const _hoisted_140 = { class: "mv-well mt-3 text-caption text-medium-emphasis mv-mono" };
const _hoisted_141 = { class: "mt-1" };
const _hoisted_142 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_143 = { class: "mv-dialog__header" };
const _hoisted_144 = { class: "d-flex align-center ga-2" };
const _hoisted_145 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_146 = { class: "mv-dialog__header" };
const _hoisted_147 = { class: "d-flex align-center ga-2" };
const {computed,inject,onBeforeUnmount,onMounted,reactive,ref,watch} = await importShared('vue');
const _sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AppPage",
  props: {
    api: { type: Object, default: () => ({}) },
    pluginId: { type: String, default: "MuvyoBridge" },
    navKey: { type: String, default: "main" }
  },
  emits: ["action", "switch", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const hostToast = inject("moviepilot:toast", null);
    const activeTab = ref("overview");
    const inboxMounted = ref(false);
    const loading = ref(false);
    const actionBusy = ref("");
    const overview = ref({});
    const config = ref({});
    const inboxRef = ref(null);
    const queueItems = ref([]);
    const queueCounts = reactive({ queued: 0, processing: 0 });
    const failedEvents = ref([]);
    const clearQueueConfirm = ref(false);
    const guardEventsOpen = ref(false);
    const guardEventsLoading = ref(false);
    const guardEvents = ref([]);
    const logs = ref([]);
    const logKeyword = ref("");
    const logCategory = ref("all");
    const logStatus = ref("all");
    const settingsDialog = ref(false);
    const dirPicker = reactive({
      open: false,
      mode: "cloud",
      path: "/",
      storage: "115-default",
      title: "",
      onPicked: null
    });
    function openDirPicker(mode, path, storage, title, onPicked) {
      dirPicker.mode = mode;
      dirPicker.path = path || "/";
      dirPicker.storage = storage || config.value?.default_storage || "115-default";
      dirPicker.title = title;
      dirPicker.onPicked = onPicked;
      dirPicker.open = true;
    }
    function handleDirPicked(payload) {
      dirPicker.onPicked?.(payload);
    }
    const quickForm = reactive({
      source_dir: "",
      target_dir: "",
      storage: "115-default"
    });
    const selectedPairId = ref("");
    const savePairDialog = ref(false);
    const newPairName = ref("");
    const savingPair = ref(false);
    const snackbar = reactive({ show: false, text: "", color: "success" });
    function notify(text, color = "success") {
      if (hostToast && typeof hostToast[color] === "function") {
        hostToast[color]?.(text);
        return;
      }
      snackbar.text = text;
      snackbar.color = color;
      snackbar.show = true;
    }
    const isConfigured = computed(() => overview.value?.configured !== false);
    const isConnected = computed(() => Boolean(overview.value?.connected));
    const todayUpload = computed(() => overview.value?.today_upload || {});
    const monitorStatus = computed(() => overview.value?.monitor_status || {});
    const strmStats = computed(() => overview.value?.strm_stats || {});
    const strmGenStatus = computed(() => overview.value?.strm_gen_status || {});
    const orphanStatus = computed(() => overview.value?.orphan_status || {});
    const offlineSummary = computed(() => overview.value?.offline_summary || {});
    const drives = computed(() => Array.isArray(overview.value?.drives) ? overview.value.drives : []);
    const primaryDrive = computed(() => drives.value.find((d) => d.is_default) || drives.value[0] || null);
    const drivesSummary = computed(() => overview.value?.drives_summary || {});
    const cloudGuard = computed(() => overview.value?.cloud_guard || {});
    const guardRisk = computed(() => cloudGuard.value?.risk || { at_risk: false, paused_drives: 0, risk_drives: 0, reasons: [] });
    const primaryGuardDrive = computed(() => (cloudGuard.value?.drives || [])[0] || null);
    const mvExternalUrl = computed(() => String(config.value?.mv_url || "").trim());
    const driveUsagePercent = computed(() => {
      const fromSummary = Number(drivesSummary.value?.usage_percent);
      if (Number.isFinite(fromSummary) && fromSummary > 0) return Math.min(100, Math.round(fromSummary * 10) / 10);
      const fromGuard = Number(primaryGuardDrive.value?.used_percent);
      if (Number.isFinite(fromGuard) && fromGuard > 0) return Math.min(100, Math.round(fromGuard * 10) / 10);
      const used = Number(primaryDrive.value?.space_used_bytes || 0);
      const total = Number(primaryDrive.value?.space_total_bytes || 0);
      return total > 0 ? Math.min(100, Math.round(used / total * 1e3) / 10) : 0;
    });
    const activeUploads = computed(
      () => Array.isArray(monitorStatus.value?.active_uploads) ? monitorStatus.value.active_uploads : []
    );
    const offlineBadgeCount = computed(() => Number(offlineSummary.value?.active || 0));
    const queueBadgeCount = computed(() => {
      const q = Number(monitorStatus.value?.queued ?? queueCounts.queued ?? 0);
      const p = Number(monitorStatus.value?.processing ?? queueCounts.processing ?? 0);
      return q + p + failedEvents.value.length;
    });
    const runningJobs = computed(() => {
      const jobs = [];
      if (strmGenStatus.value?.running) {
        const p = Number(strmGenStatus.value.progress || 0);
        jobs.push({
          key: "strm_gen",
          title: "STRM 生成进行中",
          detail: `已处理 ${formatNumber(strmGenStatus.value.processed)} / ${formatNumber(strmGenStatus.value.total || strmGenStatus.value.total_files)} · 新增 ${formatNumber(strmGenStatus.value.created ?? strmGenStatus.value.strm_created)}`,
          progress: p > 0 ? Math.min(100, p) : null
        });
      }
      if (orphanStatus.value?.running) {
        const p = Number(orphanStatus.value.progress || 0);
        jobs.push({
          key: "orphan_scan",
          title: "网盘孤立索引扫描中",
          detail: orphanStatus.value.message || orphanStatus.value.stage || "正在比对索引...",
          progress: p > 0 ? Math.min(100, p) : null
        });
      }
      return jobs;
    });
    const savedPathPairs = computed(() => {
      const list = config.value?.quick_path_pairs;
      return Array.isArray(list) ? list : [];
    });
    const allPathPairs = computed(() => {
      const result = [];
      const seen = /* @__PURE__ */ new Set();
      for (const item of savedPathPairs.value) {
        const key = `${item.source_dir}|${item.target_dir}`;
        if (!seen.has(key)) {
          seen.add(key);
          result.push({ ...item, auto: false });
        }
      }
      const suggested = Array.isArray(overview.value?.suggested_path_pairs) ? overview.value.suggested_path_pairs : [];
      for (const item of suggested) {
        const key = `${item.source_dir}|${item.target_dir}`;
        if (!seen.has(key)) {
          seen.add(key);
          result.push({ ...item, auto: true });
        }
      }
      return result;
    });
    const retryableEvents = computed(
      () => failedEvents.value.filter((ev) => ev.retry_category === "retryable" || ev.retry_category === "clear_lock_retry")
    );
    const manualConfirmEvents = computed(
      () => failedEvents.value.filter((ev) => ev.retry_category === "manual_confirm")
    );
    const logCounts = computed(() => {
      let warn = 0;
      let err = 0;
      for (const item of logs.value) {
        if (item.status === "warning") warn += 1;
        else if (item.status === "error") err += 1;
      }
      return { total: logs.value.length, warn, err };
    });
    const filteredLogs = computed(() => {
      const kw = logKeyword.value.trim().toLowerCase();
      return logs.value.filter((item) => {
        if (logStatus.value !== "all") {
          if (logStatus.value === "success") {
            if (item.status !== "success" && item.status !== "info") return false;
          } else if (item.status !== logStatus.value) {
            return false;
          }
        }
        if (logCategory.value !== "all" && item.category !== logCategory.value) return false;
        if (!kw) return true;
        return String(item.summary || "").toLowerCase().includes(kw) || String(item.detail || "").toLowerCase().includes(kw) || String(item.category || "").toLowerCase().includes(kw);
      });
    });
    function parseLogDetail(raw) {
      const text = String(raw || "").trim();
      if (!text) return [];
      const parts = text.split(/[；;]\s*/).map((s) => s.trim()).filter(Boolean);
      const segments = [];
      for (const part of parts) {
        const arrowMatch = part.match(/^源=(.+?)\s*->\s*目标=(.+)$/);
        if (arrowMatch) {
          segments.push({ kind: "transfer", value: arrowMatch[1].trim(), extra: arrowMatch[2].trim(), mono: true });
          continue;
        }
        const kvMatch = part.match(/^([\u4e00-\u9fa5A-Za-z0-9_]{1,10})=(.+)$/);
        if (kvMatch) {
          const k = kvMatch[1].trim();
          const v = kvMatch[2].trim();
          segments.push({
            kind: "kv",
            label: k,
            value: v,
            mono: v.startsWith("/") || k === "storage" || k === "event_ids" || k.includes("path")
          });
          continue;
        }
        segments.push({ kind: "text", value: part, mono: part.startsWith("/") });
      }
      return segments;
    }
    function logStatusLabel(status) {
      const map = {
        success: "成功",
        info: "提示",
        warning: "警告",
        error: "失败"
      };
      return map[status] || status || "记录";
    }
    function logStatusColor(status) {
      if (status === "error") return "error";
      if (status === "warning") return "warning";
      if (status === "info") return "info";
      return "success";
    }
    function formatLogTime(raw) {
      const s = String(raw || "").trim();
      if (!s) return "-";
      return s.length >= 19 && s[4] === "-" ? s.slice(5, 19) : s;
    }
    async function copyLogDetail(item) {
      const content = [item.time, logCategoryLabel(item.category), item.summary, item.detail].filter(Boolean).join("\n");
      try {
        await navigator.clipboard.writeText(content);
        notify("已复制日志内容", "success");
      } catch {
        notify("复制失败", "warning");
      }
    }
    let pollTimer = null;
    function syncPolling() {
      const needPoll = runningJobs.value.length > 0 || activeUploads.value.length > 0;
      if (needPoll && !pollTimer) {
        pollTimer = setInterval(async () => {
          await loadOverview(true);
          if (activeTab.value === "upload_guard") {
            await loadQueue(true);
          }
        }, 3500);
      } else if (!needPoll && pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }
    watch(
      () => [runningJobs.value.length, activeUploads.value.length],
      () => syncPolling()
    );
    watch(activeTab, (tab) => {
      if (tab === "cloud_inbox") {
        inboxMounted.value = true;
      } else if (tab === "upload_guard") {
        Promise.all([loadQueue(true), loadFailedUploads(true)]);
      } else if (tab === "logs") {
        loadLogs();
      }
    });
    function selectPathPair(pair) {
      selectedPairId.value = pair.id;
      quickForm.source_dir = pair.source_dir || "";
      quickForm.target_dir = pair.target_dir || "";
      quickForm.storage = pair.storage || config.value?.default_storage || "115-default";
    }
    function openSavePairDialog() {
      if (!quickForm.source_dir.trim() && !quickForm.target_dir.trim()) {
        notify("请先填写云盘源目录或 STRM 目标目录", "warning");
        return;
      }
      const guess = quickForm.source_dir.trim().split("/").filter(Boolean).pop() || "自定义路径";
      newPairName.value = guess;
      savePairDialog.value = true;
    }
    async function saveCurrentPathPair() {
      const name = newPairName.value.trim();
      const src = quickForm.source_dir.trim();
      const dst = quickForm.target_dir.trim();
      if (!name || !src && !dst) {
        notify("请填写名称和至少一个目录路径", "warning");
        return;
      }
      savingPair.value = true;
      try {
        const nextPairs = [
          ...savedPathPairs.value,
          {
            id: `pair_${Date.now()}`,
            name,
            source_dir: src,
            target_dir: dst,
            storage: quickForm.storage || config.value?.default_storage || "115-default"
          }
        ];
        const res = await props.api.post(`plugin/${props.pluginId}/quick-paths`, {
          quick_path_pairs: nextPairs
        });
        if (res?.success) {
          config.value = { ...config.value, quick_path_pairs: res.data || nextPairs };
          selectedPairId.value = nextPairs[nextPairs.length - 1].id;
          savePairDialog.value = false;
          notify("已保存为常用路径对", "success");
        } else {
          notify(res?.message || "保存失败", "error");
        }
      } catch (err) {
        notify(err?.message || "保存常用路径对异常", "error");
      } finally {
        savingPair.value = false;
      }
    }
    async function removeSavedPathPair(id) {
      const nextPairs = savedPathPairs.value.filter((item) => item.id !== id);
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/quick-paths`, {
          quick_path_pairs: nextPairs
        });
        if (res?.success) {
          config.value = { ...config.value, quick_path_pairs: res.data || nextPairs };
          if (selectedPairId.value === id) selectedPairId.value = "";
          notify("已移除常用路径对", "success");
        }
      } catch (err) {
        notify(err?.message || "移除失败", "error");
      }
    }
    async function loadOverview(silent = false) {
      if (!props.api?.get) return;
      if (!silent) loading.value = true;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/overview`);
        if (res?.success && res.data) {
          overview.value = res.data;
          if (res.data.config) {
            config.value = res.data.config;
            if (!quickForm.source_dir && !quickForm.target_dir) {
              if (allPathPairs.value.length > 0) {
                selectPathPair(allPathPairs.value[0]);
              } else if (res.data.config.path_mappings?.[0]) {
                quickForm.source_dir = res.data.config.path_mappings[0].mv_cloud_prefix || "";
                quickForm.target_dir = res.data.config.path_mappings[0].mv_strm_prefix || "";
              }
            }
          }
          syncPolling();
        }
      } catch (err) {
        if (!silent) notify(err?.message || "加载 Muvyo 概览失败", "error");
      } finally {
        if (!silent) loading.value = false;
      }
    }
    async function loadQueue(silent = false) {
      if (!props.api?.get || !isConfigured.value) return;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/queue`);
        if (res?.success && res.data) {
          queueItems.value = Array.isArray(res.data.items) ? res.data.items : [];
          queueCounts.queued = Number(res.data.queued || 0);
          queueCounts.processing = Number(res.data.processing || 0);
        }
      } catch (err) {
        if (!silent) notify(err?.message || "加载实时队列失败", "error");
      }
    }
    async function loadFailedUploads(silent = false) {
      if (!props.api?.get || !isConfigured.value) return;
      if (!silent) loading.value = true;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/failed-uploads`);
        if (res?.success && res.data) {
          failedEvents.value = res.data.items || [];
        } else if (!silent && res?.message) {
          notify(res.message, "warning");
        }
      } catch (err) {
        if (!silent) notify(err?.message || "获取失败上传任务失败", "error");
      } finally {
        if (!silent) loading.value = false;
      }
    }
    async function loadLogs() {
      if (!props.api?.get) return;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/logs`);
        if (res?.success) {
          logs.value = res.data || [];
        }
      } catch {
      }
    }
    async function toggleGuardEvents() {
      guardEventsOpen.value = !guardEventsOpen.value;
      if (guardEventsOpen.value && !guardEvents.value.length) {
        guardEventsLoading.value = true;
        try {
          const res = await props.api.get(`plugin/${props.pluginId}/cloud-guard/events?limit=20`);
          if (res?.success && res.data) {
            guardEvents.value = Array.isArray(res.data.items) ? res.data.items : [];
          }
        } catch (err) {
          notify(err?.message || "加载风控事件失败", "error");
        } finally {
          guardEventsLoading.value = false;
        }
      }
    }
    async function resumeCloudGuard(slug) {
      const target = slug || primaryGuardDrive.value?.slug || config.value?.default_storage || "115-default";
      actionBusy.value = `resume_${target}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/cloud-guard/resume`, { slug: target });
        if (res?.success) {
          notify(res.message || "已解除风控熔断", "success");
          await Promise.all([loadOverview(true), loadQueue(true), loadLogs()]);
        } else {
          notify(res?.message || "解除熔断失败", "error");
        }
      } catch (err) {
        notify(err?.message || "解除熔断异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function refreshAll() {
      await loadOverview(false);
      if (!isConfigured.value) return;
      const tasks = [loadQueue(true), loadFailedUploads(true), loadLogs()];
      if (inboxRef.value) tasks.push(inboxRef.value.refresh(true));
      await Promise.all(tasks);
    }
    async function runQueueAction(action, extra = {}) {
      actionBusy.value = `queue_${action}_${extra.id ?? extra.file_path ?? ""}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/queue/action`, { action, ...extra });
        if (res?.success) {
          notify(res.message || "队列操作已执行", "success");
          clearQueueConfirm.value = false;
          await Promise.all([loadQueue(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "队列操作失败", "error");
        }
      } catch (err) {
        notify(err?.message || "队列操作异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function retrySingle(ev, force = false, clearAttempts = false) {
      actionBusy.value = `retry_${ev.id}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/retry-uploads`, {
          event_ids: [ev.id],
          force,
          clear_attempts: clearAttempts
        });
        if (res?.success) {
          notify(res.message || "已提交重试", "success");
          await Promise.all([loadFailedUploads(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "重试失败", "error");
        }
      } catch (err) {
        notify(err?.message || "重试请求异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function retryAllSafe(clearAttempts = false) {
      if (!retryableEvents.value.length) {
        notify("当前没有可自动重试的失败项", "info");
        return;
      }
      actionBusy.value = clearAttempts ? "retry_clear_all" : "retry_safe";
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/retry-uploads`, {
          event_ids: retryableEvents.value.map((ev) => ev.id),
          force: clearAttempts,
          clear_attempts: clearAttempts
        });
        if (res?.success) {
          notify(res.message || "已批量提交重试", "success");
          await Promise.all([loadFailedUploads(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "批量重试失败", "error");
        }
      } catch (err) {
        notify(err?.message || "批量重试异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    function resolveStrmDirForCloud(cloudDir) {
      const clean = cloudDir.replace(/\/+$/, "");
      const matchedPair = allPathPairs.value.find(
        (p) => p.source_dir && (clean === p.source_dir || clean.startsWith(`${p.source_dir}/`))
      );
      if (matchedPair?.target_dir) {
        const rel = clean.slice(matchedPair.source_dir.length).replace(/^\/+/, "");
        return rel ? `${matchedPair.target_dir.replace(/\/+$/, "")}/${rel}` : matchedPair.target_dir;
      }
      const mappings = Array.isArray(config.value?.path_mappings) ? config.value.path_mappings : [];
      for (const m of mappings) {
        const cp = String(m?.mv_cloud_prefix || "").replace(/\/+$/, "");
        const sp = String(m?.mv_strm_prefix || "").replace(/\/+$/, "");
        if (cp && sp && (clean === cp || clean.startsWith(`${cp}/`))) {
          const rel = clean.slice(cp.length).replace(/^\/+/, "");
          return rel ? `${sp}/${rel}` : sp;
        }
      }
      return quickForm.target_dir || "";
    }
    async function handleInboxTriggerStrm(payload) {
      const targetDir = resolveStrmDirForCloud(payload.source_dir);
      quickForm.source_dir = payload.source_dir;
      if (targetDir) quickForm.target_dir = targetDir;
      quickForm.storage = payload.storage;
      selectedPairId.value = "";
      await triggerAction("strm_generate", {
        source_dir: payload.source_dir,
        target_dir: targetDir,
        storage: payload.storage
      });
    }
    async function triggerAction(action, extra = {}) {
      actionBusy.value = action;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/actions/trigger`, {
          action,
          ...extra
        });
        if (res?.success) {
          notify(res.message || "操作已触发", "success");
          await Promise.all([loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "操作失败", "error");
        }
      } catch (err) {
        notify(err?.message || "触发操作异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function clearLogs() {
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/logs/clear`, {});
        if (res?.success) {
          logs.value = [];
          notify("联动日志已清空", "success");
        }
      } catch (err) {
        notify(err?.message || "清空失败", "error");
      }
    }
    async function handleSaveConfig(newCfg) {
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/config`, newCfg);
        if (res?.success) {
          config.value = res.data || newCfg;
          settingsDialog.value = false;
          notify("配置已保存并生效", "success");
          await refreshAll();
        } else {
          notify(res?.message || "保存配置失败", "error");
        }
      } catch (err) {
        notify(err?.message || "保存配置异常", "error");
      }
    }
    function logCategoryLabel(cat) {
      const map = {
        offline_download: "离线下载",
        share_transfer: "分享转存",
        upload_retry: "上传重试",
        cloud_guard: "风控护盾",
        queue_action: "队列控制",
        manual_action: "手动运维"
      };
      return map[cat] || cat;
    }
    onMounted(() => {
      refreshAll();
    });
    onBeforeUnmount(() => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    });
    return (_ctx, _cache) => {
      const _component_VIcon = _resolveComponent("VIcon");
      const _component_VChip = _resolveComponent("VChip");
      const _component_VBtn = _resolveComponent("VBtn");
      const _component_VProgressCircular = _resolveComponent("VProgressCircular");
      const _component_VProgressLinear = _resolveComponent("VProgressLinear");
      const _component_VCol = _resolveComponent("VCol");
      const _component_VRow = _resolveComponent("VRow");
      const _component_VTextField = _resolveComponent("VTextField");
      const _component_VTable = _resolveComponent("VTable");
      const _component_VSelect = _resolveComponent("VSelect");
      const _component_VCardText = _resolveComponent("VCardText");
      const _component_VCard = _resolveComponent("VCard");
      const _component_VDialog = _resolveComponent("VDialog");
      const _component_VSnackbar = _resolveComponent("VSnackbar");
      return _openBlock(), _createElementBlock("div", _hoisted_1, [
        _createElementVNode("div", _hoisted_2, [
          _createElementVNode("div", _hoisted_3, [
            _createElementVNode("span", _hoisted_4, [
              _createVNode(_component_VIcon, {
                icon: "mdi-cloud-upload",
                size: "18"
              })
            ]),
            _createElementVNode("div", _hoisted_5, [
              _createElementVNode("div", _hoisted_6, [
                _cache[45] || (_cache[45] = _createElementVNode("span", { class: "text-truncate" }, "Muvyo 联动管家", -1)),
                _createVNode(_component_VChip, {
                  size: "x-small",
                  variant: "tonal",
                  color: isConnected.value ? "success" : "warning"
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(_toDisplayString(isConnected.value ? `v${overview.value.health?.version || "online"}` : "未连接"), 1)
                  ]),
                  _: 1
                }, 8, ["color"]),
                guardRisk.value.at_risk ? (_openBlock(), _createBlock(_component_VChip, {
                  key: 0,
                  size: "x-small",
                  variant: "tonal",
                  color: "error"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-shield-alert-outline",
                      size: "12",
                      class: "mr-1"
                    }),
                    _cache[44] || (_cache[44] = _createTextVNode(" 风控告警 ", -1))
                  ]),
                  _: 1
                })) : _createCommentVNode("", true)
              ]),
              _cache[46] || (_cache[46] = _createElementVNode("div", { class: "mv-subtitle" }, "115 离线整理 · 上传护盾 · STRM 联动", -1))
            ])
          ]),
          _createElementVNode("div", _hoisted_7, [
            mvExternalUrl.value ? (_openBlock(), _createBlock(_component_VBtn, {
              key: 0,
              size: "small",
              variant: "text",
              "prepend-icon": "mdi-open-in-new",
              href: mvExternalUrl.value,
              target: "_blank",
              rel: "noopener noreferrer"
            }, {
              default: _withCtx(() => [..._cache[47] || (_cache[47] = [
                _createTextVNode(" 打开 Muvyo ", -1)
              ])]),
              _: 1
            }, 8, ["href"])) : _createCommentVNode("", true),
            _createVNode(_component_VBtn, {
              size: "small",
              variant: "text",
              "prepend-icon": "mdi-refresh",
              loading: loading.value,
              onClick: refreshAll
            }, {
              default: _withCtx(() => [..._cache[48] || (_cache[48] = [
                _createTextVNode(" 刷新 ", -1)
              ])]),
              _: 1
            }, 8, ["loading"]),
            _createVNode(_component_VBtn, {
              size: "small",
              variant: "tonal",
              color: "primary",
              "prepend-icon": "mdi-cog-outline",
              onClick: _cache[0] || (_cache[0] = ($event) => settingsDialog.value = true)
            }, {
              default: _withCtx(() => [..._cache[49] || (_cache[49] = [
                _createTextVNode(" 联动配置 ", -1)
              ])]),
              _: 1
            })
          ])
        ]),
        !isConfigured.value ? (_openBlock(), _createElementBlock("div", _hoisted_8, [
          _createElementVNode("div", _hoisted_9, [
            _createElementVNode("span", _hoisted_10, [
              _createVNode(_component_VIcon, {
                icon: "mdi-link-variant",
                size: "20"
              })
            ]),
            _cache[51] || (_cache[51] = _createElementVNode("div", { class: "mv-section-title" }, "尚未连接 Muvyo 实例", -1)),
            _cache[52] || (_cache[52] = _createElementVNode("div", {
              class: "mv-subtitle text-center",
              style: { "max-width": "400px" }
            }, " 填入 Muvyo 服务地址与 API Key 后即可启用离线下载、上传护盾与 STRM 联动。 ", -1)),
            _createVNode(_component_VBtn, {
              size: "small",
              color: "primary",
              variant: "flat",
              "prepend-icon": "mdi-cog-outline",
              class: "mt-2",
              onClick: _cache[1] || (_cache[1] = ($event) => settingsDialog.value = true)
            }, {
              default: _withCtx(() => [..._cache[50] || (_cache[50] = [
                _createTextVNode(" 立即配置连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
          _createElementVNode("div", _hoisted_11, [
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "overview",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "overview" }]),
              onClick: _cache[2] || (_cache[2] = ($event) => activeTab.value = "overview")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-view-dashboard-outline",
                size: "15"
              }),
              _cache[53] || (_cache[53] = _createTextVNode(" 总览与运维 ", -1))
            ], 10, _hoisted_12),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "cloud_inbox",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "cloud_inbox" }]),
              onClick: _cache[3] || (_cache[3] = ($event) => activeTab.value = "cloud_inbox")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-cloud-download-outline",
                size: "15"
              }),
              _cache[54] || (_cache[54] = _createTextVNode(" 离线与转存 ", -1)),
              offlineBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_14, _toDisplayString(offlineBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_13),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "upload_guard",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "upload_guard" }]),
              onClick: _cache[4] || (_cache[4] = ($event) => activeTab.value = "upload_guard")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-shield-check-outline",
                size: "15"
              }),
              _cache[55] || (_cache[55] = _createTextVNode(" 上传与护盾 ", -1)),
              queueBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_16, _toDisplayString(queueBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_15),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "logs",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "logs" }]),
              onClick: _cache[5] || (_cache[5] = ($event) => activeTab.value = "logs")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-history",
                size: "15"
              }),
              _cache[56] || (_cache[56] = _createTextVNode(" 联动日志 ", -1))
            ], 10, _hoisted_17)
          ]),
          runningJobs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_18, [
            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(runningJobs.value, (job) => {
              return _openBlock(), _createElementBlock("div", {
                key: job.key,
                class: "mv-running-row"
              }, [
                _createElementVNode("div", _hoisted_19, [
                  _createElementVNode("div", _hoisted_20, [
                    _createVNode(_component_VProgressCircular, {
                      indeterminate: "",
                      size: "14",
                      width: "2",
                      color: "primary"
                    }),
                    _createElementVNode("span", _hoisted_21, _toDisplayString(job.title), 1)
                  ]),
                  _createElementVNode("span", _hoisted_22, _toDisplayString(job.detail), 1)
                ]),
                _createVNode(_component_VProgressLinear, {
                  "model-value": job.progress ?? 0,
                  indeterminate: job.progress === null,
                  color: "primary",
                  height: "4",
                  rounded: ""
                }, null, 8, ["model-value", "indeterminate"])
              ]);
            }), 128))
          ])) : _createCommentVNode("", true),
          activeTab.value === "overview" ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
            _createVNode(_component_VRow, {
              dense: "",
              class: "mv-stats-grid"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_VCol, {
                  cols: "12",
                  sm: "6",
                  md: "3"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", {
                      class: "mv-card mv-stat-card mv-stat-card--clickable",
                      onClick: _cache[6] || (_cache[6] = ($event) => activeTab.value = "upload_guard")
                    }, [
                      _createElementVNode("div", _hoisted_23, [
                        _cache[57] || (_cache[57] = _createElementVNode("span", { class: "mv-card__label" }, "今日 115 上传", -1)),
                        _createElementVNode("span", _hoisted_24, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-cloud-upload",
                            size: "14"
                          })
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_25, _toDisplayString(_unref(formatNumber)(todayUpload.value.count)), 1),
                      _createElementVNode("div", _hoisted_26, " 秒传 " + _toDisplayString(_unref(formatNumber)(todayUpload.value.instant_count)) + " · " + _toDisplayString(_unref(formatBytes)(todayUpload.value.bytes)), 1)
                    ])
                  ]),
                  _: 1
                }),
                _createVNode(_component_VCol, {
                  cols: "12",
                  sm: "6",
                  md: "3"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", {
                      class: "mv-card mv-stat-card mv-stat-card--clickable",
                      onClick: _cache[7] || (_cache[7] = ($event) => activeTab.value = "cloud_inbox")
                    }, [
                      _createElementVNode("div", _hoisted_27, [
                        _cache[58] || (_cache[58] = _createElementVNode("span", { class: "mv-card__label" }, "115 空间与配额", -1)),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: guardRisk.value.at_risk ? "error" : "success"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(guardRisk.value.at_risk ? "风控" : "健康"), 1)
                          ]),
                          _: 1
                        }, 8, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_28, [
                        _createTextVNode(_toDisplayString(drivesSummary.value.space_used || primaryDrive.value?.space_used || "-") + " ", 1),
                        _createElementVNode("span", _hoisted_29, "/ " + _toDisplayString(drivesSummary.value.space_total || primaryDrive.value?.space_total || "-"), 1)
                      ]),
                      driveUsagePercent.value > 0 ? (_openBlock(), _createBlock(_component_VProgressLinear, {
                        key: 0,
                        "model-value": driveUsagePercent.value,
                        color: guardRisk.value.at_risk ? "warning" : "primary",
                        height: "4",
                        rounded: "",
                        class: "mt-2 mb-1"
                      }, null, 8, ["model-value", "color"])) : _createCommentVNode("", true),
                      _createElementVNode("div", _hoisted_30, [
                        offlineSummary.value.quota_count ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                          _createTextVNode(" 离线余量 " + _toDisplayString(_unref(formatNumber)(offlineSummary.value.quota_surplus)) + " / " + _toDisplayString(_unref(formatNumber)(offlineSummary.value.quota_count)), 1)
                        ], 64)) : primaryGuardDrive.value ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                          _createTextVNode(" 24h 请求 " + _toDisplayString(_unref(formatNumber)(primaryGuardDrive.value.requests_24h)) + " · 限流 " + _toDisplayString(primaryGuardDrive.value.rate_limit_24h ?? 0), 1)
                        ], 64)) : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                          _createTextVNode(_toDisplayString(primaryDrive.value?.vip_name || "默认 115 实例"), 1)
                        ], 64))
                      ])
                    ])
                  ]),
                  _: 1
                }),
                _createVNode(_component_VCol, {
                  cols: "12",
                  sm: "6",
                  md: "3"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_31, [
                      _createElementVNode("div", _hoisted_32, [
                        _cache[59] || (_cache[59] = _createElementVNode("span", { class: "mv-card__label" }, "STRM 索引总数", -1)),
                        _createElementVNode("span", _hoisted_33, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-folder-sync-outline",
                            size: "14"
                          })
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_34, _toDisplayString(_unref(formatNumber)(strmStats.value.total)), 1),
                      _createElementVNode("div", _hoisted_35, " 规则 " + _toDisplayString(allPathPairs.value.length) + " 条 · " + _toDisplayString(strmGenStatus.value.running ? "生成中" : "空闲"), 1)
                    ])
                  ]),
                  _: 1
                }),
                _createVNode(_component_VCol, {
                  cols: "12",
                  sm: "6",
                  md: "3"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", {
                      class: "mv-card mv-stat-card mv-stat-card--clickable",
                      onClick: _cache[8] || (_cache[8] = ($event) => activeTab.value = "upload_guard")
                    }, [
                      _createElementVNode("div", _hoisted_36, [
                        _cache[60] || (_cache[60] = _createElementVNode("span", { class: "mv-card__label" }, "队列与离线任务", -1)),
                        _createElementVNode("span", {
                          class: _normalizeClass(["mv-icon-badge mv-icon-badge--sm", failedEvents.value.length ? "mv-icon-badge--error" : "mv-icon-badge--success"])
                        }, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-restart",
                            size: "14"
                          })
                        ], 2)
                      ]),
                      _createElementVNode("div", {
                        class: _normalizeClass(["mv-card__value mv-tabular", failedEvents.value.length ? "text-error" : ""])
                      }, [
                        _createTextVNode(_toDisplayString(failedEvents.value.length) + " ", 1),
                        _cache[61] || (_cache[61] = _createElementVNode("span", { class: "mv-card__unit" }, "失败上传", -1))
                      ], 2),
                      _createElementVNode("div", _hoisted_37, " 排队 " + _toDisplayString(monitorStatus.value.queued ?? queueCounts.queued) + " · 离线进行中 " + _toDisplayString(offlineSummary.value.active ?? 0), 1)
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            _createElementVNode("div", _hoisted_38, [
              _createElementVNode("div", _hoisted_39, [
                _cache[63] || (_cache[63] = _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "mv-section-title" }, "目录级快捷运维"),
                  _createElementVNode("div", { class: "mv-subtitle" }, "自动同步 Muvyo 启用规则，点选即可执行增量运维")
                ], -1)),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  color: "primary",
                  "prepend-icon": "mdi-plus",
                  onClick: openSavePairDialog
                }, {
                  default: _withCtx(() => [..._cache[62] || (_cache[62] = [
                    _createTextVNode(" 存为常用 ", -1)
                  ])]),
                  _: 1
                })
              ]),
              allPathPairs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_40, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(allPathPairs.value, (pair) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: pair.id,
                    class: _normalizeClass(["mv-pair-chip", { "is-active": selectedPairId.value === pair.id }]),
                    onClick: ($event) => selectPathPair(pair)
                  }, [
                    _createElementVNode("div", _hoisted_42, [
                      _createVNode(_component_VIcon, {
                        icon: "mdi-folder-outline",
                        size: "15"
                      }),
                      _createElementVNode("span", _hoisted_43, _toDisplayString(pair.name), 1),
                      pair.auto ? (_openBlock(), _createElementBlock("span", _hoisted_44, "MV")) : (_openBlock(), _createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "mv-pair-chip__del",
                        title: "移除常用路径对",
                        onClick: _withModifiers(($event) => removeSavedPathPair(pair.id), ["stop"])
                      }, [
                        _createVNode(_component_VIcon, {
                          icon: "mdi-close",
                          size: "13"
                        })
                      ], 8, _hoisted_45))
                    ]),
                    _createElementVNode("div", _hoisted_46, _toDisplayString(pair.source_dir || "-") + " → " + _toDisplayString(pair.target_dir || "默认 STRM"), 1)
                  ], 10, _hoisted_41);
                }), 128))
              ])) : _createCommentVNode("", true),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "6"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: quickForm.source_dir,
                        "onUpdate:modelValue": [
                          _cache[10] || (_cache[10] = ($event) => quickForm.source_dir = $event),
                          _cache[11] || (_cache[11] = ($event) => selectedPairId.value = "")
                        ],
                        label: "云盘源目录",
                        placeholder: "/media",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-cloud-outline",
                            size: "x-small",
                            variant: "text",
                            title: "浏览 115 云盘目录",
                            onClick: _cache[9] || (_cache[9] = _withModifiers(($event) => openDirPicker("cloud", quickForm.source_dir || "/", quickForm.storage, "选择 115 云盘源目录", (res) => {
                              quickForm.source_dir = res.path;
                              if (res.storage) quickForm.storage = res.storage;
                              selectedPairId.value = "";
                            }), ["stop"]))
                          })
                        ]),
                        _: 1
                      }, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "6"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: quickForm.target_dir,
                        "onUpdate:modelValue": [
                          _cache[13] || (_cache[13] = ($event) => quickForm.target_dir = $event),
                          _cache[14] || (_cache[14] = ($event) => selectedPairId.value = "")
                        ],
                        label: "STRM 目标目录",
                        placeholder: "/media/strm",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-folder-outline",
                            size: "x-small",
                            variant: "text",
                            title: "浏览本地 STRM 目录",
                            onClick: _cache[12] || (_cache[12] = _withModifiers(($event) => openDirPicker("local", quickForm.target_dir || "/", quickForm.storage, "选择 STRM 目标目录", (res) => {
                              quickForm.target_dir = res.path;
                              selectedPairId.value = "";
                            }), ["stop"]))
                          })
                        ]),
                        _: 1
                      }, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              _createElementVNode("div", _hoisted_47, [
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "strm_generate",
                  onClick: _cache[15] || (_cache[15] = ($event) => triggerAction("strm_generate", {
                    source_dir: quickForm.source_dir,
                    target_dir: quickForm.target_dir,
                    storage: quickForm.storage
                  }))
                }, [
                  _createElementVNode("div", _hoisted_49, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-sync-outline",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_50, [
                    _createElementVNode("div", _hoisted_51, _toDisplayString(actionBusy.value === "strm_generate" ? "启动中..." : "增量生成 STRM"), 1),
                    _cache[64] || (_cache[64] = _createElementVNode("div", { class: "mv-tile__desc" }, "按所选目录增量生成并跟踪进度", -1))
                  ])
                ], 8, _hoisted_48),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "scrape",
                  onClick: _cache[16] || (_cache[16] = ($event) => triggerAction("scrape", { target_dir: quickForm.target_dir || quickForm.source_dir }))
                }, [
                  _createElementVNode("div", _hoisted_53, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-auto-fix",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_54, [
                    _createElementVNode("div", _hoisted_55, _toDisplayString(actionBusy.value === "scrape" ? "刮削中..." : "目录刮削"), 1),
                    _cache[65] || (_cache[65] = _createElementVNode("div", { class: "mv-tile__desc" }, "补齐 STRM 目录元数据与图片", -1))
                  ])
                ], 8, _hoisted_52),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "orphan_scan",
                  onClick: _cache[17] || (_cache[17] = ($event) => triggerAction("orphan_scan", { source_dir: quickForm.source_dir, storage: quickForm.storage }))
                }, [
                  _createElementVNode("div", _hoisted_57, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-database",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_58, [
                    _createElementVNode("div", _hoisted_59, _toDisplayString(actionBusy.value === "orphan_scan" ? "扫描中..." : "孤立索引扫描"), 1),
                    _createElementVNode("div", _hoisted_60, _toDisplayString(orphanStatus.value.message && orphanStatus.value.stage !== "idle" ? orphanStatus.value.message : "排查云盘目录中的孤立索引"), 1)
                  ])
                ], 8, _hoisted_56)
              ])
            ])
          ], 64)) : activeTab.value === "upload_guard" ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
            _createElementVNode("div", {
              class: _normalizeClass(["mv-card mb-3", { "mv-card--danger": guardRisk.value.at_risk }])
            }, [
              _createElementVNode("div", _hoisted_61, [
                _createElementVNode("div", _hoisted_62, [
                  _createElementVNode("span", {
                    class: _normalizeClass(["mv-icon-badge mv-icon-badge--sm", guardRisk.value.at_risk ? "mv-icon-badge--error" : "mv-icon-badge--success"])
                  }, [
                    _createVNode(_component_VIcon, {
                      icon: guardRisk.value.at_risk ? "mdi-shield-alert-outline" : "mdi-shield-check",
                      size: "15"
                    }, null, 8, ["icon"])
                  ], 2),
                  _createElementVNode("div", _hoisted_63, [
                    _createElementVNode("div", _hoisted_64, _toDisplayString(guardRisk.value.at_risk ? "CloudGuard 风控熔断中，自动重试已暂停" : "CloudGuard 风控护盾正常"), 1),
                    _createElementVNode("div", _hoisted_65, [
                      guardRisk.value.at_risk && guardRisk.value.reasons?.length ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                        _createTextVNode(_toDisplayString(guardRisk.value.reasons.join("；")), 1)
                      ], 64)) : primaryGuardDrive.value ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                        _createTextVNode(_toDisplayString(primaryGuardDrive.value.name) + " · QPS " + _toDisplayString(primaryGuardDrive.value.qps_limit ?? "-") + " · 24h 请求 " + _toDisplayString(_unref(formatNumber)(primaryGuardDrive.value.requests_24h)) + " · 错误 " + _toDisplayString(primaryGuardDrive.value.errors_24h ?? 0) + " · 限流 " + _toDisplayString(primaryGuardDrive.value.rate_limit_24h ?? 0), 1)
                      ], 64)) : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                        _createTextVNode("所有云盘实例状态平稳")
                      ], 64))
                    ])
                  ])
                ]),
                _createElementVNode("div", _hoisted_66, [
                  guardRisk.value.at_risk || primaryGuardDrive.value?.breaker_active ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "x-small",
                    variant: "flat",
                    color: "warning",
                    "prepend-icon": "mdi-restore",
                    loading: actionBusy.value.startsWith("resume_"),
                    onClick: _cache[18] || (_cache[18] = ($event) => resumeCloudGuard(primaryGuardDrive.value?.slug))
                  }, {
                    default: _withCtx(() => [..._cache[66] || (_cache[66] = [
                      _createTextVNode(" 解除熔断 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"])) : _createCommentVNode("", true),
                  _createVNode(_component_VBtn, {
                    size: "x-small",
                    variant: "text",
                    "append-icon": guardEventsOpen.value ? "mdi-chevron-up" : "mdi-chevron-down",
                    onClick: toggleGuardEvents
                  }, {
                    default: _withCtx(() => [..._cache[67] || (_cache[67] = [
                      _createTextVNode(" 风控事件 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["append-icon"]),
                  _createVNode(_component_VChip, {
                    size: "x-small",
                    variant: "tonal",
                    color: guardRisk.value.at_risk ? "error" : "success"
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(_toDisplayString(guardRisk.value.at_risk ? `熔断 ${guardRisk.value.paused_drives} / 风险 ${guardRisk.value.risk_drives}` : "正常"), 1)
                    ]),
                    _: 1
                  }, 8, ["color"])
                ])
              ]),
              guardEventsOpen.value ? (_openBlock(), _createElementBlock("div", _hoisted_67, [
                guardEventsLoading.value ? (_openBlock(), _createElementBlock("div", _hoisted_68, [
                  _createVNode(_component_VProgressCircular, {
                    indeterminate: "",
                    size: "18",
                    width: "2",
                    color: "primary"
                  })
                ])) : !guardEvents.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_69, " 近期无风控或限流事件 ")) : (_openBlock(), _createElementBlock("div", _hoisted_70, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(guardEvents.value.slice(0, 15), (ev, idx) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: ev.id || idx,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode("div", _hoisted_71, [
                        _createElementVNode("span", _hoisted_72, _toDisplayString(ev.message || ev.event_type || "风控事件"), 1),
                        _createElementVNode("span", _hoisted_73, _toDisplayString(_unref(formatTimeShort)(ev.time || ev.created_at)), 1)
                      ]),
                      ev.detail ? (_openBlock(), _createElementBlock("div", _hoisted_74, _toDisplayString(ev.detail), 1)) : _createCommentVNode("", true)
                    ]);
                  }), 128))
                ]))
              ])) : _createCommentVNode("", true)
            ], 2),
            _createElementVNode("div", _hoisted_75, [
              _createElementVNode("div", _hoisted_76, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_77, [
                    _cache[68] || (_cache[68] = _createTextVNode(" 实时监控上传队列 ", -1)),
                    _createVNode(_component_VChip, {
                      size: "x-small",
                      variant: "tonal",
                      color: "primary",
                      class: "ml-1"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(" 排队 " + _toDisplayString(queueCounts.queued) + " / 处理中 " + _toDisplayString(queueCounts.processing), 1)
                      ]),
                      _: 1
                    })
                  ]),
                  _cache[69] || (_cache[69] = _createElementVNode("div", { class: "mv-subtitle" }, "等待稳定中的文件可跳过延迟立即上传", -1))
                ]),
                _createElementVNode("div", _hoisted_78, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "text",
                    "prepend-icon": "mdi-refresh",
                    onClick: _cache[19] || (_cache[19] = ($event) => loadQueue(false))
                  }, {
                    default: _withCtx(() => [..._cache[70] || (_cache[70] = [
                      _createTextVNode("刷新", -1)
                    ])]),
                    _: 1
                  }),
                  queueItems.value.length ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "small",
                    variant: "tonal",
                    color: "error",
                    "prepend-icon": "mdi-delete-outline",
                    onClick: _cache[20] || (_cache[20] = ($event) => clearQueueConfirm.value = true)
                  }, {
                    default: _withCtx(() => [..._cache[71] || (_cache[71] = [
                      _createTextVNode(" 清空队列 ", -1)
                    ])]),
                    _: 1
                  })) : _createCommentVNode("", true)
                ])
              ]),
              !queueItems.value.length && !activeUploads.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_79, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle-outline",
                  size: "26",
                  color: "success"
                }),
                _cache[72] || (_cache[72] = _createElementVNode("div", null, "当前没有排队等待上传的文件", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_80, [
                  _createVNode(_component_VTable, {
                    density: "comfortable",
                    class: "mv-fixed-table"
                  }, {
                    default: _withCtx(() => [
                      _cache[75] || (_cache[75] = _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", null, "文件 / 路径"),
                          _createElementVNode("th", { style: { "width": "118px" } }, "状态"),
                          _createElementVNode("th", {
                            class: "text-right",
                            style: { "width": "165px" }
                          }, "操作")
                        ])
                      ], -1)),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(queueItems.value, (item, idx) => {
                          return _openBlock(), _createElementBlock("tr", {
                            key: String(item.id ?? item.file_path ?? idx)
                          }, [
                            _createElementVNode("td", _hoisted_81, [
                              _createElementVNode("div", {
                                class: "font-weight-medium text-truncate",
                                title: item.file_name || item.file_path || "-"
                              }, _toDisplayString(item.file_name || item.file_path || "-"), 9, _hoisted_82),
                              _createElementVNode("div", {
                                class: "text-caption text-medium-emphasis mv-mono text-truncate",
                                title: item.file_path || item.dest_path || ""
                              }, _toDisplayString(item.file_path || item.dest_path || ""), 9, _hoisted_83)
                            ]),
                            _createElementVNode("td", _hoisted_84, [
                              _createVNode(_component_VChip, {
                                size: "x-small",
                                variant: "tonal",
                                color: "info"
                              }, {
                                default: _withCtx(() => [
                                  _createTextVNode(_toDisplayString(item.status || (item.delay_remaining ? `等待 ${item.delay_remaining}s` : "排队中")), 1)
                                ]),
                                _: 2
                              }, 1024)
                            ]),
                            _createElementVNode("td", _hoisted_85, [
                              item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                                key: 0,
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                "prepend-icon": "mdi-play",
                                loading: actionBusy.value === `queue_skip_delay_${item.file_path}`,
                                onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                              }, {
                                default: _withCtx(() => [..._cache[73] || (_cache[73] = [
                                  _createTextVNode(" 跳过延迟 ", -1)
                                ])]),
                                _: 1
                              }, 8, ["loading", "onClick"])) : _createCommentVNode("", true),
                              item.id !== void 0 ? (_openBlock(), _createBlock(_component_VBtn, {
                                key: 1,
                                size: "x-small",
                                variant: "text",
                                color: "error",
                                class: "ml-1",
                                loading: actionBusy.value === `queue_cancel_${item.id}`,
                                onClick: ($event) => runQueueAction("cancel", { id: item.id, source: item.source || "" })
                              }, {
                                default: _withCtx(() => [..._cache[74] || (_cache[74] = [
                                  _createTextVNode(" 取消 ", -1)
                                ])]),
                                _: 1
                              }, 8, ["loading", "onClick"])) : _createCommentVNode("", true)
                            ])
                          ]);
                        }), 128))
                      ])
                    ]),
                    _: 1
                  })
                ]),
                _createElementVNode("div", _hoisted_86, [
                  _createElementVNode("div", _hoisted_87, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(queueItems.value, (item, idx) => {
                      return _openBlock(), _createElementBlock("div", {
                        key: String(item.id ?? item.file_path ?? idx),
                        class: "mv-list-row"
                      }, [
                        _createElementVNode("div", _hoisted_88, [
                          _createElementVNode("span", _hoisted_89, _toDisplayString(item.file_name || item.file_path), 1),
                          _createVNode(_component_VChip, {
                            size: "x-small",
                            variant: "tonal",
                            color: "info",
                            class: "flex-shrink-0"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode(_toDisplayString(item.status || "排队中"), 1)
                            ]),
                            _: 2
                          }, 1024)
                        ]),
                        _createElementVNode("div", _hoisted_90, _toDisplayString(item.file_path || item.dest_path), 1),
                        _createElementVNode("div", _hoisted_91, [
                          item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                            key: 0,
                            size: "x-small",
                            variant: "tonal",
                            color: "primary",
                            onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                          }, {
                            default: _withCtx(() => [..._cache[76] || (_cache[76] = [
                              _createTextVNode(" 跳过延迟 ", -1)
                            ])]),
                            _: 1
                          }, 8, ["onClick"])) : _createCommentVNode("", true),
                          item.id !== void 0 ? (_openBlock(), _createBlock(_component_VBtn, {
                            key: 1,
                            size: "x-small",
                            variant: "text",
                            color: "error",
                            onClick: ($event) => runQueueAction("cancel", { id: item.id, source: item.source || "" })
                          }, {
                            default: _withCtx(() => [..._cache[77] || (_cache[77] = [
                              _createTextVNode(" 取消 ", -1)
                            ])]),
                            _: 1
                          }, 8, ["onClick"])) : _createCommentVNode("", true)
                        ])
                      ]);
                    }), 128))
                  ])
                ])
              ], 64))
            ]),
            _createElementVNode("div", _hoisted_92, [
              _createElementVNode("div", _hoisted_93, [
                _createElementVNode("div", null, [
                  _cache[78] || (_cache[78] = _createElementVNode("div", { class: "mv-section-title" }, "115 上传失败重试队列", -1)),
                  _createElementVNode("div", _hoisted_94, " 可重试 " + _toDisplayString(retryableEvents.value.length) + " · 需人工核对 " + _toDisplayString(manualConfirmEvents.value.length), 1)
                ]),
                _createElementVNode("div", _hoisted_95, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-broom",
                    loading: actionBusy.value === "clear_115_attempts",
                    onClick: _cache[21] || (_cache[21] = ($event) => triggerAction("clear_115_attempts"))
                  }, {
                    default: _withCtx(() => [..._cache[79] || (_cache[79] = [
                      _createTextVNode(" 清理锁文件 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"]),
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "flat",
                    color: "primary",
                    "prepend-icon": "mdi-restart",
                    loading: actionBusy.value === "retry_clear_all",
                    disabled: !retryableEvents.value.length,
                    onClick: _cache[22] || (_cache[22] = ($event) => retryAllSafe(true))
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 清锁并批量重传 (" + _toDisplayString(retryableEvents.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["loading", "disabled"])
                ])
              ]),
              !failedEvents.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_96, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle",
                  size: "28",
                  color: "success"
                }),
                _cache[80] || (_cache[80] = _createElementVNode("div", null, "当前没有失败的 115 上传任务", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_97, [
                  _createVNode(_component_VTable, {
                    density: "comfortable",
                    class: "mv-fixed-table"
                  }, {
                    default: _withCtx(() => [
                      _cache[83] || (_cache[83] = _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", { style: { "width": "68px" } }, "ID"),
                          _createElementVNode("th", null, "文件名 / 目标路径"),
                          _createElementVNode("th", { style: { "width": "108px" } }, "分类"),
                          _createElementVNode("th", { style: { "width": "220px" } }, "失败原因"),
                          _createElementVNode("th", { style: { "width": "62px" } }, "次数"),
                          _createElementVNode("th", {
                            class: "text-right",
                            style: { "width": "170px" }
                          }, "操作")
                        ])
                      ], -1)),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(failedEvents.value, (ev) => {
                          return _openBlock(), _createElementBlock("tr", {
                            key: ev.id
                          }, [
                            _createElementVNode("td", _hoisted_98, "#" + _toDisplayString(ev.id), 1),
                            _createElementVNode("td", _hoisted_99, [
                              _createElementVNode("div", {
                                class: "font-weight-medium text-truncate",
                                title: ev.file_name || "-"
                              }, _toDisplayString(ev.file_name || "-"), 9, _hoisted_100),
                              _createElementVNode("div", {
                                class: "text-caption text-medium-emphasis mv-mono text-truncate",
                                title: ev.dest_path || ev.file_path || ""
                              }, _toDisplayString(ev.dest_path || ev.file_path), 9, _hoisted_101)
                            ]),
                            _createElementVNode("td", _hoisted_102, [
                              _createVNode(_component_VChip, {
                                size: "x-small",
                                variant: "tonal",
                                color: ev.retry_category === "retryable" ? "success" : ev.retry_category === "clear_lock_retry" ? "info" : "warning"
                              }, {
                                default: _withCtx(() => [
                                  _createTextVNode(_toDisplayString(ev.retry_category === "retryable" ? "可安全重试" : ev.retry_category === "clear_lock_retry" ? "清锁可重传" : "需人工核对"), 1)
                                ]),
                                _: 2
                              }, 1032, ["color"])
                            ]),
                            _createElementVNode("td", _hoisted_103, _toDisplayString(ev.error || ev.message || "-"), 1),
                            _createElementVNode("td", _hoisted_104, _toDisplayString(ev.auto_attempts), 1),
                            _createElementVNode("td", _hoisted_105, [
                              _createVNode(_component_VBtn, {
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                loading: actionBusy.value === `retry_${ev.id}`,
                                onClick: ($event) => retrySingle(ev, true, true)
                              }, {
                                default: _withCtx(() => [..._cache[81] || (_cache[81] = [
                                  _createTextVNode(" 清锁重传 ", -1)
                                ])]),
                                _: 1
                              }, 8, ["loading", "onClick"]),
                              _createVNode(_component_VBtn, {
                                size: "x-small",
                                variant: "text",
                                class: "ml-1",
                                loading: actionBusy.value === `retry_${ev.id}`,
                                onClick: ($event) => retrySingle(ev, false, false)
                              }, {
                                default: _withCtx(() => [..._cache[82] || (_cache[82] = [
                                  _createTextVNode(" 普通重试 ", -1)
                                ])]),
                                _: 1
                              }, 8, ["loading", "onClick"])
                            ])
                          ]);
                        }), 128))
                      ])
                    ]),
                    _: 1
                  })
                ]),
                _createElementVNode("div", _hoisted_106, [
                  _createElementVNode("div", _hoisted_107, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(failedEvents.value, (ev) => {
                      return _openBlock(), _createElementBlock("div", {
                        key: ev.id,
                        class: "mv-list-row"
                      }, [
                        _createElementVNode("div", _hoisted_108, [
                          _createElementVNode("span", _hoisted_109, "#" + _toDisplayString(ev.id) + " " + _toDisplayString(ev.file_name || "-"), 1),
                          _createVNode(_component_VChip, {
                            size: "x-small",
                            variant: "tonal",
                            class: "flex-shrink-0",
                            color: ev.retry_category === "retryable" ? "success" : ev.retry_category === "clear_lock_retry" ? "info" : "warning"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode(_toDisplayString(ev.retry_category === "retryable" ? "可重试" : ev.retry_category === "clear_lock_retry" ? "清锁重传" : "需核对"), 1)
                            ]),
                            _: 2
                          }, 1032, ["color"])
                        ]),
                        _createElementVNode("div", _hoisted_110, _toDisplayString(ev.error || ev.message || "-"), 1),
                        _createElementVNode("div", _hoisted_111, _toDisplayString(ev.dest_path || ev.file_path), 1),
                        _createElementVNode("div", _hoisted_112, [
                          _createElementVNode("span", _hoisted_113, "自动重试 " + _toDisplayString(ev.auto_attempts) + " 次", 1),
                          _createElementVNode("div", _hoisted_114, [
                            _createVNode(_component_VBtn, {
                              size: "x-small",
                              variant: "text",
                              onClick: ($event) => retrySingle(ev, false, false)
                            }, {
                              default: _withCtx(() => [..._cache[84] || (_cache[84] = [
                                _createTextVNode("普通重试", -1)
                              ])]),
                              _: 1
                            }, 8, ["onClick"]),
                            _createVNode(_component_VBtn, {
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              onClick: ($event) => retrySingle(ev, true, true)
                            }, {
                              default: _withCtx(() => [..._cache[85] || (_cache[85] = [
                                _createTextVNode("清锁重传", -1)
                              ])]),
                              _: 1
                            }, 8, ["onClick"])
                          ])
                        ])
                      ]);
                    }), 128))
                  ])
                ])
              ], 64))
            ])
          ], 64)) : activeTab.value === "logs" ? (_openBlock(), _createElementBlock("div", _hoisted_115, [
            _createElementVNode("div", _hoisted_116, [
              _createElementVNode("div", _hoisted_117, [
                _cache[86] || (_cache[86] = _createElementVNode("div", { class: "mv-section-title" }, "联动日志", -1)),
                _createVNode(_component_VChip, {
                  size: "x-small",
                  variant: "tonal",
                  class: "mv-tabular"
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(_toDisplayString(filteredLogs.value.length) + " / " + _toDisplayString(logCounts.value.total), 1)
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode("div", _hoisted_118, [
                _createElementVNode("div", _hoisted_119, [
                  _createElementVNode("button", {
                    type: "button",
                    class: _normalizeClass(["mv-log-filter__btn", { "is-active": logStatus.value === "all" }]),
                    onClick: _cache[23] || (_cache[23] = ($event) => logStatus.value = "all")
                  }, " 全部 ", 2),
                  _createElementVNode("button", {
                    type: "button",
                    class: _normalizeClass(["mv-log-filter__btn", { "is-active": logStatus.value === "success" }]),
                    onClick: _cache[24] || (_cache[24] = ($event) => logStatus.value = "success")
                  }, " 成功 ", 2),
                  _createElementVNode("button", {
                    type: "button",
                    class: _normalizeClass(["mv-log-filter__btn", { "is-active": logStatus.value === "warning" }]),
                    onClick: _cache[25] || (_cache[25] = ($event) => logStatus.value = "warning")
                  }, [
                    _cache[87] || (_cache[87] = _createTextVNode(" 警告 ", -1)),
                    logCounts.value.warn ? (_openBlock(), _createElementBlock("span", _hoisted_120, _toDisplayString(logCounts.value.warn), 1)) : _createCommentVNode("", true)
                  ], 2),
                  _createElementVNode("button", {
                    type: "button",
                    class: _normalizeClass(["mv-log-filter__btn", { "is-active": logStatus.value === "error" }]),
                    onClick: _cache[26] || (_cache[26] = ($event) => logStatus.value = "error")
                  }, [
                    _cache[88] || (_cache[88] = _createTextVNode(" 失败 ", -1)),
                    logCounts.value.err ? (_openBlock(), _createElementBlock("span", _hoisted_121, _toDisplayString(logCounts.value.err), 1)) : _createCommentVNode("", true)
                  ], 2)
                ]),
                _createVNode(_component_VSelect, {
                  modelValue: logCategory.value,
                  "onUpdate:modelValue": _cache[27] || (_cache[27] = ($event) => logCategory.value = $event),
                  items: [
                    { title: "全部分类", value: "all" },
                    { title: "离线下载", value: "offline_download" },
                    { title: "分享转存", value: "share_transfer" },
                    { title: "上传重试", value: "upload_retry" },
                    { title: "风控护盾", value: "cloud_guard" },
                    { title: "队列控制", value: "queue_action" },
                    { title: "手动运维", value: "manual_action" }
                  ],
                  "item-title": "title",
                  "item-value": "value",
                  variant: "outlined",
                  density: "compact",
                  "hide-details": "",
                  style: { "width": "124px" }
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VTextField, {
                  modelValue: logKeyword.value,
                  "onUpdate:modelValue": _cache[28] || (_cache[28] = ($event) => logKeyword.value = $event),
                  placeholder: "搜索摘要或路径",
                  "prepend-inner-icon": "mdi-magnify",
                  variant: "outlined",
                  density: "compact",
                  "hide-details": "",
                  style: { "width": "176px" }
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "text",
                  icon: "mdi-refresh",
                  title: "刷新日志",
                  onClick: loadLogs
                }),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "text",
                  color: "error",
                  "prepend-icon": "mdi-delete-outline",
                  disabled: !logs.value.length,
                  onClick: clearLogs
                }, {
                  default: _withCtx(() => [..._cache[89] || (_cache[89] = [
                    _createTextVNode(" 清空 ", -1)
                  ])]),
                  _: 1
                }, 8, ["disabled"])
              ])
            ]),
            !filteredLogs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_122, [
              _createVNode(_component_VIcon, {
                icon: "mdi-history",
                size: "26"
              }),
              _createElementVNode("div", null, _toDisplayString(logs.value.length ? "没有匹配的日志记录" : "暂无联动日志"), 1)
            ])) : (_openBlock(), _createElementBlock("div", _hoisted_123, [
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredLogs.value, (item) => {
                return _openBlock(), _createElementBlock("div", {
                  key: item.id,
                  class: _normalizeClass(["mv-log-item", `mv-log-item--${logStatusColor(item.status)}`])
                }, [
                  _createElementVNode("div", _hoisted_124, [
                    _createVNode(_component_VChip, {
                      size: "x-small",
                      variant: "tonal",
                      color: logStatusColor(item.status),
                      class: "flex-shrink-0"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(_toDisplayString(logStatusLabel(item.status)), 1)
                      ]),
                      _: 2
                    }, 1032, ["color"]),
                    _createElementVNode("span", _hoisted_125, _toDisplayString(logCategoryLabel(item.category)), 1),
                    _createElementVNode("span", {
                      class: "mv-log-item__time mv-tabular",
                      title: item.time
                    }, _toDisplayString(formatLogTime(item.time)), 9, _hoisted_126),
                    _createElementVNode("button", {
                      type: "button",
                      class: "mv-log-item__copy",
                      title: "复制日志",
                      onClick: ($event) => copyLogDetail(item)
                    }, [
                      _createVNode(_component_VIcon, {
                        icon: "mdi-content-copy",
                        size: "13"
                      })
                    ], 8, _hoisted_127)
                  ]),
                  _createElementVNode("div", _hoisted_128, _toDisplayString(item.summary), 1),
                  item.detail ? (_openBlock(), _createElementBlock("div", _hoisted_129, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(parseLogDetail(item.detail), (seg, sIdx) => {
                      return _openBlock(), _createElementBlock(_Fragment, { key: sIdx }, [
                        seg.kind === "transfer" ? (_openBlock(), _createElementBlock("div", _hoisted_130, [
                          _createElementVNode("div", _hoisted_131, [
                            _cache[90] || (_cache[90] = _createElementVNode("span", { class: "mv-log-tag" }, "源", -1)),
                            _createElementVNode("span", _hoisted_132, _toDisplayString(seg.value), 1)
                          ]),
                          _createElementVNode("div", _hoisted_133, [
                            _cache[91] || (_cache[91] = _createElementVNode("span", { class: "mv-log-tag mv-log-tag--dest" }, "至", -1)),
                            _createElementVNode("span", _hoisted_134, _toDisplayString(seg.extra), 1)
                          ])
                        ])) : seg.kind === "kv" ? (_openBlock(), _createElementBlock("div", _hoisted_135, [
                          _createElementVNode("span", _hoisted_136, _toDisplayString(seg.label), 1),
                          _createElementVNode("span", {
                            class: _normalizeClass({ "mv-mono": seg.mono })
                          }, _toDisplayString(seg.value), 3)
                        ])) : (_openBlock(), _createElementBlock("div", {
                          key: 2,
                          class: _normalizeClass(["mv-log-text", { "mv-mono": seg.mono }])
                        }, _toDisplayString(seg.value), 3))
                      ], 64);
                    }), 128))
                  ])) : _createCommentVNode("", true)
                ], 2);
              }), 128))
            ]))
          ])) : _createCommentVNode("", true),
          inboxMounted.value ? _withDirectives((_openBlock(), _createElementBlock("div", _hoisted_137, [
            _createVNode(CloudInboxPanel, {
              ref_key: "inboxRef",
              ref: inboxRef,
              api: props.api,
              "plugin-id": props.pluginId,
              config: config.value,
              drives: drives.value,
              "path-pairs": allPathPairs.value,
              "guard-at-risk": Boolean(guardRisk.value.at_risk),
              active: activeTab.value === "cloud_inbox",
              onNotify: notify,
              onPickDir: _cache[29] || (_cache[29] = (p) => openDirPicker(p.mode, p.path, p.storage, p.title, p.onPicked)),
              onTriggerStrm: handleInboxTriggerStrm,
              onUpdated: _cache[30] || (_cache[30] = ($event) => loadOverview(true))
            }, null, 8, ["api", "plugin-id", "config", "drives", "path-pairs", "guard-at-risk", "active"])
          ], 512)), [
            [_vShow, activeTab.value === "cloud_inbox"]
          ]) : _createCommentVNode("", true)
        ], 64)),
        _createVNode(_component_VDialog, {
          modelValue: savePairDialog.value,
          "onUpdate:modelValue": _cache[34] || (_cache[34] = ($event) => savePairDialog.value = $event),
          "max-width": "440"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_138, [
                  _createElementVNode("div", _hoisted_139, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[92] || (_cache[92] = _createElementVNode("span", { class: "font-weight-semibold" }, "保存为常用路径对", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[31] || (_cache[31] = ($event) => savePairDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createVNode(_component_VTextField, {
                      modelValue: newPairName.value,
                      "onUpdate:modelValue": _cache[32] || (_cache[32] = ($event) => newPairName.value = $event),
                      label: "路径对别名",
                      placeholder: "全库 / 日番 / 电影",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": "auto"
                    }, null, 8, ["modelValue"]),
                    _createElementVNode("div", _hoisted_140, [
                      _createElementVNode("div", null, "云盘：" + _toDisplayString(quickForm.source_dir || "-"), 1),
                      _createElementVNode("div", _hoisted_141, "STRM：" + _toDisplayString(quickForm.target_dir || "-"), 1)
                    ]),
                    _createElementVNode("div", _hoisted_142, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[33] || (_cache[33] = ($event) => savePairDialog.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[93] || (_cache[93] = [
                          _createTextVNode("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode(_component_VBtn, {
                        size: "small",
                        color: "primary",
                        variant: "flat",
                        loading: savingPair.value,
                        onClick: saveCurrentPathPair
                      }, {
                        default: _withCtx(() => [..._cache[94] || (_cache[94] = [
                          _createTextVNode(" 保存 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"]),
        _createVNode(_component_VDialog, {
          modelValue: clearQueueConfirm.value,
          "onUpdate:modelValue": _cache[38] || (_cache[38] = ($event) => clearQueueConfirm.value = $event),
          "max-width": "420"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_143, [
                  _createElementVNode("div", _hoisted_144, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "warning"
                    }),
                    _cache[95] || (_cache[95] = _createElementVNode("span", { class: "font-weight-semibold" }, "确认清空监控排队队列", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[35] || (_cache[35] = ($event) => clearQueueConfirm.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _cache[98] || (_cache[98] = _createElementVNode("div", { class: "text-body-2" }, "确定清空 Muvyo 目录监控中等待上传的队列项吗？本地源文件不会被删除。", -1)),
                    _createElementVNode("div", _hoisted_145, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[36] || (_cache[36] = ($event) => clearQueueConfirm.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[96] || (_cache[96] = [
                          _createTextVNode("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode(_component_VBtn, {
                        size: "small",
                        color: "error",
                        variant: "flat",
                        loading: actionBusy.value.startsWith("queue_clear"),
                        onClick: _cache[37] || (_cache[37] = ($event) => runQueueAction("clear"))
                      }, {
                        default: _withCtx(() => [..._cache[97] || (_cache[97] = [
                          _createTextVNode(" 确认清空 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading"])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"]),
        _createVNode(_component_VDialog, {
          modelValue: settingsDialog.value,
          "onUpdate:modelValue": _cache[41] || (_cache[41] = ($event) => settingsDialog.value = $event),
          "max-width": "920",
          scrollable: ""
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_146, [
                  _createElementVNode("div", _hoisted_147, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-cog-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[99] || (_cache[99] = _createElementVNode("span", { class: "font-weight-semibold" }, "Muvyo 联动配置", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[39] || (_cache[39] = ($event) => settingsDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createVNode(Config, {
                      "initial-config": config.value,
                      api: props.api,
                      "plugin-id": props.pluginId,
                      drives: drives.value,
                      embedded: "",
                      onSave: handleSaveConfig,
                      onClose: _cache[40] || (_cache[40] = ($event) => settingsDialog.value = false)
                    }, null, 8, ["initial-config", "api", "plugin-id", "drives"])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["modelValue"]),
        _createVNode(MvDirPickerDialog, {
          modelValue: dirPicker.open,
          "onUpdate:modelValue": _cache[42] || (_cache[42] = ($event) => dirPicker.open = $event),
          api: props.api,
          "plugin-id": props.pluginId,
          mode: dirPicker.mode,
          "initial-path": dirPicker.path,
          "initial-storage": dirPicker.storage,
          drives: drives.value,
          title: dirPicker.title,
          onSelect: handleDirPicked
        }, null, 8, ["modelValue", "api", "plugin-id", "mode", "initial-path", "initial-storage", "drives", "title"]),
        _createVNode(_component_VSnackbar, {
          modelValue: snackbar.show,
          "onUpdate:modelValue": _cache[43] || (_cache[43] = ($event) => snackbar.show = $event),
          color: snackbar.color,
          timeout: 3e3
        }, {
          default: _withCtx(() => [
            _createTextVNode(_toDisplayString(snackbar.text), 1)
          ]),
          _: 1
        }, 8, ["modelValue", "color"])
      ]);
    };
  }
});

const AppPage = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-378e7fee"]]);

export { AppPage as default };
