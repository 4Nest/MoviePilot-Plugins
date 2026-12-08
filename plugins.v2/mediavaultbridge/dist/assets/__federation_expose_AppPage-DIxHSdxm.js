import { importShared } from './__federation_fn_import-JrT3xvdd.js';
import Config, { _ as _export_sfc, M as MvDirPickerDialog } from './__federation_expose_Config-Clat1L5A.js';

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

const {resolveComponent:_resolveComponent$1,createVNode:_createVNode$1,toDisplayString:_toDisplayString$1,openBlock:_openBlock$1,createElementBlock:_createElementBlock$1,createCommentVNode:_createCommentVNode$1,createTextVNode:_createTextVNode$1,normalizeClass:_normalizeClass$1,createElementVNode:_createElementVNode$1,unref:_unref$1,Fragment:_Fragment$1,withCtx:_withCtx$1,createBlock:_createBlock$1,withModifiers:_withModifiers$1,renderList:_renderList$1} = await importShared('vue');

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
const _hoisted_12$1 = { class: "mv-subtitle" };
const _hoisted_13$1 = { class: "d-flex align-center ga-2" };
const _hoisted_14$1 = {
  key: 0,
  class: "inbox-detect-bar mt-2"
};
const _hoisted_15$1 = { class: "text-caption text-medium-emphasis d-flex align-center ga-1" };
const _hoisted_16$1 = { class: "text-primary mv-mono" };
const _hoisted_17$1 = {
  key: 1,
  class: "inbox-detect-bar mt-2"
};
const _hoisted_18$1 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-tabular"
};
const _hoisted_19$1 = { class: "text-primary" };
const _hoisted_20$1 = {
  key: 1,
  class: "d-flex align-center ga-2"
};
const _hoisted_21$1 = {
  key: 0,
  class: "inbox-dir-pills mt-2"
};
const _hoisted_22$1 = ["onClick"];
const _hoisted_23$1 = { class: "mv-table-card" };
const _hoisted_24$1 = { class: "mv-table-head" };
const _hoisted_25$1 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_26$1 = { class: "mv-section-title" };
const _hoisted_27$1 = { class: "text-caption text-medium-emphasis ml-1 mv-tabular" };
const _hoisted_28$1 = { class: "inbox-filter-strip" };
const _hoisted_29$1 = ["onClick"];
const _hoisted_30$1 = { class: "d-flex align-center ga-2" };
const _hoisted_31$1 = {
  key: 0,
  class: "px-4 py-3 text-caption text-warning"
};
const _hoisted_32$1 = {
  key: 1,
  class: "mv-empty-box"
};
const _hoisted_33$1 = { class: "mv-desktop-only" };
const _hoisted_34$1 = { style: { "max-width": "460px" } };
const _hoisted_35$1 = ["title"];
const _hoisted_36$1 = { class: "text-caption text-medium-emphasis mv-mono text-truncate" };
const _hoisted_37$1 = { class: "text-no-wrap mv-tabular" };
const _hoisted_38$1 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_39$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_40$1 = { class: "text-no-wrap text-caption text-medium-emphasis mv-tabular" };
const _hoisted_41$1 = { class: "text-right text-no-wrap" };
const _hoisted_42$1 = { class: "mv-mobile-only pa-3" };
const _hoisted_43$1 = { class: "mv-list-group" };
const _hoisted_44$1 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_45$1 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_46$1 = { class: "d-flex align-center justify-space-between ga-2" };
const _hoisted_47$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_48$1 = { class: "d-flex align-center ga-1" };
const _hoisted_49$1 = {
  key: 0,
  class: "inbox-pager"
};
const _hoisted_50$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_51$1 = { class: "d-flex ga-1" };
const _hoisted_52$1 = { class: "mv-card mb-3" };
const _hoisted_53$1 = { class: "inbox-head" };
const _hoisted_54$1 = {
  key: 0,
  class: "inbox-dir-pills mt-2"
};
const _hoisted_55$1 = ["onClick"];
const _hoisted_56$1 = { class: "d-flex align-center justify-space-between flex-wrap ga-2 mt-3" };
const _hoisted_57$1 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_58$1 = {
  key: 1,
  class: "inbox-well mt-3"
};
const _hoisted_59$1 = { class: "d-flex align-center justify-space-between flex-wrap ga-2" };
const _hoisted_60$1 = { class: "font-weight-medium text-body-2" };
const _hoisted_61$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_62$1 = {
  key: 0,
  class: "inbox-browse-list mt-2"
};
const _hoisted_63$1 = ["onClick"];
const _hoisted_64$1 = { class: "text-body-2 text-truncate flex-grow-1" };
const _hoisted_65$1 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-tabular flex-shrink-0"
};
const _hoisted_66$1 = { class: "mv-table-card" };
const _hoisted_67$1 = { class: "mv-table-head" };
const _hoisted_68$1 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_69$1 = { class: "mv-desktop-only" };
const _hoisted_70$1 = { class: "text-no-wrap text-caption text-medium-emphasis mv-tabular" };
const _hoisted_71$1 = { class: "mv-mono text-caption" };
const _hoisted_72$1 = { class: "text-right text-no-wrap" };
const _hoisted_73$1 = { class: "mv-mobile-only pa-3" };
const _hoisted_74$1 = { class: "mv-list-group" };
const _hoisted_75$1 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_76$1 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_77$1 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_78$1 = { class: "d-flex align-center justify-space-between mt-1" };
const _hoisted_79$1 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_80$1 = { class: "d-flex ga-1" };
const _hoisted_81$1 = { class: "mv-dialog__header" };
const _hoisted_82$1 = { class: "d-flex align-center ga-2" };
const _hoisted_83$1 = { class: "text-body-2 mb-2" };
const _hoisted_84$1 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_85$1 = { class: "mv-dialog__header" };
const _hoisted_86$1 = { class: "d-flex align-center ga-2" };
const _hoisted_87$1 = {
  key: 0,
  class: "text-caption text-error mt-2"
};
const _hoisted_88$1 = { class: "d-flex justify-end ga-2 mt-4" };
const {computed: computed$1,onBeforeUnmount: onBeforeUnmount$1,onMounted: onMounted$1,reactive: reactive$1,ref: ref$1,watch: watch$1} = await importShared('vue');
const _sfc_main$1 = /* @__PURE__ */ _defineComponent$1({
  __name: "CloudInboxPanel",
  props: {
    api: {},
    pluginId: {},
    config: {},
    drives: {},
    pathPairs: {},
    guardAtRisk: { type: Boolean }
  },
  emits: ["notify", "pick-dir", "trigger-strm", "updated"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const subMode = ref$1("offline");
    const offlineLoading = ref$1(false);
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
    const neoTransferTargetLabel = computed$1(() => neoTransferTargetPath.value || "/media (按 MP 分类自动映射)");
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
    const taskCounts = computed$1(() => {
      let active = 0;
      let finished = 0;
      let failed = 0;
      for (const t of tasks.value) {
        if (isTaskFinished(t)) finished += 1;
        else if (isTaskFailed(t)) failed += 1;
        else active += 1;
      }
      return { total: tasks.value.length, active, finished, failed };
    });
    const filteredTasks = computed$1(() => {
      if (taskFilter.value === "all") return tasks.value;
      return tasks.value.filter((t) => {
        if (taskFilter.value === "finished") return isTaskFinished(t);
        if (taskFilter.value === "failed") return isTaskFailed(t);
        return !isTaskFinished(t) && !isTaskFailed(t);
      });
    });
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
      const hasActive = taskCounts.value.active > 0 && subMode.value === "offline";
      if (hasActive && !pollTimer) {
        pollTimer = setInterval(() => {
          loadOfflineOverview(true);
        }, 5e3);
      } else if (!hasActive && pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }
    watch$1(
      () => [taskCounts.value.active, subMode.value],
      () => syncOfflinePolling()
    );
    async function loadOfflineOverview(silent = false) {
      if (!props.api?.get) return;
      if (!silent) offlineLoading.value = true;
      try {
        const query = new URLSearchParams({ page: String(taskPage.value) });
        if (offlineStorage.value) query.set("storage", offlineStorage.value);
        const res = await props.api.get(`plugin/${props.pluginId}/offline/overview?${query.toString()}`);
        if (res?.success && res.data) {
          const d = res.data;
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
    async function loadShareRecords(silent = false) {
      if (!props.api?.get) return;
      if (!silent) shareLoading.value = true;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/share/records`);
        if (res?.success && res.data) {
          shareRecords.value = res.data.items || res.data.records || [];
        }
      } catch {
      } finally {
        if (!silent) shareLoading.value = false;
      }
    }
    function handleStorageSwitch(slug) {
      offlineStorage.value = slug;
      taskPage.value = 1;
      loadOfflineOverview(false);
    }
    function changePage(next) {
      if (next < 1 || next > taskPageCount.value || next === taskPage.value) return;
      taskPage.value = next;
      loadOfflineOverview(false);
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
          await loadOfflineOverview(true);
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
        emit("notify", "NEO 原生存储模式需先在插件配置中填写整理输出目录", "warning");
        return;
      }
      const key = task.info_hash || task.name || "";
      transferringHash.value = key;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/offline/transfer`, {
          info_hash: task.info_hash,
          name: task.name || "",
          file_id: task.file_id || "",
          pick_code: task.pick_code || "",
          del_path: task.del_path || "",
          wp_path: offlineForm.wp_path.trim(),
          storage: offlineStorage.value,
          target_path: neoTransferTargetPath.value
        });
        if (res?.success) {
          emit("notify", res.message || `已触发 NEO 云端整理至 ${neoTransferTargetLabel.value}`, "success");
          emit("updated");
        } else {
          emit("notify", res?.message || "NEO 云端整理失败", "warning");
        }
      } catch (err) {
        emit("notify", err?.message || "触发 NEO 云端整理异常", "error");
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
          await loadOfflineOverview(true);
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
          await loadOfflineOverview(true);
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
          await loadShareRecords(true);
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
          await loadShareRecords(true);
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
      if (mode === "share") {
        loadShareRecords(true);
      } else {
        loadOfflineOverview(true);
      }
    });
    __expose({
      refresh: () => Promise.all([loadOfflineOverview(true), loadShareRecords(true)]),
      setMode: (mode) => {
        subMode.value = mode;
      }
    });
    onMounted$1(() => {
      loadOfflineOverview(false);
      loadShareRecords(true);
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
      const _component_VSelect = _resolveComponent$1("VSelect");
      const _component_VTextarea = _resolveComponent$1("VTextarea");
      const _component_VBtn = _resolveComponent$1("VBtn");
      const _component_VTextField = _resolveComponent$1("VTextField");
      const _component_VCol = _resolveComponent$1("VCol");
      const _component_VSwitch = _resolveComponent$1("VSwitch");
      const _component_VRow = _resolveComponent$1("VRow");
      const _component_VProgressCircular = _resolveComponent$1("VProgressCircular");
      const _component_VTable = _resolveComponent$1("VTable");
      const _component_VCheckboxBtn = _resolveComponent$1("VCheckboxBtn");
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
              _cache[27] || (_cache[27] = _createTextVNode$1(" 离线下载 ", -1)),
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
              _cache[28] || (_cache[28] = _createTextVNode$1(" 分享转存 ", -1))
            ], 10, _hoisted_6$1)
          ]),
          _createElementVNode$1("div", _hoisted_7$1, [
            subMode.value === "offline" && !isBtRoute.value && quota.value.count ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
              _cache[29] || (_cache[29] = _createElementVNode$1("span", { class: "inbox-quota-label" }, "115 离线余量", -1)),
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
                _cache[30] || (_cache[30] = _createTextVNode$1(" CloudGuard 风控中 ", -1))
              ]),
              _: 1
            })) : _createCommentVNode$1("", true)
          ])
        ]),
        subMode.value === "offline" ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
          _createElementVNode$1("div", _hoisted_10$1, [
            _createElementVNode$1("div", _hoisted_11$1, [
              _createElementVNode$1("div", null, [
                _cache[31] || (_cache[31] = _createElementVNode$1("div", { class: "mv-section-title" }, "提交离线下载任务", -1)),
                _createElementVNode$1("div", _hoisted_12$1, _toDisplayString$1(isBtRoute.value ? "支持磁力链接，由 MediaVault BT 下载后自动上传云盘" : "支持磁力、电驴、HTTP/FTP，可直接粘贴整段资源帖"), 1)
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
                  variant: "tonal",
                  color: "primary"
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
              placeholder: isBtRoute.value ? "粘贴磁力链接，每行一条：magnet:?xt=urn:btih:..." : "粘贴 magnet:? / ed2k:// / http(s):// 链接（每行一条或直接粘贴整段介绍文本）"
            }, null, 8, ["modelValue", "placeholder"]),
            neoTransferAutoEnabled.value ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_14$1, [
              _createElementVNode$1("span", _hoisted_15$1, [
                _createVNode$1(_component_VIcon, {
                  icon: "mdi-folder-move-outline",
                  size: "14",
                  color: "primary"
                }),
                _cache[32] || (_cache[32] = _createTextVNode$1(" 自动联动：离线完成 → NEO 115 识别整理至 ", -1)),
                _createElementVNode$1("strong", _hoisted_16$1, _toDisplayString$1(neoTransferTargetLabel.value), 1),
                _cache[33] || (_cache[33] = _createTextVNode$1(" → 自动生成 STRM ", -1))
              ])
            ])) : _createCommentVNode$1("", true),
            detectedLinks.value.total > 0 || detectedLinks.value.shareUrl ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_17$1, [
              detectedLinks.value.total > 0 ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_18$1, [
                _cache[34] || (_cache[34] = _createTextVNode$1(" 已识别 ", -1)),
                _createElementVNode$1("strong", _hoisted_19$1, _toDisplayString$1(detectedLinks.value.total), 1),
                _cache[35] || (_cache[35] = _createTextVNode$1(" 条离线链接 ", -1)),
                detectedLinks.value.magnet ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                  _createTextVNode$1(" · 磁力 " + _toDisplayString$1(detectedLinks.value.magnet), 1)
                ], 64)) : _createCommentVNode$1("", true),
                detectedLinks.value.ed2k ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
                  _createTextVNode$1(" · 电驴 " + _toDisplayString$1(detectedLinks.value.ed2k), 1)
                ], 64)) : _createCommentVNode$1("", true),
                detectedLinks.value.direct ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 2 }, [
                  _createTextVNode$1(" · 直链 " + _toDisplayString$1(detectedLinks.value.direct), 1)
                ], 64)) : _createCommentVNode$1("", true)
              ])) : _createCommentVNode$1("", true),
              detectedLinks.value.shareUrl ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_20$1, [
                _cache[37] || (_cache[37] = _createElementVNode$1("span", { class: "text-caption text-warning" }, "检测到 115 分享链接，应使用分享转存", -1)),
                _createVNode$1(_component_VBtn, {
                  size: "x-small",
                  variant: "tonal",
                  color: "warning",
                  onClick: switchToShareWithLink
                }, {
                  default: _withCtx$1(() => [..._cache[36] || (_cache[36] = [
                    _createTextVNode$1(" 转到分享转存 ", -1)
                  ])]),
                  _: 1
                })
              ])) : _createCommentVNode$1("", true)
            ])) : _createCommentVNode$1("", true),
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
                      label: "保存到云盘目录（留空使用 MediaVault 默认离线路径）",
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
                    quickCloudDirs.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_21$1, [
                      _cache[38] || (_cache[38] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis mr-1" }, "快捷目录:", -1)),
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
                        ], 10, _hoisted_22$1);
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
                      default: _withCtx$1(() => [..._cache[39] || (_cache[39] = [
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
                      default: _withCtx$1(() => [..._cache[40] || (_cache[40] = [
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
          _createElementVNode$1("div", _hoisted_23$1, [
            _createElementVNode$1("div", _hoisted_24$1, [
              _createElementVNode$1("div", _hoisted_25$1, [
                _createElementVNode$1("div", _hoisted_26$1, [
                  _cache[41] || (_cache[41] = _createTextVNode$1(" 离线任务列表 ", -1)),
                  _createElementVNode$1("span", _hoisted_27$1, "(" + _toDisplayString$1(taskTotal.value) + ")", 1)
                ]),
                _createElementVNode$1("div", _hoisted_28$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1([
                    { key: "all", label: `全部 ${taskCounts.value.total}` },
                    { key: "active", label: `进行中 ${taskCounts.value.active}` },
                    { key: "finished", label: `已完成 ${taskCounts.value.finished}` },
                    { key: "failed", label: `失败 ${taskCounts.value.failed}` }
                  ], (opt) => {
                    return _openBlock$1(), _createElementBlock$1("button", {
                      key: opt.key,
                      type: "button",
                      class: _normalizeClass$1(["inbox-filter-pill mv-tabular", { "is-active": taskFilter.value === opt.key }]),
                      onClick: ($event) => taskFilter.value = opt.key
                    }, _toDisplayString$1(opt.label), 11, _hoisted_29$1);
                  }), 128))
                ])
              ]),
              _createElementVNode$1("div", _hoisted_30$1, [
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
                    _cache[42] || (_cache[42] = _createTextVNode$1(" 自动刷新 ", -1))
                  ]),
                  _: 1
                })) : _createCommentVNode$1("", true),
                _createVNode$1(_component_VBtn, {
                  size: "small",
                  variant: "text",
                  "prepend-icon": "mdi-refresh",
                  loading: offlineLoading.value,
                  onClick: _cache[7] || (_cache[7] = ($event) => loadOfflineOverview(false))
                }, {
                  default: _withCtx$1(() => [..._cache[43] || (_cache[43] = [
                    _createTextVNode$1(" 刷新 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"]),
                _createVNode$1(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-delete-sweep-outline",
                  disabled: !tasks.value.length,
                  onClick: _cache[8] || (_cache[8] = ($event) => clearDialog.open = true)
                }, {
                  default: _withCtx$1(() => [..._cache[44] || (_cache[44] = [
                    _createTextVNode$1(" 批量清理 ", -1)
                  ])]),
                  _: 1
                }, 8, ["disabled"])
              ])
            ]),
            offlineErrors.value.length && !tasks.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_31$1, _toDisplayString$1(offlineErrors.value.join("；")), 1)) : _createCommentVNode$1("", true),
            !filteredTasks.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_32$1, [
              _createVNode$1(_component_VIcon, {
                icon: "mdi-cloud-download-outline",
                size: "26"
              }),
              _createElementVNode$1("div", null, _toDisplayString$1(tasks.value.length ? "当前筛选条件下无匹配任务" : "暂无离线下载任务"), 1)
            ])) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 2 }, [
              _createElementVNode$1("div", _hoisted_33$1, [
                _createVNode$1(_component_VTable, { density: "comfortable" }, {
                  default: _withCtx$1(() => [
                    _cache[45] || (_cache[45] = _createElementVNode$1("thead", null, [
                      _createElementVNode$1("tr", null, [
                        _createElementVNode$1("th", null, "任务名称"),
                        _createElementVNode$1("th", { style: { "width": "110px" } }, "大小"),
                        _createElementVNode$1("th", { style: { "width": "180px" } }, "进度与状态"),
                        _createElementVNode$1("th", { style: { "width": "110px" } }, "提交时间"),
                        _createElementVNode$1("th", {
                          class: "text-right",
                          style: { "width": "100px" }
                        }, "操作")
                      ])
                    ], -1)),
                    _createElementVNode$1("tbody", null, [
                      (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(filteredTasks.value, (task) => {
                        return _openBlock$1(), _createElementBlock$1("tr", {
                          key: task.info_hash
                        }, [
                          _createElementVNode$1("td", _hoisted_34$1, [
                            _createElementVNode$1("div", {
                              class: "font-weight-medium text-truncate",
                              title: task.name || task.info_hash
                            }, _toDisplayString$1(task.name || task.info_hash), 9, _hoisted_35$1),
                            _createElementVNode$1("div", _hoisted_36$1, _toDisplayString$1(task.info_hash), 1)
                          ]),
                          _createElementVNode$1("td", _hoisted_37$1, _toDisplayString$1(task.size ? _unref$1(formatBytes)(task.size) : "-"), 1),
                          _createElementVNode$1("td", null, [
                            _createElementVNode$1("div", _hoisted_38$1, [
                              _createVNode$1(_component_VChip, {
                                size: "x-small",
                                variant: "tonal",
                                color: taskStatusMeta(task).color
                              }, {
                                default: _withCtx$1(() => [
                                  _createTextVNode$1(_toDisplayString$1(taskStatusMeta(task).label), 1)
                                ]),
                                _: 2
                              }, 1032, ["color"]),
                              _createElementVNode$1("span", _hoisted_39$1, [
                                _createTextVNode$1(_toDisplayString$1(taskPercent(task)) + "% ", 1),
                                _unref$1(formatSpeed)(task.rateDownload) ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                                  _createTextVNode$1(" · " + _toDisplayString$1(_unref$1(formatSpeed)(task.rateDownload)), 1)
                                ], 64)) : _createCommentVNode$1("", true)
                              ])
                            ]),
                            _createVNode$1(_component_VProgressLinear, {
                              "model-value": taskPercent(task),
                              color: taskStatusMeta(task).color,
                              height: "4",
                              rounded: ""
                            }, null, 8, ["model-value", "color"])
                          ]),
                          _createElementVNode$1("td", _hoisted_40$1, _toDisplayString$1(_unref$1(formatTimeShort)(task.add_time)), 1),
                          _createElementVNode$1("td", _hoisted_41$1, [
                            isTaskFinished(task) ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 0,
                              icon: "mdi-folder-move-outline",
                              size: "x-small",
                              variant: "text",
                              color: "primary",
                              loading: transferringHash.value === (task.info_hash || task.name || ""),
                              title: `使用 NEO 识别整理至 ${neoTransferTargetLabel.value}`,
                              onClick: ($event) => triggerNeoTransfer(task)
                            }, null, 8, ["loading", "title", "onClick"])) : _createCommentVNode$1("", true),
                            task.url ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 1,
                              icon: "mdi-content-copy",
                              size: "x-small",
                              variant: "text",
                              title: "复制离线链接",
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
                        ]);
                      }), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode$1("div", _hoisted_42$1, [
                _createElementVNode$1("div", _hoisted_43$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(filteredTasks.value, (task) => {
                    return _openBlock$1(), _createElementBlock$1("div", {
                      key: task.info_hash,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode$1("div", _hoisted_44$1, [
                        _createElementVNode$1("span", _hoisted_45$1, _toDisplayString$1(task.name || task.info_hash), 1),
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
                      _createVNode$1(_component_VProgressLinear, {
                        "model-value": taskPercent(task),
                        color: taskStatusMeta(task).color,
                        height: "4",
                        rounded: "",
                        class: "my-2"
                      }, null, 8, ["model-value", "color"]),
                      _createElementVNode$1("div", _hoisted_46$1, [
                        _createElementVNode$1("span", _hoisted_47$1, _toDisplayString$1(task.size ? _unref$1(formatBytes)(task.size) : "-") + " · " + _toDisplayString$1(taskPercent(task)) + "% · " + _toDisplayString$1(_unref$1(formatTimeShort)(task.add_time)), 1),
                        _createElementVNode$1("div", _hoisted_48$1, [
                          isTaskFinished(task) ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                            key: 0,
                            icon: "mdi-folder-move-outline",
                            size: "x-small",
                            variant: "text",
                            color: "primary",
                            loading: transferringHash.value === (task.info_hash || task.name || ""),
                            onClick: ($event) => triggerNeoTransfer(task)
                          }, null, 8, ["loading", "onClick"])) : _createCommentVNode$1("", true),
                          task.url ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                            key: 1,
                            icon: "mdi-content-copy",
                            size: "x-small",
                            variant: "text",
                            onClick: ($event) => copyText(task.url)
                          }, null, 8, ["onClick"])) : _createCommentVNode$1("", true),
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
              taskPageCount.value > 1 ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_49$1, [
                _createElementVNode$1("span", _hoisted_50$1, " 第 " + _toDisplayString$1(taskPage.value) + " / " + _toDisplayString$1(taskPageCount.value) + " 页 · 共 " + _toDisplayString$1(taskTotal.value) + " 条 ", 1),
                _createElementVNode$1("div", _hoisted_51$1, [
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-chevron-left",
                    size: "x-small",
                    variant: "tonal",
                    disabled: taskPage.value <= 1 || offlineLoading.value,
                    onClick: _cache[9] || (_cache[9] = ($event) => changePage(taskPage.value - 1))
                  }, null, 8, ["disabled"]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-chevron-right",
                    size: "x-small",
                    variant: "tonal",
                    disabled: taskPage.value >= taskPageCount.value || offlineLoading.value,
                    onClick: _cache[10] || (_cache[10] = ($event) => changePage(taskPage.value + 1))
                  }, null, 8, ["disabled"])
                ])
              ])) : _createCommentVNode$1("", true)
            ], 64))
          ])
        ], 64)) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
          _createElementVNode$1("div", _hoisted_52$1, [
            _createElementVNode$1("div", _hoisted_53$1, [
              _cache[46] || (_cache[46] = _createElementVNode$1("div", null, [
                _createElementVNode$1("div", { class: "mv-section-title" }, "115 分享链接转存"),
                _createElementVNode$1("div", { class: "mv-subtitle" }, "解析预览后可勾选部分文件或整链转存，也支持消息通道自动转存")
              ], -1)),
              shareStorageOptions.value.length > 1 ? (_openBlock$1(), _createBlock$1(_component_VSelect, {
                key: 0,
                modelValue: shareForm.storage,
                "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => shareForm.storage = $event),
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
                      "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => shareForm.share_url = $event),
                      label: "115 分享链接",
                      placeholder: "https://115cdn.com/s/...",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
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
                      "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => shareForm.receive_code = $event),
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
                      "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => shareForm.target_path = $event),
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
                          onClick: _cache[14] || (_cache[14] = _withModifiers$1(($event) => emit("pick-dir", {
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
            quickCloudDirs.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_54$1, [
              _cache[47] || (_cache[47] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis mr-1" }, "快捷目录:", -1)),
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
                ], 10, _hoisted_55$1);
              }), 128))
            ])) : _createCommentVNode$1("", true),
            _createElementVNode$1("div", _hoisted_56$1, [
              _createVNode$1(_component_VSwitch, {
                modelValue: shareForm.trigger_strm_after,
                "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => shareForm.trigger_strm_after = $event),
                label: "转存后自动增量生成 STRM",
                color: "primary",
                density: "compact",
                "hide-details": ""
              }, null, 8, ["modelValue"]),
              _createElementVNode$1("div", _hoisted_57$1, [
                _createVNode$1(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-magnify",
                  loading: shareForm.parsing || shareForm.browsing,
                  onClick: parseAndBrowseShare
                }, {
                  default: _withCtx$1(() => [..._cache[48] || (_cache[48] = [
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
            shareForm.parsed ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_58$1, [
              _createElementVNode$1("div", _hoisted_59$1, [
                _createElementVNode$1("div", _hoisted_60$1, _toDisplayString$1(shareForm.parsed.title || shareForm.parsed.share_title || shareForm.parsed.share_code || "已解析"), 1),
                _createElementVNode$1("span", _hoisted_61$1, [
                  _createTextVNode$1(" 文件数 " + _toDisplayString$1(shareForm.parsed.count ?? shareForm.parsed.file_count ?? shareForm.browseItems.length) + " ", 1),
                  shareForm.selectedFileIds.length ? (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 0 }, [
                    _createTextVNode$1(" · 已勾选 " + _toDisplayString$1(shareForm.selectedFileIds.length) + " 项 ", 1)
                  ], 64)) : _createCommentVNode$1("", true)
                ])
              ]),
              shareForm.browseItems.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_62$1, [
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
                      onClick: _cache[17] || (_cache[17] = _withModifiers$1(() => {
                      }, ["stop"])),
                      "onUpdate:modelValue": ($event) => toggleBrowseSelect(browseItemId(item))
                    }, null, 8, ["model-value", "onUpdate:modelValue"]),
                    _createVNode$1(_component_VIcon, {
                      icon: item.is_dir || !item.s && !item.size ? "mdi-folder-outline" : "mdi-file-outline",
                      size: "16",
                      class: "flex-shrink-0 text-medium-emphasis"
                    }, null, 8, ["icon"]),
                    _createElementVNode$1("span", _hoisted_64$1, _toDisplayString$1(browseItemName(item)), 1),
                    item.s || item.size ? (_openBlock$1(), _createElementBlock$1("span", _hoisted_65$1, _toDisplayString$1(_unref$1(formatBytes)(item.s || item.size)), 1)) : _createCommentVNode$1("", true)
                  ], 8, _hoisted_63$1);
                }), 128))
              ])) : _createCommentVNode$1("", true)
            ])) : _createCommentVNode$1("", true)
          ]),
          _createElementVNode$1("div", _hoisted_66$1, [
            _createElementVNode$1("div", _hoisted_67$1, [
              _cache[50] || (_cache[50] = _createElementVNode$1("div", { class: "mv-section-title" }, "最近转存记录", -1)),
              _createVNode$1(_component_VBtn, {
                size: "small",
                variant: "text",
                "prepend-icon": "mdi-refresh",
                loading: shareLoading.value,
                onClick: _cache[18] || (_cache[18] = ($event) => loadShareRecords(false))
              }, {
                default: _withCtx$1(() => [..._cache[49] || (_cache[49] = [
                  _createTextVNode$1(" 刷新 ", -1)
                ])]),
                _: 1
              }, 8, ["loading"])
            ]),
            !shareRecords.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_68$1, [
              _createVNode$1(_component_VIcon, {
                icon: "mdi-link-variant",
                size: "26"
              }),
              _cache[51] || (_cache[51] = _createElementVNode$1("div", null, "暂无分享转存记录", -1))
            ])) : (_openBlock$1(), _createElementBlock$1(_Fragment$1, { key: 1 }, [
              _createElementVNode$1("div", _hoisted_69$1, [
                _createVNode$1(_component_VTable, { density: "comfortable" }, {
                  default: _withCtx$1(() => [
                    _cache[53] || (_cache[53] = _createElementVNode$1("thead", null, [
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
                          _createElementVNode$1("td", _hoisted_70$1, _toDisplayString$1(_unref$1(formatTimeShort)(rec.created_at)), 1),
                          _createElementVNode$1("td", null, _toDisplayString$1(rec.title || rec.share_title || rec.share_code || rec.share_url || "-"), 1),
                          _createElementVNode$1("td", _hoisted_71$1, _toDisplayString$1(rec.target_path || "-"), 1),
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
                          _createElementVNode$1("td", _hoisted_72$1, [
                            rec.target_path ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              class: "mr-1",
                              onClick: ($event) => triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)
                            }, {
                              default: _withCtx$1(() => [..._cache[52] || (_cache[52] = [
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
              _createElementVNode$1("div", _hoisted_73$1, [
                _createElementVNode$1("div", _hoisted_74$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(shareRecords.value, (rec, idx) => {
                    return _openBlock$1(), _createElementBlock$1("div", {
                      key: rec.id || idx,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode$1("div", _hoisted_75$1, [
                        _createElementVNode$1("span", _hoisted_76$1, _toDisplayString$1(rec.title || rec.share_title || rec.share_code || rec.share_url), 1),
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
                      _createElementVNode$1("div", _hoisted_77$1, _toDisplayString$1(rec.target_path || "-"), 1),
                      _createElementVNode$1("div", _hoisted_78$1, [
                        _createElementVNode$1("span", _hoisted_79$1, _toDisplayString$1(_unref$1(formatTimeShort)(rec.created_at)), 1),
                        _createElementVNode$1("div", _hoisted_80$1, [
                          rec.target_path ? (_openBlock$1(), _createBlock$1(_component_VBtn, {
                            key: 0,
                            size: "x-small",
                            variant: "tonal",
                            color: "primary",
                            onClick: ($event) => triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)
                          }, {
                            default: _withCtx$1(() => [..._cache[54] || (_cache[54] = [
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
          "onUpdate:modelValue": _cache[22] || (_cache[22] = ($event) => deleteDialog.open = $event),
          "max-width": "430"
        }, {
          default: _withCtx$1(() => [
            _createVNode$1(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx$1(() => [
                _createElementVNode$1("div", _hoisted_81$1, [
                  _createElementVNode$1("div", _hoisted_82$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: "mdi-delete-outline",
                      size: "18",
                      color: "error"
                    }),
                    _cache[55] || (_cache[55] = _createElementVNode$1("span", { class: "font-weight-semibold" }, "删除离线任务", -1))
                  ]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[19] || (_cache[19] = ($event) => deleteDialog.open = false)
                  })
                ]),
                _createVNode$1(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx$1(() => [
                    _createElementVNode$1("div", _hoisted_83$1, [
                      _cache[56] || (_cache[56] = _createTextVNode$1(" 确定删除离线任务 ", -1)),
                      _createElementVNode$1("strong", null, _toDisplayString$1(deleteDialog.task?.name || deleteDialog.task?.info_hash), 1),
                      _cache[57] || (_cache[57] = _createTextVNode$1(" 吗？ ", -1))
                    ]),
                    !isPan123.value ? (_openBlock$1(), _createBlock$1(_component_VSwitch, {
                      key: 0,
                      modelValue: deleteDialog.delSource,
                      "onUpdate:modelValue": _cache[20] || (_cache[20] = ($event) => deleteDialog.delSource = $event),
                      label: "同时删除已下载的云盘/本地源文件",
                      color: "error",
                      density: "compact",
                      "hide-details": ""
                    }, null, 8, ["modelValue"])) : _createCommentVNode$1("", true),
                    _createElementVNode$1("div", _hoisted_84$1, [
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[21] || (_cache[21] = ($event) => deleteDialog.open = false)
                      }, {
                        default: _withCtx$1(() => [..._cache[58] || (_cache[58] = [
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
                        default: _withCtx$1(() => [..._cache[59] || (_cache[59] = [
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
          modelValue: clearDialog.open,
          "onUpdate:modelValue": _cache[26] || (_cache[26] = ($event) => clearDialog.open = $event),
          "max-width": "430"
        }, {
          default: _withCtx$1(() => [
            _createVNode$1(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx$1(() => [
                _createElementVNode$1("div", _hoisted_85$1, [
                  _createElementVNode$1("div", _hoisted_86$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: "mdi-delete-sweep-outline",
                      size: "18",
                      color: "warning"
                    }),
                    _cache[60] || (_cache[60] = _createElementVNode$1("span", { class: "font-weight-semibold" }, "批量清理离线任务", -1))
                  ]),
                  _createVNode$1(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[23] || (_cache[23] = ($event) => clearDialog.open = false)
                  })
                ]),
                _createVNode$1(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx$1(() => [
                    _createVNode$1(_component_VSelect, {
                      modelValue: clearDialog.flag,
                      "onUpdate:modelValue": _cache[24] || (_cache[24] = ($event) => clearDialog.flag = $event),
                      items: clearFlagOptions.value,
                      "item-title": "title",
                      "item-value": "value",
                      label: "选择清理范围",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": ""
                    }, null, 8, ["modelValue", "items"]),
                    clearDialog.flag === 4 || clearDialog.flag === 5 ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_87$1, " 注意：该选项会同步删除对应已下载的源文件，请谨慎确认。 ")) : _createCommentVNode$1("", true),
                    _createElementVNode$1("div", _hoisted_88$1, [
                      _createVNode$1(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[25] || (_cache[25] = ($event) => clearDialog.open = false)
                      }, {
                        default: _withCtx$1(() => [..._cache[61] || (_cache[61] = [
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
                        default: _withCtx$1(() => [..._cache[62] || (_cache[62] = [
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

const CloudInboxPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-e1e87cb3"]]);

const {defineComponent:_defineComponent} = await importShared('vue');

const {resolveComponent:_resolveComponent,createVNode:_createVNode,createElementVNode:_createElementVNode,toDisplayString:_toDisplayString,createTextVNode:_createTextVNode,withCtx:_withCtx,openBlock:_openBlock,createBlock:_createBlock,createCommentVNode:_createCommentVNode,createElementBlock:_createElementBlock,normalizeClass:_normalizeClass,renderList:_renderList,Fragment:_Fragment,unref:_unref,withModifiers:_withModifiers} = await importShared('vue');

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
  class: "mv-pill__badge mv-pill__badge--warn"
};
const _hoisted_19 = ["aria-selected"];
const _hoisted_20 = {
  key: 0,
  class: "mv-card mv-running-banner mb-3"
};
const _hoisted_21 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_22 = { class: "d-flex align-center ga-2" };
const _hoisted_23 = { class: "text-body-2 font-weight-medium" };
const _hoisted_24 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_25 = { class: "mv-stat-card__head" };
const _hoisted_26 = { class: "mv-icon-badge mv-icon-badge--sm" };
const _hoisted_27 = { class: "mv-card__value mv-tabular" };
const _hoisted_28 = { class: "mv-card__meta mv-tabular" };
const _hoisted_29 = { class: "mv-stat-card__head" };
const _hoisted_30 = { class: "mv-card__value mv-tabular" };
const _hoisted_31 = { class: "mv-card__unit" };
const _hoisted_32 = { class: "mv-card__meta mv-tabular" };
const _hoisted_33 = { class: "mv-stat-card__head" };
const _hoisted_34 = { class: "mv-icon-badge mv-icon-badge--sm mv-icon-badge--info" };
const _hoisted_35 = { class: "mv-card__value mv-tabular" };
const _hoisted_36 = { class: "mv-card__meta mv-tabular" };
const _hoisted_37 = { class: "mv-stat-card__head" };
const _hoisted_38 = { class: "mv-card__meta mv-tabular" };
const _hoisted_39 = { class: "mv-card mt-3" };
const _hoisted_40 = { class: "mv-ops-head" };
const _hoisted_41 = {
  key: 0,
  class: "mv-pair-strip mt-3"
};
const _hoisted_42 = ["onClick"];
const _hoisted_43 = { class: "mv-pair-chip__top" };
const _hoisted_44 = { class: "mv-pair-chip__name" };
const _hoisted_45 = {
  key: 0,
  class: "mv-pair-chip__tag"
};
const _hoisted_46 = ["onClick"];
const _hoisted_47 = { class: "mv-pair-chip__path mv-mono" };
const _hoisted_48 = { class: "mv-tile-grid mt-3" };
const _hoisted_49 = ["disabled"];
const _hoisted_50 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_51 = { class: "mv-tile__body" };
const _hoisted_52 = { class: "mv-tile__title" };
const _hoisted_53 = ["disabled"];
const _hoisted_54 = { class: "mv-tile__icon mv-icon-badge mv-icon-badge--info" };
const _hoisted_55 = { class: "mv-tile__body" };
const _hoisted_56 = { class: "mv-tile__title" };
const _hoisted_57 = ["disabled"];
const _hoisted_58 = { class: "mv-tile__icon mv-icon-badge mv-icon-badge--warning" };
const _hoisted_59 = { class: "mv-tile__body" };
const _hoisted_60 = { class: "mv-tile__title" };
const _hoisted_61 = ["disabled"];
const _hoisted_62 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_63 = { class: "mv-tile__body" };
const _hoisted_64 = { class: "mv-tile__title" };
const _hoisted_65 = { class: "mv-tile__desc" };
const _hoisted_66 = { class: "mv-ops-head" };
const _hoisted_67 = { class: "d-flex align-center ga-2 min-w-0" };
const _hoisted_68 = { class: "min-w-0" };
const _hoisted_69 = { class: "mv-section-title" };
const _hoisted_70 = { class: "mv-subtitle mv-tabular" };
const _hoisted_71 = { class: "d-flex align-center ga-2 flex-wrap" };
const _hoisted_72 = {
  key: 0,
  class: "mv-well mt-3"
};
const _hoisted_73 = {
  key: 0,
  class: "d-flex justify-center py-3"
};
const _hoisted_74 = {
  key: 1,
  class: "text-caption text-medium-emphasis text-center py-2"
};
const _hoisted_75 = {
  key: 2,
  class: "mv-list-group"
};
const _hoisted_76 = { class: "d-flex align-center justify-space-between ga-2" };
const _hoisted_77 = { class: "text-body-2 font-weight-medium" };
const _hoisted_78 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_79 = {
  key: 0,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_80 = { class: "mv-table-card mb-3" };
const _hoisted_81 = { class: "mv-table-head" };
const _hoisted_82 = { class: "mv-section-title" };
const _hoisted_83 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_84 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_85 = { class: "mv-desktop-only" };
const _hoisted_86 = { class: "font-weight-medium" };
const _hoisted_87 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_88 = { class: "text-no-wrap" };
const _hoisted_89 = { class: "text-right text-no-wrap" };
const _hoisted_90 = { class: "mv-mobile-only pa-3" };
const _hoisted_91 = { class: "mv-list-group" };
const _hoisted_92 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_93 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_94 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_95 = { class: "d-flex ga-2 justify-end" };
const _hoisted_96 = { class: "mv-table-card" };
const _hoisted_97 = { class: "mv-table-head" };
const _hoisted_98 = { class: "mv-subtitle" };
const _hoisted_99 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_100 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_101 = { class: "mv-desktop-only" };
const _hoisted_102 = { class: "text-no-wrap mv-tabular" };
const _hoisted_103 = { class: "font-weight-medium" };
const _hoisted_104 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_105 = { class: "text-no-wrap" };
const _hoisted_106 = { class: "mv-err-cell" };
const _hoisted_107 = { class: "text-no-wrap mv-tabular" };
const _hoisted_108 = { class: "text-right text-no-wrap" };
const _hoisted_109 = { class: "mv-mobile-only pa-3" };
const _hoisted_110 = { class: "mv-list-group" };
const _hoisted_111 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_112 = { class: "font-weight-medium text-body-2 text-truncate min-w-0" };
const _hoisted_113 = { class: "text-caption text-error mb-1" };
const _hoisted_114 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_115 = { class: "d-flex align-center justify-space-between" };
const _hoisted_116 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_117 = { class: "d-flex ga-1" };
const _hoisted_118 = {
  key: 0,
  class: "mv-table-card mb-3"
};
const _hoisted_119 = { class: "mv-table-head" };
const _hoisted_120 = { class: "mv-section-title" };
const _hoisted_121 = { class: "pa-3" };
const _hoisted_122 = { class: "mv-list-group" };
const _hoisted_123 = { class: "min-w-0 flex-grow-1" };
const _hoisted_124 = { class: "font-weight-medium text-body-2" };
const _hoisted_125 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-mono mt-1"
};
const _hoisted_126 = { class: "d-flex align-center ga-1 flex-shrink-0" };
const _hoisted_127 = { class: "mv-table-card mb-3" };
const _hoisted_128 = { class: "mv-table-head" };
const _hoisted_129 = { class: "mv-section-title" };
const _hoisted_130 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_131 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_132 = {
  key: 1,
  class: "pa-3"
};
const _hoisted_133 = { class: "mv-list-group" };
const _hoisted_134 = { class: "d-flex align-start ga-2 min-w-0 flex-grow-1" };
const _hoisted_135 = { class: "min-w-0 flex-grow-1" };
const _hoisted_136 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_137 = { class: "font-weight-medium text-body-2" };
const _hoisted_138 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_139 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-mono mt-1"
};
const _hoisted_140 = {
  key: 1,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_141 = { class: "d-flex align-center ga-1 flex-shrink-0" };
const _hoisted_142 = { class: "mv-table-card mb-3" };
const _hoisted_143 = { class: "mv-table-head" };
const _hoisted_144 = { class: "mv-section-title" };
const _hoisted_145 = { class: "mv-subtitle" };
const _hoisted_146 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_147 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_148 = {
  key: 1,
  class: "pa-3"
};
const _hoisted_149 = { class: "mv-list-group" };
const _hoisted_150 = { class: "d-flex align-start ga-2 min-w-0 flex-grow-1" };
const _hoisted_151 = { class: "min-w-0 flex-grow-1" };
const _hoisted_152 = { class: "text-body-2 font-weight-medium mv-mono" };
const _hoisted_153 = { class: "text-caption text-medium-emphasis" };
const _hoisted_154 = {
  key: 0,
  class: "mv-mono ml-2"
};
const _hoisted_155 = {
  key: 0,
  class: "text-caption text-medium-emphasis text-center pt-2"
};
const _hoisted_156 = { class: "mv-table-card" };
const _hoisted_157 = { class: "mv-table-head" };
const _hoisted_158 = { class: "mv-section-title" };
const _hoisted_159 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_160 = {
  key: 1,
  class: "pa-3"
};
const _hoisted_161 = { class: "mv-list-group" };
const _hoisted_162 = { class: "min-w-0 flex-grow-1" };
const _hoisted_163 = { class: "d-flex align-center ga-2" };
const _hoisted_164 = { class: "font-weight-medium text-body-2" };
const _hoisted_165 = { class: "text-caption text-medium-emphasis mv-mono mt-1" };
const _hoisted_166 = {
  key: 5,
  class: "mv-table-card"
};
const _hoisted_167 = { class: "mv-table-head" };
const _hoisted_168 = { class: "d-flex flex-wrap ga-2 align-center" };
const _hoisted_169 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_170 = { class: "mv-desktop-only" };
const _hoisted_171 = { class: "text-no-wrap mv-tabular" };
const _hoisted_172 = { class: "text-no-wrap" };
const _hoisted_173 = { class: "text-no-wrap" };
const _hoisted_174 = { class: "mv-err-cell" };
const _hoisted_175 = { class: "mv-mobile-only pa-3" };
const _hoisted_176 = { class: "mv-list-group" };
const _hoisted_177 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_178 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_179 = { class: "text-body-2 font-weight-medium" };
const _hoisted_180 = {
  key: 0,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_181 = { class: "mv-dialog__header" };
const _hoisted_182 = { class: "d-flex align-center ga-2" };
const _hoisted_183 = { class: "mv-well mt-3 text-caption text-medium-emphasis mv-mono" };
const _hoisted_184 = { class: "mt-1" };
const _hoisted_185 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_186 = { class: "mv-dialog__header" };
const _hoisted_187 = { class: "d-flex align-center ga-2" };
const _hoisted_188 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_189 = { class: "mv-dialog__header" };
const _hoisted_190 = { class: "d-flex align-center ga-2" };
const _hoisted_191 = { class: "text-body-2" };
const _hoisted_192 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_193 = { class: "mv-dialog__header" };
const _hoisted_194 = { class: "d-flex align-center ga-2" };
const {computed,inject,onBeforeUnmount,onMounted,reactive,ref,watch} = await importShared('vue');
const _sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "AppPage",
  props: {
    api: { type: Object, default: () => ({}) },
    pluginId: { type: String, default: "MediaVaultBridge" },
    navKey: { type: String, default: "main" }
  },
  emits: ["action", "switch", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const hostToast = inject("moviepilot:toast", null);
    const activeTab = ref("overview");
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
    const cleanupStatus = ref({});
    const playHealthItems = ref([]);
    const auditIssues = ref([]);
    const deleteConfirms = ref([]);
    const selectedCleanupIds = ref([]);
    const selectedPlayHealthKeys = ref([]);
    const cleanupConfirmDialog = ref(false);
    const logs = ref([]);
    const logKeyword = ref("");
    const logCategory = ref("all");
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
    const invalidCleanupItems = computed(() => {
      const raw = cleanupStatus.value?.invalid_items;
      return Array.isArray(raw) ? raw : [];
    });
    const strmHealthBadgeCount = computed(() => {
      const ph = Number(overview.value?.play_health_summary?.total ?? playHealthItems.value.length ?? 0);
      const inv = Number(
        cleanupStatus.value?.invalid_count ?? overview.value?.cleanup_scan_status?.invalid_count ?? invalidCleanupItems.value.length ?? 0
      );
      const audit = Number(overview.value?.audit_unresolved_count ?? auditIssues.value.length ?? 0);
      const delCnt = Number(overview.value?.delete_confirms_count ?? deleteConfirms.value.length ?? 0);
      return ph + inv + audit + delCnt;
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
      const cl = cleanupStatus.value?.running ? cleanupStatus.value : overview.value?.cleanup_scan_status;
      if (cl?.running) {
        const p = Number(cl.progress || 0);
        jobs.push({
          key: "cleanup_scan",
          title: "失效 STRM 清理扫描中",
          detail: `已扫描 ${formatNumber(cl.scanned ?? cl.total_scanned)} / ${formatNumber(cl.total)} · 发现失效 ${formatNumber(cl.invalid_count ?? cl.invalid)}`,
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
    const filteredLogs = computed(() => {
      const kw = logKeyword.value.trim().toLowerCase();
      return logs.value.filter((item) => {
        if (logCategory.value !== "all" && item.category !== logCategory.value) return false;
        if (!kw) return true;
        return String(item.summary || "").toLowerCase().includes(kw) || String(item.detail || "").toLowerCase().includes(kw) || String(item.category || "").toLowerCase().includes(kw);
      });
    });
    let pollTimer = null;
    function syncPolling() {
      const needPoll = runningJobs.value.length > 0 || activeUploads.value.length > 0;
      if (needPoll && !pollTimer) {
        pollTimer = setInterval(async () => {
          await loadOverview(true);
          if (activeTab.value === "strm_health") {
            await loadStrmHealth(true);
          } else if (activeTab.value === "upload_guard") {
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
      if (tab === "upload_guard") {
        Promise.all([loadQueue(true), loadFailedUploads(true)]);
      } else if (tab === "strm_health") {
        loadStrmHealth(true);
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
          if (res.data.cleanup_scan_status) {
            cleanupStatus.value = res.data.cleanup_scan_status;
          }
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
        if (!silent) notify(err?.message || "加载 MediaVault 概览失败", "error");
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
    async function loadStrmHealth(silent = false) {
      if (!props.api?.get || !isConfigured.value) return;
      if (!silent) loading.value = true;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/strm/health`);
        if (res?.success && res.data) {
          cleanupStatus.value = res.data.cleanup || {};
          playHealthItems.value = Array.isArray(res.data.play_health?.items) ? res.data.play_health.items : [];
          auditIssues.value = Array.isArray(res.data.audit_issues) ? res.data.audit_issues : [];
          deleteConfirms.value = Array.isArray(res.data.delete_confirms) ? res.data.delete_confirms : [];
          if (res.data.strm_gen_status) {
            overview.value = { ...overview.value, strm_gen_status: res.data.strm_gen_status };
          }
          syncPolling();
        }
      } catch (err) {
        if (!silent) notify(err?.message || "获取 STRM 体检数据失败", "error");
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
    async function handleDeleteConfirm(item, action) {
      actionBusy.value = `del_confirm_${action}_${item.token}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/webhook/delete-confirm`, {
          token: item.token,
          file_id: item.file_id || "",
          action
        });
        if (res?.success) {
          notify(res.message || "操作已执行", "success");
          await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "处理失败", "error");
        }
      } catch (err) {
        notify(err?.message || "请求异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function refreshAll() {
      await loadOverview(false);
      if (!isConfigured.value) return;
      const tasks = [loadQueue(true), loadFailedUploads(true), loadStrmHealth(true), loadLogs()];
      if (inboxRef.value) tasks.push(inboxRef.value.refresh());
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
    function cleanupItemKey(item, idx) {
      return String(item.id ?? item.strm_path ?? idx);
    }
    function toggleAllCleanup() {
      if (selectedCleanupIds.value.length === invalidCleanupItems.value.length) {
        selectedCleanupIds.value = [];
      } else {
        selectedCleanupIds.value = invalidCleanupItems.value.map((it, idx) => cleanupItemKey(it, idx));
      }
    }
    async function executeSelectedCleanup() {
      const chosen = invalidCleanupItems.value.filter(
        (it, idx) => selectedCleanupIds.value.includes(cleanupItemKey(it, idx))
      );
      if (!chosen.length) {
        notify("请先勾选需要清理的失效 STRM 项", "warning");
        return;
      }
      actionBusy.value = "cleanup_execute";
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/strm/cleanup/execute`, { items: chosen });
        if (res?.success) {
          notify(res.message || "已提交清理任务", "success");
          cleanupConfirmDialog.value = false;
          selectedCleanupIds.value = [];
          await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "执行清理失败", "error");
        }
      } catch (err) {
        notify(err?.message || "执行清理异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    function toggleAllPlayHealth() {
      if (selectedPlayHealthKeys.value.length === playHealthItems.value.length) {
        selectedPlayHealthKeys.value = [];
      } else {
        selectedPlayHealthKeys.value = playHealthItems.value.map((it) => it.key);
      }
    }
    async function runPlayHealthAction(keys, action) {
      if (!keys.length) {
        notify("请先选择至少一条播放异常项", "warning");
        return;
      }
      actionBusy.value = `ph_${action}_${keys.length === 1 ? keys[0] : "batch"}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/strm/play-health/action`, { keys, action });
        if (res?.success) {
          notify(res.message || "操作成功", "success");
          selectedPlayHealthKeys.value = selectedPlayHealthKeys.value.filter((k) => !keys.includes(k));
          await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "操作失败", "error");
        }
      } catch (err) {
        notify(err?.message || "操作请求异常", "error");
      } finally {
        actionBusy.value = "";
      }
    }
    async function resolveAuditIssue(id) {
      actionBusy.value = `audit_${id}`;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/strm/audit/resolve`, { id });
        if (res?.success) {
          notify("审计问题已标记为已解决", "success");
          await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()]);
        } else {
          notify(res?.message || "标记失败", "error");
        }
      } catch (err) {
        notify(err?.message || "标记异常", "error");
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
          if (action === "cleanup_scan" || action === "strm_audit_scan") {
            await loadStrmHealth(true);
          }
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
        transfer_hook: "入库联动",
        webhook_delete: "删片确认",
        delete_hook: "删片确认",
        strm_cleanup: "STRM清理",
        strm_health: "STRM体检",
        strm_audit: "STRM审计",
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
      const _component_VCheckboxBtn = _resolveComponent("VCheckboxBtn");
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
                _cache[52] || (_cache[52] = _createElementVNode("span", { class: "text-truncate" }, "MediaVault 联动管家", -1)),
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
                    _cache[51] || (_cache[51] = _createTextVNode(" 风控告警 ", -1))
                  ]),
                  _: 1
                })) : _createCommentVNode("", true)
              ]),
              _cache[53] || (_cache[53] = _createElementVNode("div", { class: "mv-subtitle" }, "115 离线转存 · 上传护盾 · STRM 运维", -1))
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
              default: _withCtx(() => [..._cache[54] || (_cache[54] = [
                _createTextVNode(" 打开 MV ", -1)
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
              default: _withCtx(() => [..._cache[55] || (_cache[55] = [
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
              default: _withCtx(() => [..._cache[56] || (_cache[56] = [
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
            _cache[58] || (_cache[58] = _createElementVNode("div", { class: "mv-section-title" }, "尚未连接 MediaVault 实例", -1)),
            _cache[59] || (_cache[59] = _createElementVNode("div", {
              class: "mv-subtitle text-center",
              style: { "max-width": "400px" }
            }, " 填入 MediaVault 服务地址与 API Key 后即可启用离线下载、上传护盾与 STRM 联动。 ", -1)),
            _createVNode(_component_VBtn, {
              size: "small",
              color: "primary",
              variant: "flat",
              "prepend-icon": "mdi-cog-outline",
              class: "mt-2",
              onClick: _cache[1] || (_cache[1] = ($event) => settingsDialog.value = true)
            }, {
              default: _withCtx(() => [..._cache[57] || (_cache[57] = [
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
              _cache[60] || (_cache[60] = _createTextVNode(" 总览与运维 ", -1))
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
              _cache[61] || (_cache[61] = _createTextVNode(" 离线与转存 ", -1)),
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
              _cache[62] || (_cache[62] = _createTextVNode(" 上传与护盾 ", -1)),
              queueBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_16, _toDisplayString(queueBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_15),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "strm_health",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "strm_health" }]),
              onClick: _cache[5] || (_cache[5] = ($event) => activeTab.value = "strm_health")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-pulse",
                size: "15"
              }),
              _cache[63] || (_cache[63] = _createTextVNode(" STRM 体检 ", -1)),
              strmHealthBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_18, _toDisplayString(strmHealthBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_17),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "logs",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "logs" }]),
              onClick: _cache[6] || (_cache[6] = ($event) => activeTab.value = "logs")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-history",
                size: "15"
              }),
              _cache[64] || (_cache[64] = _createTextVNode(" 联动日志 ", -1))
            ], 10, _hoisted_19)
          ]),
          runningJobs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_20, [
            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(runningJobs.value, (job) => {
              return _openBlock(), _createElementBlock("div", {
                key: job.key,
                class: "mv-running-row"
              }, [
                _createElementVNode("div", _hoisted_21, [
                  _createElementVNode("div", _hoisted_22, [
                    _createVNode(_component_VProgressCircular, {
                      indeterminate: "",
                      size: "14",
                      width: "2",
                      color: "primary"
                    }),
                    _createElementVNode("span", _hoisted_23, _toDisplayString(job.title), 1)
                  ]),
                  _createElementVNode("span", _hoisted_24, _toDisplayString(job.detail), 1)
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
                      onClick: _cache[7] || (_cache[7] = ($event) => activeTab.value = "upload_guard")
                    }, [
                      _createElementVNode("div", _hoisted_25, [
                        _cache[65] || (_cache[65] = _createElementVNode("span", { class: "mv-card__label" }, "今日 115 上传", -1)),
                        _createElementVNode("span", _hoisted_26, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-cloud-upload",
                            size: "14"
                          })
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_27, _toDisplayString(_unref(formatNumber)(todayUpload.value.count)), 1),
                      _createElementVNode("div", _hoisted_28, " 秒传 " + _toDisplayString(_unref(formatNumber)(todayUpload.value.instant_count)) + " · " + _toDisplayString(_unref(formatBytes)(todayUpload.value.bytes)), 1)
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
                      onClick: _cache[8] || (_cache[8] = ($event) => activeTab.value = "cloud_inbox")
                    }, [
                      _createElementVNode("div", _hoisted_29, [
                        _cache[66] || (_cache[66] = _createElementVNode("span", { class: "mv-card__label" }, "115 空间与配额", -1)),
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
                      _createElementVNode("div", _hoisted_30, [
                        _createTextVNode(_toDisplayString(drivesSummary.value.space_used || primaryDrive.value?.space_used || "-") + " ", 1),
                        _createElementVNode("span", _hoisted_31, "/ " + _toDisplayString(drivesSummary.value.space_total || primaryDrive.value?.space_total || "-"), 1)
                      ]),
                      driveUsagePercent.value > 0 ? (_openBlock(), _createBlock(_component_VProgressLinear, {
                        key: 0,
                        "model-value": driveUsagePercent.value,
                        color: guardRisk.value.at_risk ? "warning" : "primary",
                        height: "4",
                        rounded: "",
                        class: "mt-2 mb-1"
                      }, null, 8, ["model-value", "color"])) : _createCommentVNode("", true),
                      _createElementVNode("div", _hoisted_32, [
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
                    _createElementVNode("div", {
                      class: "mv-card mv-stat-card mv-stat-card--clickable",
                      onClick: _cache[9] || (_cache[9] = ($event) => activeTab.value = "strm_health")
                    }, [
                      _createElementVNode("div", _hoisted_33, [
                        _cache[67] || (_cache[67] = _createElementVNode("span", { class: "mv-card__label" }, "STRM 索引与健康", -1)),
                        _createElementVNode("span", _hoisted_34, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-pulse",
                            size: "14"
                          })
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_35, _toDisplayString(_unref(formatNumber)(strmStats.value.total)), 1),
                      _createElementVNode("div", _hoisted_36, [
                        _cache[68] || (_cache[68] = _createTextVNode(" 播放异常 ", -1)),
                        _createElementVNode("strong", {
                          class: _normalizeClass((overview.value.play_health_summary?.total || 0) > 0 ? "text-warning" : "text-success")
                        }, _toDisplayString(overview.value.play_health_summary?.total ?? 0), 3),
                        _createTextVNode(" · 待清失效 " + _toDisplayString(cleanupStatus.value.invalid_count ?? 0), 1)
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
                    _createElementVNode("div", {
                      class: "mv-card mv-stat-card mv-stat-card--clickable",
                      onClick: _cache[10] || (_cache[10] = ($event) => activeTab.value = "upload_guard")
                    }, [
                      _createElementVNode("div", _hoisted_37, [
                        _cache[69] || (_cache[69] = _createElementVNode("span", { class: "mv-card__label" }, "队列与离线任务", -1)),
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
                        _cache[70] || (_cache[70] = _createElementVNode("span", { class: "mv-card__unit" }, "失败上传", -1))
                      ], 2),
                      _createElementVNode("div", _hoisted_38, " 排队 " + _toDisplayString(monitorStatus.value.queued ?? queueCounts.queued) + " · 离线进行中 " + _toDisplayString(offlineSummary.value.active ?? 0), 1)
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            _createElementVNode("div", _hoisted_39, [
              _createElementVNode("div", _hoisted_40, [
                _cache[72] || (_cache[72] = _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "mv-section-title" }, "目录级快捷运维"),
                  _createElementVNode("div", { class: "mv-subtitle" }, "自动同步 MediaVault 启用规则，点选即可执行增量运维")
                ], -1)),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  color: "primary",
                  "prepend-icon": "mdi-plus",
                  onClick: openSavePairDialog
                }, {
                  default: _withCtx(() => [..._cache[71] || (_cache[71] = [
                    _createTextVNode(" 存为常用 ", -1)
                  ])]),
                  _: 1
                })
              ]),
              allPathPairs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_41, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(allPathPairs.value, (pair) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: pair.id,
                    class: _normalizeClass(["mv-pair-chip", { "is-active": selectedPairId.value === pair.id }]),
                    onClick: ($event) => selectPathPair(pair)
                  }, [
                    _createElementVNode("div", _hoisted_43, [
                      _createVNode(_component_VIcon, {
                        icon: "mdi-folder-outline",
                        size: "15"
                      }),
                      _createElementVNode("span", _hoisted_44, _toDisplayString(pair.name), 1),
                      pair.auto ? (_openBlock(), _createElementBlock("span", _hoisted_45, "MV")) : (_openBlock(), _createElementBlock("button", {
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
                      ], 8, _hoisted_46))
                    ]),
                    _createElementVNode("div", _hoisted_47, _toDisplayString(pair.source_dir || "-") + " → " + _toDisplayString(pair.target_dir || "默认 STRM"), 1)
                  ], 10, _hoisted_42);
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
                          _cache[12] || (_cache[12] = ($event) => quickForm.source_dir = $event),
                          _cache[13] || (_cache[13] = ($event) => selectedPairId.value = "")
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
                            onClick: _cache[11] || (_cache[11] = _withModifiers(($event) => openDirPicker("cloud", quickForm.source_dir || "/", quickForm.storage, "选择 115 云盘源目录", (res) => {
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
                          _cache[15] || (_cache[15] = ($event) => quickForm.target_dir = $event),
                          _cache[16] || (_cache[16] = ($event) => selectedPairId.value = "")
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
                            onClick: _cache[14] || (_cache[14] = _withModifiers(($event) => openDirPicker("local", quickForm.target_dir || "/", quickForm.storage, "选择 STRM 目标目录", (res) => {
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
              _createElementVNode("div", _hoisted_48, [
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "strm_generate",
                  onClick: _cache[17] || (_cache[17] = ($event) => triggerAction("strm_generate", {
                    source_dir: quickForm.source_dir,
                    target_dir: quickForm.target_dir,
                    storage: quickForm.storage
                  }))
                }, [
                  _createElementVNode("div", _hoisted_50, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-sync-outline",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_51, [
                    _createElementVNode("div", _hoisted_52, _toDisplayString(actionBusy.value === "strm_generate" ? "启动中..." : "增量生成 STRM"), 1),
                    _cache[73] || (_cache[73] = _createElementVNode("div", { class: "mv-tile__desc" }, "按所选目录增量生成并跟踪进度", -1))
                  ])
                ], 8, _hoisted_49),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "scrape",
                  onClick: _cache[18] || (_cache[18] = ($event) => triggerAction("scrape", { target_dir: quickForm.target_dir || quickForm.source_dir }))
                }, [
                  _createElementVNode("div", _hoisted_54, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-auto-fix",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_55, [
                    _createElementVNode("div", _hoisted_56, _toDisplayString(actionBusy.value === "scrape" ? "刮削中..." : "目录刮削"), 1),
                    _cache[74] || (_cache[74] = _createElementVNode("div", { class: "mv-tile__desc" }, "补齐 STRM 目录元数据与图片", -1))
                  ])
                ], 8, _hoisted_53),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "cleanup_scan",
                  onClick: _cache[19] || (_cache[19] = ($event) => triggerAction("cleanup_scan", {
                    source_dir: quickForm.source_dir,
                    target_dir: quickForm.target_dir,
                    storage: quickForm.storage
                  }))
                }, [
                  _createElementVNode("div", _hoisted_58, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-broom",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_59, [
                    _createElementVNode("div", _hoisted_60, _toDisplayString(actionBusy.value === "cleanup_scan" ? "扫描中..." : "失效 STRM 扫描"), 1),
                    _cache[75] || (_cache[75] = _createElementVNode("div", { class: "mv-tile__desc" }, "扫描后在「STRM 体检」复核清理", -1))
                  ])
                ], 8, _hoisted_57),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "orphan_scan",
                  onClick: _cache[20] || (_cache[20] = ($event) => triggerAction("orphan_scan", { source_dir: quickForm.source_dir, storage: quickForm.storage }))
                }, [
                  _createElementVNode("div", _hoisted_62, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-database",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_63, [
                    _createElementVNode("div", _hoisted_64, _toDisplayString(actionBusy.value === "orphan_scan" ? "扫描中..." : "孤立索引扫描"), 1),
                    _createElementVNode("div", _hoisted_65, _toDisplayString(orphanStatus.value.message && orphanStatus.value.stage !== "idle" ? orphanStatus.value.message : "排查云盘目录中的孤立索引"), 1)
                  ])
                ], 8, _hoisted_61)
              ])
            ])
          ], 64)) : activeTab.value === "cloud_inbox" ? (_openBlock(), _createBlock(CloudInboxPanel, {
            key: 2,
            ref_key: "inboxRef",
            ref: inboxRef,
            api: props.api,
            "plugin-id": props.pluginId,
            config: config.value,
            drives: drives.value,
            "path-pairs": allPathPairs.value,
            "guard-at-risk": Boolean(guardRisk.value.at_risk),
            onNotify: notify,
            onPickDir: _cache[21] || (_cache[21] = (p) => openDirPicker(p.mode, p.path, p.storage, p.title, p.onPicked)),
            onTriggerStrm: handleInboxTriggerStrm,
            onUpdated: _cache[22] || (_cache[22] = ($event) => loadOverview(true))
          }, null, 8, ["api", "plugin-id", "config", "drives", "path-pairs", "guard-at-risk"])) : activeTab.value === "upload_guard" ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
            _createElementVNode("div", {
              class: _normalizeClass(["mv-card mb-3", { "mv-card--danger": guardRisk.value.at_risk }])
            }, [
              _createElementVNode("div", _hoisted_66, [
                _createElementVNode("div", _hoisted_67, [
                  _createElementVNode("span", {
                    class: _normalizeClass(["mv-icon-badge mv-icon-badge--sm", guardRisk.value.at_risk ? "mv-icon-badge--error" : "mv-icon-badge--success"])
                  }, [
                    _createVNode(_component_VIcon, {
                      icon: guardRisk.value.at_risk ? "mdi-shield-alert-outline" : "mdi-shield-check",
                      size: "15"
                    }, null, 8, ["icon"])
                  ], 2),
                  _createElementVNode("div", _hoisted_68, [
                    _createElementVNode("div", _hoisted_69, _toDisplayString(guardRisk.value.at_risk ? "CloudGuard 风控熔断中，自动重试已暂停" : "CloudGuard 风控护盾正常"), 1),
                    _createElementVNode("div", _hoisted_70, [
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
                _createElementVNode("div", _hoisted_71, [
                  guardRisk.value.at_risk || primaryGuardDrive.value?.breaker_active ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "x-small",
                    variant: "flat",
                    color: "warning",
                    "prepend-icon": "mdi-restore",
                    loading: actionBusy.value.startsWith("resume_"),
                    onClick: _cache[23] || (_cache[23] = ($event) => resumeCloudGuard(primaryGuardDrive.value?.slug))
                  }, {
                    default: _withCtx(() => [..._cache[76] || (_cache[76] = [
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
                    default: _withCtx(() => [..._cache[77] || (_cache[77] = [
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
              guardEventsOpen.value ? (_openBlock(), _createElementBlock("div", _hoisted_72, [
                guardEventsLoading.value ? (_openBlock(), _createElementBlock("div", _hoisted_73, [
                  _createVNode(_component_VProgressCircular, {
                    indeterminate: "",
                    size: "18",
                    width: "2",
                    color: "primary"
                  })
                ])) : !guardEvents.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_74, " 近期无风控或限流事件 ")) : (_openBlock(), _createElementBlock("div", _hoisted_75, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(guardEvents.value.slice(0, 15), (ev, idx) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: ev.id || idx,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode("div", _hoisted_76, [
                        _createElementVNode("span", _hoisted_77, _toDisplayString(ev.message || ev.event_type || "风控事件"), 1),
                        _createElementVNode("span", _hoisted_78, _toDisplayString(_unref(formatTimeShort)(ev.time || ev.created_at)), 1)
                      ]),
                      ev.detail ? (_openBlock(), _createElementBlock("div", _hoisted_79, _toDisplayString(ev.detail), 1)) : _createCommentVNode("", true)
                    ]);
                  }), 128))
                ]))
              ])) : _createCommentVNode("", true)
            ], 2),
            _createElementVNode("div", _hoisted_80, [
              _createElementVNode("div", _hoisted_81, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_82, [
                    _cache[78] || (_cache[78] = _createTextVNode(" 实时监控上传队列 ", -1)),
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
                  _cache[79] || (_cache[79] = _createElementVNode("div", { class: "mv-subtitle" }, "等待稳定中的文件可跳过延迟立即上传", -1))
                ]),
                _createElementVNode("div", _hoisted_83, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "text",
                    "prepend-icon": "mdi-refresh",
                    onClick: _cache[24] || (_cache[24] = ($event) => loadQueue(false))
                  }, {
                    default: _withCtx(() => [..._cache[80] || (_cache[80] = [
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
                    onClick: _cache[25] || (_cache[25] = ($event) => clearQueueConfirm.value = true)
                  }, {
                    default: _withCtx(() => [..._cache[81] || (_cache[81] = [
                      _createTextVNode(" 清空队列 ", -1)
                    ])]),
                    _: 1
                  })) : _createCommentVNode("", true)
                ])
              ]),
              !queueItems.value.length && !activeUploads.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_84, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle-outline",
                  size: "26",
                  color: "success"
                }),
                _cache[82] || (_cache[82] = _createElementVNode("div", null, "当前没有排队等待上传的文件", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_85, [
                  _createVNode(_component_VTable, { density: "comfortable" }, {
                    default: _withCtx(() => [
                      _cache[85] || (_cache[85] = _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", null, "文件 / 路径"),
                          _createElementVNode("th", null, "状态"),
                          _createElementVNode("th", { class: "text-right" }, "操作")
                        ])
                      ], -1)),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(queueItems.value, (item, idx) => {
                          return _openBlock(), _createElementBlock("tr", {
                            key: String(item.id ?? item.file_path ?? idx)
                          }, [
                            _createElementVNode("td", null, [
                              _createElementVNode("div", _hoisted_86, _toDisplayString(item.file_name || item.file_path || "-"), 1),
                              _createElementVNode("div", _hoisted_87, _toDisplayString(item.file_path || item.dest_path || ""), 1)
                            ]),
                            _createElementVNode("td", _hoisted_88, [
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
                            _createElementVNode("td", _hoisted_89, [
                              item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                                key: 0,
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                "prepend-icon": "mdi-play",
                                loading: actionBusy.value === `queue_skip_delay_${item.file_path}`,
                                onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                              }, {
                                default: _withCtx(() => [..._cache[83] || (_cache[83] = [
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
                                default: _withCtx(() => [..._cache[84] || (_cache[84] = [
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
                _createElementVNode("div", _hoisted_90, [
                  _createElementVNode("div", _hoisted_91, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(queueItems.value, (item, idx) => {
                      return _openBlock(), _createElementBlock("div", {
                        key: String(item.id ?? item.file_path ?? idx),
                        class: "mv-list-row"
                      }, [
                        _createElementVNode("div", _hoisted_92, [
                          _createElementVNode("span", _hoisted_93, _toDisplayString(item.file_name || item.file_path), 1),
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
                        _createElementVNode("div", _hoisted_94, _toDisplayString(item.file_path || item.dest_path), 1),
                        _createElementVNode("div", _hoisted_95, [
                          item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                            key: 0,
                            size: "x-small",
                            variant: "tonal",
                            color: "primary",
                            onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                          }, {
                            default: _withCtx(() => [..._cache[86] || (_cache[86] = [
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
                            default: _withCtx(() => [..._cache[87] || (_cache[87] = [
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
            _createElementVNode("div", _hoisted_96, [
              _createElementVNode("div", _hoisted_97, [
                _createElementVNode("div", null, [
                  _cache[88] || (_cache[88] = _createElementVNode("div", { class: "mv-section-title" }, "115 上传失败重试队列", -1)),
                  _createElementVNode("div", _hoisted_98, " 可重试 " + _toDisplayString(retryableEvents.value.length) + " · 需人工核对 " + _toDisplayString(manualConfirmEvents.value.length), 1)
                ]),
                _createElementVNode("div", _hoisted_99, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-broom",
                    loading: actionBusy.value === "clear_115_attempts",
                    onClick: _cache[26] || (_cache[26] = ($event) => triggerAction("clear_115_attempts"))
                  }, {
                    default: _withCtx(() => [..._cache[89] || (_cache[89] = [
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
                    onClick: _cache[27] || (_cache[27] = ($event) => retryAllSafe(true))
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 清锁并批量重传 (" + _toDisplayString(retryableEvents.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["loading", "disabled"])
                ])
              ]),
              !failedEvents.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_100, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle",
                  size: "28",
                  color: "success"
                }),
                _cache[90] || (_cache[90] = _createElementVNode("div", null, "当前没有失败的 115 上传任务", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_101, [
                  _createVNode(_component_VTable, { density: "comfortable" }, {
                    default: _withCtx(() => [
                      _cache[93] || (_cache[93] = _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", null, "ID"),
                          _createElementVNode("th", null, "文件名 / 目标路径"),
                          _createElementVNode("th", null, "分类"),
                          _createElementVNode("th", null, "失败原因"),
                          _createElementVNode("th", null, "次数"),
                          _createElementVNode("th", { class: "text-right" }, "操作")
                        ])
                      ], -1)),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(failedEvents.value, (ev) => {
                          return _openBlock(), _createElementBlock("tr", {
                            key: ev.id
                          }, [
                            _createElementVNode("td", _hoisted_102, "#" + _toDisplayString(ev.id), 1),
                            _createElementVNode("td", null, [
                              _createElementVNode("div", _hoisted_103, _toDisplayString(ev.file_name || "-"), 1),
                              _createElementVNode("div", _hoisted_104, _toDisplayString(ev.dest_path || ev.file_path), 1)
                            ]),
                            _createElementVNode("td", _hoisted_105, [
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
                            _createElementVNode("td", _hoisted_106, _toDisplayString(ev.error || ev.message || "-"), 1),
                            _createElementVNode("td", _hoisted_107, _toDisplayString(ev.auto_attempts), 1),
                            _createElementVNode("td", _hoisted_108, [
                              _createVNode(_component_VBtn, {
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                loading: actionBusy.value === `retry_${ev.id}`,
                                onClick: ($event) => retrySingle(ev, true, true)
                              }, {
                                default: _withCtx(() => [..._cache[91] || (_cache[91] = [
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
                                default: _withCtx(() => [..._cache[92] || (_cache[92] = [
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
                _createElementVNode("div", _hoisted_109, [
                  _createElementVNode("div", _hoisted_110, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(failedEvents.value, (ev) => {
                      return _openBlock(), _createElementBlock("div", {
                        key: ev.id,
                        class: "mv-list-row"
                      }, [
                        _createElementVNode("div", _hoisted_111, [
                          _createElementVNode("span", _hoisted_112, "#" + _toDisplayString(ev.id) + " " + _toDisplayString(ev.file_name || "-"), 1),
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
                        _createElementVNode("div", _hoisted_113, _toDisplayString(ev.error || ev.message || "-"), 1),
                        _createElementVNode("div", _hoisted_114, _toDisplayString(ev.dest_path || ev.file_path), 1),
                        _createElementVNode("div", _hoisted_115, [
                          _createElementVNode("span", _hoisted_116, "自动重试 " + _toDisplayString(ev.auto_attempts) + " 次", 1),
                          _createElementVNode("div", _hoisted_117, [
                            _createVNode(_component_VBtn, {
                              size: "x-small",
                              variant: "text",
                              onClick: ($event) => retrySingle(ev, false, false)
                            }, {
                              default: _withCtx(() => [..._cache[94] || (_cache[94] = [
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
                              default: _withCtx(() => [..._cache[95] || (_cache[95] = [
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
          ], 64)) : activeTab.value === "strm_health" ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
            deleteConfirms.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_118, [
              _createElementVNode("div", _hoisted_119, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_120, [
                    _cache[96] || (_cache[96] = _createTextVNode(" Emby 待确认删片 ", -1)),
                    _createVNode(_component_VChip, {
                      size: "x-small",
                      variant: "tonal",
                      color: "error",
                      class: "ml-1"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(_toDisplayString(deleteConfirms.value.length), 1)
                      ]),
                      _: 1
                    })
                  ]),
                  _cache[97] || (_cache[97] = _createElementVNode("div", { class: "mv-subtitle" }, "来自 MediaVault Webhook 的删片二次确认队列", -1))
                ])
              ]),
              _createElementVNode("div", _hoisted_121, [
                _createElementVNode("div", _hoisted_122, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(deleteConfirms.value, (item) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: item.token,
                      class: "mv-health-row"
                    }, [
                      _createElementVNode("div", _hoisted_123, [
                        _createElementVNode("div", _hoisted_124, _toDisplayString(item.title || item.name || item.path || item.token), 1),
                        item.cloud_path || item.path ? (_openBlock(), _createElementBlock("div", _hoisted_125, _toDisplayString(item.cloud_path || item.path), 1)) : _createCommentVNode("", true)
                      ]),
                      _createElementVNode("div", _hoisted_126, [
                        _createVNode(_component_VBtn, {
                          size: "x-small",
                          variant: "tonal",
                          color: "error",
                          loading: actionBusy.value === `del_confirm_confirm_${item.token}`,
                          onClick: ($event) => handleDeleteConfirm(item, "confirm")
                        }, {
                          default: _withCtx(() => [..._cache[98] || (_cache[98] = [
                            _createTextVNode(" 确认删片 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading", "onClick"]),
                        _createVNode(_component_VBtn, {
                          size: "x-small",
                          variant: "text",
                          loading: actionBusy.value === `del_confirm_reject_${item.token}`,
                          onClick: ($event) => handleDeleteConfirm(item, "reject")
                        }, {
                          default: _withCtx(() => [..._cache[99] || (_cache[99] = [
                            _createTextVNode(" 拒绝 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading", "onClick"])
                      ])
                    ]);
                  }), 128))
                ])
              ])
            ])) : _createCommentVNode("", true),
            _createElementVNode("div", _hoisted_127, [
              _createElementVNode("div", _hoisted_128, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_129, [
                    _cache[100] || (_cache[100] = _createTextVNode(" STRM 播放健康异常（近 7 天） ", -1)),
                    playHealthItems.value.length ? (_openBlock(), _createBlock(_component_VChip, {
                      key: 0,
                      size: "x-small",
                      variant: "tonal",
                      color: "warning",
                      class: "ml-1"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(_toDisplayString(playHealthItems.value.length) + " 项 ", 1)
                      ]),
                      _: 1
                    })) : _createCommentVNode("", true)
                  ]),
                  _cache[101] || (_cache[101] = _createElementVNode("div", { class: "mv-subtitle" }, "播放失败或路径失效的 STRM，支持勾选一键重建", -1))
                ]),
                _createElementVNode("div", _hoisted_130, [
                  playHealthItems.value.length ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "small",
                    variant: "text",
                    onClick: toggleAllPlayHealth
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(_toDisplayString(selectedPlayHealthKeys.value.length === playHealthItems.value.length ? "取消全选" : "全选"), 1)
                    ]),
                    _: 1
                  })) : _createCommentVNode("", true),
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    disabled: !selectedPlayHealthKeys.value.length,
                    loading: actionBusy.value === "ph_ignore_batch",
                    onClick: _cache[28] || (_cache[28] = ($event) => runPlayHealthAction(selectedPlayHealthKeys.value, "ignore"))
                  }, {
                    default: _withCtx(() => [..._cache[102] || (_cache[102] = [
                      _createTextVNode(" 批量忽略 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["disabled", "loading"]),
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "flat",
                    color: "primary",
                    "prepend-icon": "mdi-restore",
                    disabled: !selectedPlayHealthKeys.value.length,
                    loading: actionBusy.value === "ph_regenerate_batch",
                    onClick: _cache[29] || (_cache[29] = ($event) => runPlayHealthAction(selectedPlayHealthKeys.value, "regenerate"))
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 批量重建 (" + _toDisplayString(selectedPlayHealthKeys.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["disabled", "loading"])
                ])
              ]),
              !playHealthItems.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_131, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle",
                  size: "28",
                  color: "success"
                }),
                _cache[103] || (_cache[103] = _createElementVNode("div", null, "近期无 STRM 播放健康异常", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_132, [
                _createElementVNode("div", _hoisted_133, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(playHealthItems.value, (item) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: item.key,
                      class: "mv-health-row"
                    }, [
                      _createElementVNode("div", _hoisted_134, [
                        _createVNode(_component_VCheckboxBtn, {
                          "model-value": selectedPlayHealthKeys.value.includes(item.key),
                          density: "compact",
                          color: "primary",
                          "onUpdate:modelValue": (val) => {
                            if (val) selectedPlayHealthKeys.value = [...selectedPlayHealthKeys.value, item.key];
                            else selectedPlayHealthKeys.value = selectedPlayHealthKeys.value.filter((k) => k !== item.key);
                          }
                        }, null, 8, ["model-value", "onUpdate:modelValue"]),
                        _createElementVNode("div", _hoisted_135, [
                          _createElementVNode("div", _hoisted_136, [
                            _createElementVNode("span", _hoisted_137, _toDisplayString(item.media_name || item.key), 1),
                            _createVNode(_component_VChip, {
                              size: "x-small",
                              variant: "tonal",
                              color: "warning"
                            }, {
                              default: _withCtx(() => [
                                _createTextVNode(_toDisplayString(item.reason_label || item.reason || "播放异常"), 1)
                              ]),
                              _: 2
                            }, 1024),
                            _createElementVNode("span", _hoisted_138, " 失败 " + _toDisplayString(item.failures ?? 1) + " 次 · " + _toDisplayString(item.last_client || "-"), 1)
                          ]),
                          item.cloud_path ? (_openBlock(), _createElementBlock("div", _hoisted_139, " 云盘：" + _toDisplayString(item.cloud_path), 1)) : _createCommentVNode("", true),
                          item.hint ? (_openBlock(), _createElementBlock("div", _hoisted_140, _toDisplayString(item.hint), 1)) : _createCommentVNode("", true)
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_141, [
                        _createVNode(_component_VBtn, {
                          size: "x-small",
                          variant: "tonal",
                          color: "primary",
                          loading: actionBusy.value === `ph_regenerate_${item.key}`,
                          onClick: ($event) => runPlayHealthAction([item.key], "regenerate")
                        }, {
                          default: _withCtx(() => [..._cache[104] || (_cache[104] = [
                            _createTextVNode(" 重建 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading", "onClick"]),
                        _createVNode(_component_VBtn, {
                          size: "x-small",
                          variant: "text",
                          loading: actionBusy.value === `ph_handle_${item.key}`,
                          onClick: ($event) => runPlayHealthAction([item.key], "handle")
                        }, {
                          default: _withCtx(() => [..._cache[105] || (_cache[105] = [
                            _createTextVNode(" 已处理 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading", "onClick"]),
                        _createVNode(_component_VBtn, {
                          size: "x-small",
                          variant: "text",
                          onClick: ($event) => runPlayHealthAction([item.key], "ignore")
                        }, {
                          default: _withCtx(() => [..._cache[106] || (_cache[106] = [
                            _createTextVNode(" 忽略 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["onClick"])
                      ])
                    ]);
                  }), 128))
                ])
              ]))
            ]),
            _createElementVNode("div", _hoisted_142, [
              _createElementVNode("div", _hoisted_143, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_144, [
                    _cache[107] || (_cache[107] = _createTextVNode(" 失效 STRM 扫描与清理 ", -1)),
                    invalidCleanupItems.value.length ? (_openBlock(), _createBlock(_component_VChip, {
                      key: 0,
                      size: "x-small",
                      variant: "tonal",
                      color: "error",
                      class: "ml-1"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(" 待清理 " + _toDisplayString(invalidCleanupItems.value.length), 1)
                      ]),
                      _: 1
                    })) : _createCommentVNode("", true)
                  ]),
                  _createElementVNode("div", _hoisted_145, _toDisplayString(cleanupStatus.value.running ? "正在扫描比对失效 STRM..." : cleanupStatus.value.finished_at ? `上次扫描 ${cleanupStatus.value.finished_at} · 已扫 ${_unref(formatNumber)(cleanupStatus.value.scanned ?? cleanupStatus.value.total_scanned)} 项` : "先触发扫描，复核后再勾选清理"), 1)
                ]),
                _createElementVNode("div", _hoisted_146, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-broom",
                    loading: actionBusy.value === "cleanup_scan" || Boolean(cleanupStatus.value.running),
                    onClick: _cache[30] || (_cache[30] = ($event) => triggerAction("cleanup_scan", {
                      source_dir: quickForm.source_dir,
                      target_dir: quickForm.target_dir,
                      storage: quickForm.storage
                    }))
                  }, {
                    default: _withCtx(() => [..._cache[108] || (_cache[108] = [
                      _createTextVNode(" 触发扫描 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"]),
                  invalidCleanupItems.value.length ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "small",
                    variant: "text",
                    onClick: toggleAllCleanup
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(_toDisplayString(selectedCleanupIds.value.length === invalidCleanupItems.value.length ? "取消全选" : "全选"), 1)
                    ]),
                    _: 1
                  })) : _createCommentVNode("", true),
                  invalidCleanupItems.value.length ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 1,
                    size: "small",
                    variant: "flat",
                    color: "error",
                    "prepend-icon": "mdi-delete-outline",
                    disabled: !selectedCleanupIds.value.length,
                    onClick: _cache[31] || (_cache[31] = ($event) => cleanupConfirmDialog.value = true)
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 清理选中 (" + _toDisplayString(selectedCleanupIds.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"])) : _createCommentVNode("", true)
                ])
              ]),
              !invalidCleanupItems.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_147, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-playlist-check",
                  size: "26",
                  color: "success"
                }),
                _cache[109] || (_cache[109] = _createElementVNode("div", null, "当前无待清理的失效 STRM 项", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_148, [
                _createElementVNode("div", _hoisted_149, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(invalidCleanupItems.value.slice(0, 100), (item, idx) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: cleanupItemKey(item, idx),
                      class: "mv-health-row"
                    }, [
                      _createElementVNode("div", _hoisted_150, [
                        _createVNode(_component_VCheckboxBtn, {
                          "model-value": selectedCleanupIds.value.includes(cleanupItemKey(item, idx)),
                          density: "compact",
                          color: "error",
                          "onUpdate:modelValue": (val) => {
                            const k = cleanupItemKey(item, idx);
                            if (val) selectedCleanupIds.value = [...selectedCleanupIds.value, k];
                            else selectedCleanupIds.value = selectedCleanupIds.value.filter((x) => x !== k);
                          }
                        }, null, 8, ["model-value", "onUpdate:modelValue"]),
                        _createElementVNode("div", _hoisted_151, [
                          _createElementVNode("div", _hoisted_152, _toDisplayString(item.strm_path || item.source_path || "-"), 1),
                          _createElementVNode("div", _hoisted_153, [
                            _createTextVNode(_toDisplayString(item.reason || "云盘源文件不存在") + " ", 1),
                            item.cloud_path || item.source_path ? (_openBlock(), _createElementBlock("span", _hoisted_154, " (" + _toDisplayString(item.cloud_path || item.source_path) + ") ", 1)) : _createCommentVNode("", true)
                          ])
                        ])
                      ])
                    ]);
                  }), 128))
                ]),
                invalidCleanupItems.value.length > 100 ? (_openBlock(), _createElementBlock("div", _hoisted_155, " 仅预览前 100 条（共 " + _toDisplayString(invalidCleanupItems.value.length) + " 条），全选将包含全部条目 ", 1)) : _createCommentVNode("", true)
              ]))
            ]),
            _createElementVNode("div", _hoisted_156, [
              _createElementVNode("div", _hoisted_157, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_158, [
                    _cache[110] || (_cache[110] = _createTextVNode(" STRM 健康审计问题 ", -1)),
                    auditIssues.value.length ? (_openBlock(), _createBlock(_component_VChip, {
                      key: 0,
                      size: "x-small",
                      variant: "tonal",
                      color: "warning",
                      class: "ml-1"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode(_toDisplayString(auditIssues.value.length), 1)
                      ]),
                      _: 1
                    })) : _createCommentVNode("", true)
                  ]),
                  _cache[111] || (_cache[111] = _createElementVNode("div", { class: "mv-subtitle" }, "排查重复、空内容或模板异常的 STRM 文件", -1))
                ]),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-pulse",
                  loading: actionBusy.value === "strm_audit_scan",
                  onClick: _cache[32] || (_cache[32] = ($event) => triggerAction("strm_audit_scan"))
                }, {
                  default: _withCtx(() => [..._cache[112] || (_cache[112] = [
                    _createTextVNode(" 立即审计扫描 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"])
              ]),
              !auditIssues.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_159, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle-outline",
                  size: "26",
                  color: "success"
                }),
                _cache[113] || (_cache[113] = _createElementVNode("div", null, "当前无未解决的 STRM 审计问题", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_160, [
                _createElementVNode("div", _hoisted_161, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(auditIssues.value, (issue) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: issue.id,
                      class: "mv-health-row"
                    }, [
                      _createElementVNode("div", _hoisted_162, [
                        _createElementVNode("div", _hoisted_163, [
                          _createElementVNode("span", _hoisted_164, _toDisplayString(issue.title || issue.type || "审计异常"), 1),
                          issue.severity ? (_openBlock(), _createBlock(_component_VChip, {
                            key: 0,
                            size: "x-small",
                            variant: "tonal",
                            color: "warning"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode(_toDisplayString(issue.severity), 1)
                            ]),
                            _: 2
                          }, 1024)) : _createCommentVNode("", true)
                        ]),
                        _createElementVNode("div", _hoisted_165, _toDisplayString(issue.strm_path || issue.path || issue.message || issue.detail || "-"), 1)
                      ]),
                      _createVNode(_component_VBtn, {
                        size: "x-small",
                        variant: "tonal",
                        color: "success",
                        loading: actionBusy.value === `audit_${issue.id}`,
                        onClick: ($event) => resolveAuditIssue(issue.id)
                      }, {
                        default: _withCtx(() => [..._cache[114] || (_cache[114] = [
                          _createTextVNode(" 标记已解决 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading", "onClick"])
                    ]);
                  }), 128))
                ])
              ]))
            ])
          ], 64)) : (_openBlock(), _createElementBlock("div", _hoisted_166, [
            _createElementVNode("div", _hoisted_167, [
              _cache[116] || (_cache[116] = _createElementVNode("div", { class: "mv-section-title" }, "联动执行日志", -1)),
              _createElementVNode("div", _hoisted_168, [
                _createVNode(_component_VSelect, {
                  modelValue: logCategory.value,
                  "onUpdate:modelValue": _cache[33] || (_cache[33] = ($event) => logCategory.value = $event),
                  items: [
                    { title: "全部分类", value: "all" },
                    { title: "离线下载", value: "offline_download" },
                    { title: "分享转存", value: "share_transfer" },
                    { title: "上传重试", value: "upload_retry" },
                    { title: "风控护盾", value: "cloud_guard" },
                    { title: "STRM体检/清理", value: "strm_health" },
                    { title: "手动运维", value: "manual_action" }
                  ],
                  "item-title": "title",
                  "item-value": "value",
                  variant: "outlined",
                  density: "compact",
                  "hide-details": "",
                  style: { "width": "145px" }
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VTextField, {
                  modelValue: logKeyword.value,
                  "onUpdate:modelValue": _cache[34] || (_cache[34] = ($event) => logKeyword.value = $event),
                  placeholder: "过滤关键词",
                  "prepend-inner-icon": "mdi-magnify",
                  variant: "outlined",
                  density: "compact",
                  "hide-details": "",
                  style: { "width": "190px" }
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "text",
                  color: "error",
                  "prepend-icon": "mdi-delete-outline",
                  onClick: clearLogs
                }, {
                  default: _withCtx(() => [..._cache[115] || (_cache[115] = [
                    _createTextVNode(" 清空 ", -1)
                  ])]),
                  _: 1
                })
              ])
            ]),
            !filteredLogs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_169, [
              _createVNode(_component_VIcon, {
                icon: "mdi-history",
                size: "26"
              }),
              _cache[117] || (_cache[117] = _createElementVNode("div", null, "暂无联动日志", -1))
            ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
              _createElementVNode("div", _hoisted_170, [
                _createVNode(_component_VTable, { density: "comfortable" }, {
                  default: _withCtx(() => [
                    _cache[118] || (_cache[118] = _createElementVNode("thead", null, [
                      _createElementVNode("tr", null, [
                        _createElementVNode("th", null, "时间"),
                        _createElementVNode("th", null, "分类"),
                        _createElementVNode("th", null, "状态"),
                        _createElementVNode("th", null, "摘要"),
                        _createElementVNode("th", null, "详情")
                      ])
                    ], -1)),
                    _createElementVNode("tbody", null, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredLogs.value, (item) => {
                        return _openBlock(), _createElementBlock("tr", {
                          key: item.id
                        }, [
                          _createElementVNode("td", _hoisted_171, _toDisplayString(item.time), 1),
                          _createElementVNode("td", _hoisted_172, _toDisplayString(logCategoryLabel(item.category)), 1),
                          _createElementVNode("td", _hoisted_173, [
                            _createVNode(_component_VChip, {
                              size: "x-small",
                              variant: "tonal",
                              color: item.status === "error" ? "error" : item.status === "warning" ? "warning" : "success"
                            }, {
                              default: _withCtx(() => [
                                _createTextVNode(_toDisplayString(item.status), 1)
                              ]),
                              _: 2
                            }, 1032, ["color"])
                          ]),
                          _createElementVNode("td", null, _toDisplayString(item.summary), 1),
                          _createElementVNode("td", _hoisted_174, _toDisplayString(item.detail || "-"), 1)
                        ]);
                      }), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode("div", _hoisted_175, [
                _createElementVNode("div", _hoisted_176, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredLogs.value, (item) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: item.id,
                      class: "mv-list-row"
                    }, [
                      _createElementVNode("div", _hoisted_177, [
                        _createElementVNode("span", _hoisted_178, _toDisplayString(item.time) + " · " + _toDisplayString(logCategoryLabel(item.category)), 1),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: item.status === "error" ? "error" : item.status === "warning" ? "warning" : "success"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(item.status), 1)
                          ]),
                          _: 2
                        }, 1032, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_179, _toDisplayString(item.summary), 1),
                      item.detail ? (_openBlock(), _createElementBlock("div", _hoisted_180, _toDisplayString(item.detail), 1)) : _createCommentVNode("", true)
                    ]);
                  }), 128))
                ])
              ])
            ], 64))
          ]))
        ], 64)),
        _createVNode(_component_VDialog, {
          modelValue: savePairDialog.value,
          "onUpdate:modelValue": _cache[38] || (_cache[38] = ($event) => savePairDialog.value = $event),
          "max-width": "440"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_181, [
                  _createElementVNode("div", _hoisted_182, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[119] || (_cache[119] = _createElementVNode("span", { class: "font-weight-semibold" }, "保存为常用路径对", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[35] || (_cache[35] = ($event) => savePairDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createVNode(_component_VTextField, {
                      modelValue: newPairName.value,
                      "onUpdate:modelValue": _cache[36] || (_cache[36] = ($event) => newPairName.value = $event),
                      label: "路径对别名",
                      placeholder: "全库 / 日番 / 电影",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": "auto"
                    }, null, 8, ["modelValue"]),
                    _createElementVNode("div", _hoisted_183, [
                      _createElementVNode("div", null, "云盘：" + _toDisplayString(quickForm.source_dir || "-"), 1),
                      _createElementVNode("div", _hoisted_184, "STRM：" + _toDisplayString(quickForm.target_dir || "-"), 1)
                    ]),
                    _createElementVNode("div", _hoisted_185, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[37] || (_cache[37] = ($event) => savePairDialog.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[120] || (_cache[120] = [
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
                        default: _withCtx(() => [..._cache[121] || (_cache[121] = [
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
          "onUpdate:modelValue": _cache[42] || (_cache[42] = ($event) => clearQueueConfirm.value = $event),
          "max-width": "420"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_186, [
                  _createElementVNode("div", _hoisted_187, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "warning"
                    }),
                    _cache[122] || (_cache[122] = _createElementVNode("span", { class: "font-weight-semibold" }, "确认清空监控排队队列", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[39] || (_cache[39] = ($event) => clearQueueConfirm.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _cache[125] || (_cache[125] = _createElementVNode("div", { class: "text-body-2" }, "确定清空 MediaVault 目录监控中等待上传的队列项吗？本地源文件不会被删除。", -1)),
                    _createElementVNode("div", _hoisted_188, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[40] || (_cache[40] = ($event) => clearQueueConfirm.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[123] || (_cache[123] = [
                          _createTextVNode("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode(_component_VBtn, {
                        size: "small",
                        color: "error",
                        variant: "flat",
                        loading: actionBusy.value.startsWith("queue_clear"),
                        onClick: _cache[41] || (_cache[41] = ($event) => runQueueAction("clear"))
                      }, {
                        default: _withCtx(() => [..._cache[124] || (_cache[124] = [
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
          modelValue: cleanupConfirmDialog.value,
          "onUpdate:modelValue": _cache[45] || (_cache[45] = ($event) => cleanupConfirmDialog.value = $event),
          "max-width": "460"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_189, [
                  _createElementVNode("div", _hoisted_190, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "error"
                    }),
                    _cache[126] || (_cache[126] = _createElementVNode("span", { class: "font-weight-semibold" }, "确认清理失效 STRM", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[43] || (_cache[43] = ($event) => cleanupConfirmDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_191, [
                      _cache[127] || (_cache[127] = _createTextVNode(" 即将通知 MediaVault 删除已勾选的 ", -1)),
                      _createElementVNode("strong", null, _toDisplayString(selectedCleanupIds.value.length), 1),
                      _cache[128] || (_cache[128] = _createTextVNode(" 项失效 STRM 文件及对应索引记录（不触碰有效云盘文件）。 ", -1))
                    ]),
                    _createElementVNode("div", _hoisted_192, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[44] || (_cache[44] = ($event) => cleanupConfirmDialog.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[129] || (_cache[129] = [
                          _createTextVNode("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode(_component_VBtn, {
                        size: "small",
                        color: "error",
                        variant: "flat",
                        loading: actionBusy.value === "cleanup_execute",
                        onClick: executeSelectedCleanup
                      }, {
                        default: _withCtx(() => [..._cache[130] || (_cache[130] = [
                          _createTextVNode(" 确认清理 ", -1)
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
          "onUpdate:modelValue": _cache[48] || (_cache[48] = ($event) => settingsDialog.value = $event),
          "max-width": "920",
          scrollable: ""
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_193, [
                  _createElementVNode("div", _hoisted_194, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-cog-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[131] || (_cache[131] = _createElementVNode("span", { class: "font-weight-semibold" }, "MediaVault 联动配置", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[46] || (_cache[46] = ($event) => settingsDialog.value = false)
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
                      onClose: _cache[47] || (_cache[47] = ($event) => settingsDialog.value = false)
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
          "onUpdate:modelValue": _cache[49] || (_cache[49] = ($event) => dirPicker.open = $event),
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
          "onUpdate:modelValue": _cache[50] || (_cache[50] = ($event) => snackbar.show = $event),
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

const AppPage = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-8e2ee335"]]);

export { AppPage as default };
