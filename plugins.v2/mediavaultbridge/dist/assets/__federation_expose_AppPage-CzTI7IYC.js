import { importShared } from './__federation_fn_import-JrT3xvdd.js';
import Config, { M as MvDirPickerDialog, _ as _export_sfc } from './__federation_expose_Config-Cz0iD0wa.js';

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
function formatNumber(num) {
  const val = Number(num || 0);
  if (!Number.isFinite(val)) return "0";
  return val.toLocaleString("zh-CN");
}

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
  class: "mv-card mv-guide-card"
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
  class: "mv-pill__badge"
};
const _hoisted_15 = ["aria-selected"];
const _hoisted_16 = {
  key: 0,
  class: "mv-pill__badge mv-pill__badge--warn"
};
const _hoisted_17 = ["aria-selected"];
const _hoisted_18 = ["aria-selected"];
const _hoisted_19 = {
  key: 0,
  class: "mv-card mv-running-banner mb-3"
};
const _hoisted_20 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_21 = { class: "d-flex align-center ga-2" };
const _hoisted_22 = { class: "text-body-2 font-weight-medium" };
const _hoisted_23 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_24 = { class: "mv-card mv-stat-card" };
const _hoisted_25 = { class: "mv-stat-card__head" };
const _hoisted_26 = { class: "mv-icon-badge mv-icon-badge--sm" };
const _hoisted_27 = { class: "mv-card__value mv-tabular" };
const _hoisted_28 = { class: "mv-card__meta mv-tabular" };
const _hoisted_29 = { class: "mv-card mv-stat-card" };
const _hoisted_30 = { class: "mv-stat-card__head" };
const _hoisted_31 = { class: "mv-card__value mv-tabular" };
const _hoisted_32 = { class: "mv-card__unit" };
const _hoisted_33 = { class: "mv-card__meta mv-tabular" };
const _hoisted_34 = { class: "mv-stat-card__head" };
const _hoisted_35 = { class: "mv-icon-badge mv-icon-badge--sm mv-icon-badge--info" };
const _hoisted_36 = { class: "mv-card__value mv-tabular" };
const _hoisted_37 = { class: "mv-card__meta mv-tabular" };
const _hoisted_38 = { class: "mv-stat-card__head" };
const _hoisted_39 = { class: "mv-card__meta mv-tabular" };
const _hoisted_40 = { class: "mv-card mt-3" };
const _hoisted_41 = { class: "mv-ops-head" };
const _hoisted_42 = {
  key: 0,
  class: "mv-pair-strip mt-3"
};
const _hoisted_43 = ["onClick"];
const _hoisted_44 = { class: "mv-pair-chip__top" };
const _hoisted_45 = { class: "mv-pair-chip__name" };
const _hoisted_46 = {
  key: 0,
  class: "mv-pair-chip__tag"
};
const _hoisted_47 = ["onClick"];
const _hoisted_48 = { class: "mv-pair-chip__path mv-mono" };
const _hoisted_49 = { class: "mv-tile-grid mt-3" };
const _hoisted_50 = ["disabled"];
const _hoisted_51 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_52 = { class: "mv-tile__body" };
const _hoisted_53 = { class: "mv-tile__title" };
const _hoisted_54 = ["disabled"];
const _hoisted_55 = { class: "mv-tile__icon mv-icon-badge mv-icon-badge--info" };
const _hoisted_56 = { class: "mv-tile__body" };
const _hoisted_57 = { class: "mv-tile__title" };
const _hoisted_58 = ["disabled"];
const _hoisted_59 = { class: "mv-tile__icon mv-icon-badge mv-icon-badge--warning" };
const _hoisted_60 = { class: "mv-tile__body" };
const _hoisted_61 = { class: "mv-tile__title" };
const _hoisted_62 = ["disabled"];
const _hoisted_63 = { class: "mv-tile__icon mv-icon-badge" };
const _hoisted_64 = { class: "mv-tile__body" };
const _hoisted_65 = { class: "mv-tile__title" };
const _hoisted_66 = { class: "mv-tile__desc" };
const _hoisted_67 = { class: "mv-card mv-card--full" };
const _hoisted_68 = { class: "mv-ops-head" };
const _hoisted_69 = { class: "mv-subtitle" };
const _hoisted_70 = { class: "mv-action-grid mt-3" };
const _hoisted_71 = { class: "mv-card mv-card--full" };
const _hoisted_72 = { class: "mv-emby-list mt-3" };
const _hoisted_73 = { class: "mv-emby-row" };
const _hoisted_74 = { class: "mv-emby-row__info" };
const _hoisted_75 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_76 = { class: "d-flex align-center ga-1 flex-wrap" };
const _hoisted_77 = { class: "mv-emby-row" };
const _hoisted_78 = { class: "mv-emby-row__info" };
const _hoisted_79 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_80 = { class: "d-flex align-center ga-1 flex-wrap" };
const _hoisted_81 = { class: "mv-emby-row" };
const _hoisted_82 = { class: "mv-emby-row__info" };
const _hoisted_83 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_84 = { class: "d-flex align-center ga-1 flex-wrap" };
const _hoisted_85 = { class: "mv-ops-head" };
const _hoisted_86 = { class: "d-flex align-center ga-2" };
const _hoisted_87 = { class: "mv-section-title" };
const _hoisted_88 = { class: "mv-subtitle mv-tabular" };
const _hoisted_89 = { class: "mv-table-card mb-3" };
const _hoisted_90 = { class: "mv-table-head" };
const _hoisted_91 = { class: "mv-section-title" };
const _hoisted_92 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_93 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_94 = { class: "mv-desktop-only" };
const _hoisted_95 = { class: "font-weight-medium" };
const _hoisted_96 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_97 = { class: "text-no-wrap" };
const _hoisted_98 = { class: "text-right text-no-wrap" };
const _hoisted_99 = { class: "mv-mobile-only pa-3" };
const _hoisted_100 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_101 = { class: "font-weight-medium text-body-2 text-truncate" };
const _hoisted_102 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_103 = { class: "d-flex ga-2 justify-end" };
const _hoisted_104 = { class: "mv-table-card" };
const _hoisted_105 = { class: "mv-table-head" };
const _hoisted_106 = { class: "mv-subtitle" };
const _hoisted_107 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_108 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_109 = { class: "mv-desktop-only" };
const _hoisted_110 = { class: "text-no-wrap mv-tabular" };
const _hoisted_111 = { class: "font-weight-medium" };
const _hoisted_112 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_113 = { class: "text-no-wrap" };
const _hoisted_114 = { class: "mv-err-cell" };
const _hoisted_115 = { class: "text-no-wrap mv-tabular" };
const _hoisted_116 = { class: "text-right text-no-wrap" };
const _hoisted_117 = { class: "mv-mobile-only pa-3" };
const _hoisted_118 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_119 = { class: "font-weight-medium text-body-2 text-truncate" };
const _hoisted_120 = { class: "text-caption text-error mb-1" };
const _hoisted_121 = { class: "text-caption text-medium-emphasis mv-mono mb-2" };
const _hoisted_122 = { class: "d-flex align-center justify-space-between" };
const _hoisted_123 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_124 = { class: "d-flex ga-1" };
const _hoisted_125 = { class: "mv-table-card mb-3" };
const _hoisted_126 = { class: "mv-table-head" };
const _hoisted_127 = { class: "mv-section-title" };
const _hoisted_128 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_129 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_130 = {
  key: 1,
  class: "pa-3 mv-health-list"
};
const _hoisted_131 = { class: "d-flex align-start ga-2 min-w-0 flex-grow-1" };
const _hoisted_132 = { class: "min-w-0 flex-grow-1" };
const _hoisted_133 = { class: "d-flex align-center flex-wrap ga-2" };
const _hoisted_134 = { class: "font-weight-medium text-body-2" };
const _hoisted_135 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_136 = {
  key: 0,
  class: "text-caption text-medium-emphasis mv-mono mt-1"
};
const _hoisted_137 = {
  key: 1,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_138 = { class: "d-flex align-center ga-1 flex-shrink-0" };
const _hoisted_139 = { class: "mv-table-card mb-3" };
const _hoisted_140 = { class: "mv-table-head" };
const _hoisted_141 = { class: "mv-section-title" };
const _hoisted_142 = { class: "mv-subtitle" };
const _hoisted_143 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_144 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_145 = {
  key: 1,
  class: "pa-3 mv-health-list"
};
const _hoisted_146 = { class: "d-flex align-start ga-2 min-w-0 flex-grow-1" };
const _hoisted_147 = { class: "min-w-0 flex-grow-1" };
const _hoisted_148 = { class: "text-body-2 font-weight-medium mv-mono" };
const _hoisted_149 = { class: "text-caption text-medium-emphasis" };
const _hoisted_150 = {
  key: 0,
  class: "mv-mono ml-2"
};
const _hoisted_151 = {
  key: 0,
  class: "text-caption text-medium-emphasis text-center pt-1"
};
const _hoisted_152 = { class: "mv-table-card" };
const _hoisted_153 = { class: "mv-table-head" };
const _hoisted_154 = { class: "mv-section-title" };
const _hoisted_155 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_156 = {
  key: 1,
  class: "pa-3 mv-health-list"
};
const _hoisted_157 = { class: "min-w-0 flex-grow-1" };
const _hoisted_158 = { class: "d-flex align-center ga-2" };
const _hoisted_159 = { class: "font-weight-medium text-body-2" };
const _hoisted_160 = { class: "text-caption text-medium-emphasis mv-mono mt-1" };
const _hoisted_161 = { class: "mv-card" };
const _hoisted_162 = { class: "d-flex flex-wrap ga-2 mt-3" };
const _hoisted_163 = {
  key: 0,
  class: "mv-parsed-box mt-3"
};
const _hoisted_164 = { class: "font-weight-medium text-body-2" };
const _hoisted_165 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_166 = { class: "mv-table-card mt-3" };
const _hoisted_167 = { class: "mv-table-head" };
const _hoisted_168 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_169 = { class: "mv-desktop-only" };
const _hoisted_170 = { class: "text-no-wrap mv-tabular" };
const _hoisted_171 = { class: "mv-mono text-caption" };
const _hoisted_172 = { class: "mv-mobile-only pa-3" };
const _hoisted_173 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_174 = { class: "font-weight-medium text-body-2 text-truncate" };
const _hoisted_175 = { class: "text-caption text-medium-emphasis mv-mono" };
const _hoisted_176 = { class: "text-caption text-medium-emphasis mt-1 mv-tabular" };
const _hoisted_177 = {
  key: 5,
  class: "mv-table-card"
};
const _hoisted_178 = { class: "mv-table-head" };
const _hoisted_179 = { class: "d-flex flex-wrap ga-2 align-center" };
const _hoisted_180 = {
  key: 0,
  class: "mv-empty-box"
};
const _hoisted_181 = { class: "mv-desktop-only" };
const _hoisted_182 = { class: "text-no-wrap mv-tabular" };
const _hoisted_183 = { class: "text-no-wrap" };
const _hoisted_184 = { class: "text-no-wrap" };
const _hoisted_185 = { class: "mv-err-cell" };
const _hoisted_186 = { class: "mv-mobile-only pa-3" };
const _hoisted_187 = { class: "d-flex align-center justify-space-between ga-2 mb-1" };
const _hoisted_188 = { class: "text-caption text-medium-emphasis mv-tabular" };
const _hoisted_189 = { class: "text-body-2 font-weight-medium" };
const _hoisted_190 = {
  key: 0,
  class: "text-caption text-medium-emphasis mt-1"
};
const _hoisted_191 = { class: "mv-dialog__header" };
const _hoisted_192 = { class: "d-flex align-center ga-2" };
const _hoisted_193 = { class: "text-caption text-medium-emphasis mv-mono mt-3" };
const _hoisted_194 = { class: "text-caption text-medium-emphasis mv-mono mt-1" };
const _hoisted_195 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_196 = { class: "mv-dialog__header" };
const _hoisted_197 = { class: "d-flex align-center ga-2" };
const _hoisted_198 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_199 = { class: "mv-dialog__header" };
const _hoisted_200 = { class: "d-flex align-center ga-2" };
const _hoisted_201 = { class: "text-body-2" };
const _hoisted_202 = { class: "d-flex justify-end ga-2 mt-4" };
const _hoisted_203 = { class: "mv-dialog__header" };
const _hoisted_204 = { class: "d-flex align-center ga-2" };
const _hoisted_205 = { class: "font-weight-semibold" };
const _hoisted_206 = {
  key: 0,
  class: "d-flex justify-center py-6"
};
const _hoisted_207 = {
  key: 1,
  class: "mv-empty-box ma-0"
};
const _hoisted_208 = {
  key: 2,
  class: "mv-health-list"
};
const _hoisted_209 = { class: "min-w-0 flex-grow-1" };
const _hoisted_210 = { class: "font-weight-medium text-body-2" };
const _hoisted_211 = { class: "text-caption text-error mt-1" };
const _hoisted_212 = { class: "mv-dialog__header" };
const _hoisted_213 = { class: "d-flex align-center ga-2" };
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
    const queueItems = ref([]);
    const queueCounts = reactive({ queued: 0, processing: 0 });
    const failedEvents = ref([]);
    const clearQueueConfirm = ref(false);
    const cleanupStatus = ref({});
    const playHealthItems = ref([]);
    const auditIssues = ref([]);
    const selectedCleanupIds = ref([]);
    const selectedPlayHealthKeys = ref([]);
    const cleanupConfirmDialog = ref(false);
    const embyFailureDialog = reactive({
      open: false,
      kind: "mediainfo",
      loading: false,
      items: []
    });
    const shareRecords = ref([]);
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
    const shareForm = reactive({
      share_url: "",
      receive_code: "",
      target_path: "",
      parsing: false,
      receiving: false,
      parsed: null
    });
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
    const drives = computed(() => Array.isArray(overview.value?.drives) ? overview.value.drives : []);
    const primaryDrive = computed(() => drives.value.find((d) => d.is_default) || drives.value[0] || null);
    const drivesSummary = computed(() => overview.value?.drives_summary || {});
    const cloudGuard = computed(() => overview.value?.cloud_guard || {});
    const guardRisk = computed(() => cloudGuard.value?.risk || { at_risk: false, paused_drives: 0, risk_drives: 0, reasons: [] });
    const primaryGuardDrive = computed(() => (cloudGuard.value?.drives || [])[0] || null);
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
      return ph + inv + audit;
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
      const emby = overview.value?.emby || {};
      if (emby.mediainfo_job?.running) {
        jobs.push({
          key: "emby_mi",
          title: "Emby MediaInfo 提取中",
          detail: emby.mediainfo_job.message || `已处理 ${emby.mediainfo_job.processed ?? 0} / ${emby.mediainfo_job.total ?? 0}`,
          progress: emby.mediainfo_job.total ? Math.round((emby.mediainfo_job.processed || 0) / emby.mediainfo_job.total * 100) : null
        });
      }
      if (emby.thumbnail_job?.running) {
        jobs.push({
          key: "emby_thumb",
          title: "Emby 缩略图生成中",
          detail: emby.thumbnail_job.message || `已处理 ${emby.thumbnail_job.processed ?? 0} / ${emby.thumbnail_job.total ?? 0}`,
          progress: emby.thumbnail_job.total ? Math.round((emby.thumbnail_job.processed || 0) / emby.thumbnail_job.total * 100) : null
        });
      }
      if (emby.intro_skip_job?.running || emby.intro_skip_job?.active) {
        jobs.push({
          key: "emby_intro",
          title: "Emby 片头片尾检测中",
          detail: emby.intro_skip_job.message || emby.intro_skip_job.current || "检测任务运行中",
          progress: null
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
          } else if (activeTab.value === "queue_failed") {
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
      if (tab === "queue_failed") {
        Promise.all([loadQueue(true), loadFailedUploads(true)]);
      } else if (tab === "strm_health") {
        loadStrmHealth(true);
      } else if (tab === "share") {
        loadShareRecords();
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
            if (!shareForm.target_path && res.data.config.share_transfer?.default_target_path) {
              shareForm.target_path = res.data.config.share_transfer.default_target_path;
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
    async function loadShareRecords() {
      if (!props.api?.get || !isConfigured.value) return;
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/share/records`);
        if (res?.success && res.data) {
          shareRecords.value = res.data.items || res.data.records || [];
        }
      } catch {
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
    async function refreshAll() {
      await loadOverview(false);
      if (!isConfigured.value) return;
      await Promise.all([
        loadQueue(true),
        loadFailedUploads(true),
        loadStrmHealth(true),
        loadShareRecords(),
        loadLogs()
      ]);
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
    async function openEmbyFailures(kind) {
      embyFailureDialog.kind = kind;
      embyFailureDialog.open = true;
      embyFailureDialog.loading = true;
      embyFailureDialog.items = [];
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/emby/failures?kind=${kind}`);
        if (res?.success && res.data) {
          embyFailureDialog.items = Array.isArray(res.data.items) ? res.data.items : [];
        }
      } catch (err) {
        notify(err?.message || "加载失败明细异常", "error");
      } finally {
        embyFailureDialog.loading = false;
      }
    }
    async function parseShare() {
      if (!shareForm.share_url.trim()) {
        notify("请输入 115 分享链接", "warning");
        return;
      }
      shareForm.parsing = true;
      shareForm.parsed = null;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/share/parse`, {
          share_url: shareForm.share_url.trim()
        });
        if (res?.success) {
          shareForm.parsed = res.data || {};
          notify("分享链接解析成功", "success");
        } else {
          notify(res?.message || "解析失败", "error");
        }
      } catch (err) {
        notify(err?.message || "解析请求异常", "error");
      } finally {
        shareForm.parsing = false;
      }
    }
    async function receiveShare() {
      if (!shareForm.share_url.trim()) {
        notify("请输入 115 分享链接", "warning");
        return;
      }
      shareForm.receiving = true;
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/share/receive`, {
          share_url: shareForm.share_url.trim(),
          receive_code: shareForm.receive_code.trim(),
          target_path: shareForm.target_path.trim()
        });
        if (res?.success) {
          notify(res.message || "已提交转存", "success");
          shareForm.share_url = "";
          shareForm.receive_code = "";
          shareForm.parsed = null;
          await Promise.all([loadShareRecords(), loadLogs()]);
        } else {
          notify(res?.message || "转存失败", "error");
        }
      } catch (err) {
        notify(err?.message || "转存请求异常", "error");
      } finally {
        shareForm.receiving = false;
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
        upload_retry: "上传重试",
        cloud_guard: "风控护盾",
        queue_action: "队列控制",
        transfer_hook: "入库联动",
        delete_hook: "删片联动",
        strm_cleanup: "STRM清理",
        strm_health: "STRM体检",
        strm_audit: "STRM审计",
        share_transfer: "分享转存",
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
                _cache[66] || (_cache[66] = _createElementVNode("span", { class: "text-truncate" }, "MediaVault 联动管家", -1)),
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
                    _cache[65] || (_cache[65] = _createTextVNode(" 风控告警 ", -1))
                  ]),
                  _: 1
                })) : _createCommentVNode("", true)
              ]),
              _cache[67] || (_cache[67] = _createElementVNode("div", { class: "mv-subtitle" }, " 整理历史 STRM 桥接 · 115 上传队列与风控护盾 · STRM 体检清理闭环 · Emby 增强后处理 ", -1))
            ])
          ]),
          _createElementVNode("div", _hoisted_7, [
            _createVNode(_component_VBtn, {
              size: "small",
              variant: "text",
              "prepend-icon": "mdi-refresh",
              loading: loading.value,
              onClick: refreshAll
            }, {
              default: _withCtx(() => [..._cache[68] || (_cache[68] = [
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
              default: _withCtx(() => [..._cache[69] || (_cache[69] = [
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
            _cache[71] || (_cache[71] = _createElementVNode("div", { class: "mv-section-title" }, "尚未连接 MediaVault 实例", -1)),
            _cache[72] || (_cache[72] = _createElementVNode("div", {
              class: "mv-subtitle text-center",
              style: { "max-width": "440px" }
            }, " 填入 MediaVault 服务地址与 API Key 后，即可启用整理历史 `[STRM]` 路径展示、115 上传队列监控、STRM 体检清理与可视化目录选配。 ", -1)),
            _createVNode(_component_VBtn, {
              size: "small",
              color: "primary",
              variant: "flat",
              "prepend-icon": "mdi-cog-outline",
              class: "mt-2",
              onClick: _cache[1] || (_cache[1] = ($event) => settingsDialog.value = true)
            }, {
              default: _withCtx(() => [..._cache[70] || (_cache[70] = [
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
                icon: "mdi-server",
                size: "15"
              }),
              _cache[73] || (_cache[73] = _createTextVNode(" 总览与运维 ", -1))
            ], 10, _hoisted_12),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "queue_failed",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "queue_failed" }]),
              onClick: _cache[3] || (_cache[3] = ($event) => activeTab.value = "queue_failed")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-restart",
                size: "15"
              }),
              _cache[74] || (_cache[74] = _createTextVNode(" 队列与重试 ", -1)),
              queueBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_14, _toDisplayString(queueBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_13),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "strm_health",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "strm_health" }]),
              onClick: _cache[4] || (_cache[4] = ($event) => activeTab.value = "strm_health")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-pulse",
                size: "15"
              }),
              _cache[75] || (_cache[75] = _createTextVNode(" STRM 体检与清理 ", -1)),
              strmHealthBadgeCount.value ? (_openBlock(), _createElementBlock("span", _hoisted_16, _toDisplayString(strmHealthBadgeCount.value), 1)) : _createCommentVNode("", true)
            ], 10, _hoisted_15),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "share",
              class: _normalizeClass(["mv-pill", { "is-active": activeTab.value === "share" }]),
              onClick: _cache[5] || (_cache[5] = ($event) => activeTab.value = "share")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-share-variant",
                size: "15"
              }),
              _cache[76] || (_cache[76] = _createTextVNode(" 115 分享转存 ", -1))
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
              _cache[77] || (_cache[77] = _createTextVNode(" 联动日志 ", -1))
            ], 10, _hoisted_18)
          ]),
          runningJobs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_19, [
            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(runningJobs.value, (job) => {
              return _openBlock(), _createElementBlock("div", {
                key: job.key,
                class: "mv-running-row"
              }, [
                _createElementVNode("div", _hoisted_20, [
                  _createElementVNode("div", _hoisted_21, [
                    _createVNode(_component_VProgressCircular, {
                      indeterminate: "",
                      size: "14",
                      width: "2",
                      color: "primary"
                    }),
                    _createElementVNode("span", _hoisted_22, _toDisplayString(job.title), 1)
                  ]),
                  _createElementVNode("span", _hoisted_23, _toDisplayString(job.detail), 1)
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
                    _createElementVNode("div", _hoisted_24, [
                      _createElementVNode("div", _hoisted_25, [
                        _cache[78] || (_cache[78] = _createElementVNode("span", { class: "mv-card__label" }, "今日 115 上传", -1)),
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
                    _createElementVNode("div", _hoisted_29, [
                      _createElementVNode("div", _hoisted_30, [
                        _cache[79] || (_cache[79] = _createElementVNode("span", { class: "mv-card__label" }, "115 空间与风控", -1)),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: guardRisk.value.at_risk ? "error" : "success"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(guardRisk.value.at_risk ? "风控告警" : "健康"), 1)
                          ]),
                          _: 1
                        }, 8, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_31, [
                        _createTextVNode(_toDisplayString(drivesSummary.value.space_used || primaryDrive.value?.space_used || "-") + " ", 1),
                        _createElementVNode("span", _hoisted_32, "/ " + _toDisplayString(drivesSummary.value.space_total || primaryDrive.value?.space_total || "-"), 1)
                      ]),
                      driveUsagePercent.value > 0 ? (_openBlock(), _createBlock(_component_VProgressLinear, {
                        key: 0,
                        "model-value": driveUsagePercent.value,
                        color: guardRisk.value.at_risk ? "warning" : "primary",
                        height: "4",
                        rounded: "",
                        class: "mt-2 mb-1"
                      }, null, 8, ["model-value", "color"])) : _createCommentVNode("", true),
                      _createElementVNode("div", _hoisted_33, [
                        primaryGuardDrive.value ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                          _createTextVNode(" 24h 请求 " + _toDisplayString(_unref(formatNumber)(primaryGuardDrive.value.requests_24h)) + " · 限流 " + _toDisplayString(primaryGuardDrive.value.rate_limit_24h ?? 0), 1)
                        ], 64)) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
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
                      onClick: _cache[7] || (_cache[7] = ($event) => activeTab.value = "strm_health")
                    }, [
                      _createElementVNode("div", _hoisted_34, [
                        _cache[80] || (_cache[80] = _createElementVNode("span", { class: "mv-card__label" }, "STRM 索引与健康", -1)),
                        _createElementVNode("span", _hoisted_35, [
                          _createVNode(_component_VIcon, {
                            icon: "mdi-pulse",
                            size: "14"
                          })
                        ])
                      ]),
                      _createElementVNode("div", _hoisted_36, _toDisplayString(_unref(formatNumber)(strmStats.value.total)), 1),
                      _createElementVNode("div", _hoisted_37, [
                        _cache[81] || (_cache[81] = _createTextVNode(" 播放异常 ", -1)),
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
                      onClick: _cache[8] || (_cache[8] = ($event) => activeTab.value = "queue_failed")
                    }, [
                      _createElementVNode("div", _hoisted_38, [
                        _cache[82] || (_cache[82] = _createElementVNode("span", { class: "mv-card__label" }, "实时队列与失败项", -1)),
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
                        _cache[83] || (_cache[83] = _createElementVNode("span", { class: "mv-card__unit" }, "失败", -1))
                      ], 2),
                      _createElementVNode("div", _hoisted_39, " 排队 " + _toDisplayString(monitorStatus.value.queued ?? queueCounts.queued) + " · 上传中 " + _toDisplayString(monitorStatus.value.uploading_count ?? activeUploads.value.length), 1)
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }),
            _createElementVNode("div", _hoisted_40, [
              _createElementVNode("div", _hoisted_41, [
                _cache[85] || (_cache[85] = _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "mv-section-title" }, "目录级快捷运维"),
                  _createElementVNode("div", { class: "mv-subtitle" }, "一键切换常用路径对（自动同步 MediaVault 启用规则），或通过目录选择器点选目标目录")
                ], -1)),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  color: "primary",
                  "prepend-icon": "mdi-plus",
                  onClick: openSavePairDialog
                }, {
                  default: _withCtx(() => [..._cache[84] || (_cache[84] = [
                    _createTextVNode(" 存为常用 ", -1)
                  ])]),
                  _: 1
                })
              ]),
              allPathPairs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_42, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(allPathPairs.value, (pair) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: pair.id,
                    class: _normalizeClass(["mv-pair-chip", { "is-active": selectedPairId.value === pair.id }]),
                    onClick: ($event) => selectPathPair(pair)
                  }, [
                    _createElementVNode("div", _hoisted_44, [
                      _createVNode(_component_VIcon, {
                        icon: "mdi-folder-outline",
                        size: "15"
                      }),
                      _createElementVNode("span", _hoisted_45, _toDisplayString(pair.name), 1),
                      pair.auto ? (_openBlock(), _createElementBlock("span", _hoisted_46, "MV")) : (_openBlock(), _createElementBlock("button", {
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
                      ], 8, _hoisted_47))
                    ]),
                    _createElementVNode("div", _hoisted_48, _toDisplayString(pair.source_dir || "-") + " → " + _toDisplayString(pair.target_dir || "默认 STRM"), 1)
                  ], 10, _hoisted_43);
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
                        label: "云盘源目录（115 网盘路径）",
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
                            title: "浏览选择 115 网盘目录",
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
                        label: "STRM 目标目录（MediaVault 本地路径）",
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
                            title: "浏览选择本地 STRM 目录",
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
              _createElementVNode("div", _hoisted_49, [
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
                  _createElementVNode("div", _hoisted_51, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-outline",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_52, [
                    _createElementVNode("div", _hoisted_53, _toDisplayString(actionBusy.value === "strm_generate" ? "启动中..." : "增量生成 STRM"), 1),
                    _cache[86] || (_cache[86] = _createElementVNode("div", { class: "mv-tile__desc" }, "按当前云盘目录增量生成 STRM 并实时跟踪进度", -1))
                  ])
                ], 8, _hoisted_50),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "scrape",
                  onClick: _cache[16] || (_cache[16] = ($event) => triggerAction("scrape", { target_dir: quickForm.target_dir || quickForm.source_dir }))
                }, [
                  _createElementVNode("div", _hoisted_55, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-auto-fix",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_56, [
                    _createElementVNode("div", _hoisted_57, _toDisplayString(actionBusy.value === "scrape" ? "刮削中..." : "目录刮削"), 1),
                    _cache[87] || (_cache[87] = _createElementVNode("div", { class: "mv-tile__desc" }, "补齐当前 STRM 目录的元数据与图片", -1))
                  ])
                ], 8, _hoisted_54),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "cleanup_scan",
                  onClick: _cache[17] || (_cache[17] = ($event) => triggerAction("cleanup_scan", {
                    source_dir: quickForm.source_dir,
                    target_dir: quickForm.target_dir,
                    storage: quickForm.storage
                  }))
                }, [
                  _createElementVNode("div", _hoisted_59, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-broom",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_60, [
                    _createElementVNode("div", _hoisted_61, _toDisplayString(actionBusy.value === "cleanup_scan" ? "扫描中..." : "失效 STRM 扫描"), 1),
                    _cache[88] || (_cache[88] = _createElementVNode("div", { class: "mv-tile__desc" }, "比对云盘与 STRM 目录，完成后在体检页勾选清理", -1))
                  ])
                ], 8, _hoisted_58),
                _createElementVNode("button", {
                  type: "button",
                  class: "mv-tile",
                  disabled: actionBusy.value === "orphan_scan",
                  onClick: _cache[18] || (_cache[18] = ($event) => triggerAction("orphan_scan", { source_dir: quickForm.source_dir, storage: quickForm.storage }))
                }, [
                  _createElementVNode("div", _hoisted_63, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-database",
                      size: "17"
                    })
                  ]),
                  _createElementVNode("div", _hoisted_64, [
                    _createElementVNode("div", _hoisted_65, _toDisplayString(actionBusy.value === "orphan_scan" ? "扫描中..." : "孤立索引扫描"), 1),
                    _createElementVNode("div", _hoisted_66, _toDisplayString(orphanStatus.value.message && orphanStatus.value.stage !== "idle" ? orphanStatus.value.message : "排查当前云盘目录中的孤立记录"), 1)
                  ])
                ], 8, _hoisted_62)
              ])
            ]),
            _createVNode(_component_VRow, {
              dense: "",
              class: "mt-3"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_VCol, {
                  cols: "12",
                  md: "5"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_67, [
                      _createElementVNode("div", _hoisted_68, [
                        _createElementVNode("div", null, [
                          _cache[89] || (_cache[89] = _createElementVNode("div", { class: "mv-section-title" }, "监控与 115 维护", -1)),
                          _createElementVNode("div", _hoisted_69, " 监控服务：" + _toDisplayString(monitorStatus.value.running ? `运行中 (${monitorStatus.value.active_rules ?? 0} 条启用规则)` : "已停止"), 1)
                        ]),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: monitorStatus.value.running ? "success" : "default"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(monitorStatus.value.running ? "运行中" : "空闲"), 1)
                          ]),
                          _: 1
                        }, 8, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_70, [
                        _createVNode(_component_VBtn, {
                          size: "small",
                          variant: "flat",
                          color: "primary",
                          "prepend-icon": "mdi-play",
                          loading: actionBusy.value === "monitor_sync",
                          onClick: _cache[19] || (_cache[19] = ($event) => triggerAction("monitor_sync"))
                        }, {
                          default: _withCtx(() => [..._cache[90] || (_cache[90] = [
                            _createTextVNode(" 监控增量同步 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading"]),
                        _createVNode(_component_VBtn, {
                          size: "small",
                          variant: "tonal",
                          "prepend-icon": "mdi-broom",
                          loading: actionBusy.value === "clear_115_attempts",
                          onClick: _cache[20] || (_cache[20] = ($event) => triggerAction("clear_115_attempts"))
                        }, {
                          default: _withCtx(() => [..._cache[91] || (_cache[91] = [
                            _createTextVNode(" 清理 115 尝试锁 (.json) ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading"]),
                        _createVNode(_component_VBtn, {
                          size: "small",
                          variant: "tonal",
                          "prepend-icon": "mdi-pulse",
                          loading: actionBusy.value === "strm_audit_scan",
                          onClick: _cache[21] || (_cache[21] = ($event) => triggerAction("strm_audit_scan"))
                        }, {
                          default: _withCtx(() => [..._cache[92] || (_cache[92] = [
                            _createTextVNode(" STRM 健康审计 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["loading"])
                      ])
                    ])
                  ]),
                  _: 1
                }),
                _createVNode(_component_VCol, {
                  cols: "12",
                  md: "7"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_71, [
                      _cache[104] || (_cache[104] = _createElementVNode("div", { class: "mv-section-title" }, "Emby 增强后处理", -1)),
                      _cache[105] || (_cache[105] = _createElementVNode("div", { class: "mv-subtitle" }, "支持增量触发、运行中一键停止及查看失败明细", -1)),
                      _createElementVNode("div", _hoisted_72, [
                        _createElementVNode("div", _hoisted_73, [
                          _createElementVNode("div", _hoisted_74, [
                            _createVNode(_component_VIcon, {
                              icon: "mdi-filmstrip",
                              size: "16",
                              color: "primary"
                            }),
                            _cache[93] || (_cache[93] = _createElementVNode("span", { class: "font-weight-medium" }, "MediaInfo 提取", -1)),
                            _createElementVNode("span", _hoisted_75, " 已备 " + _toDisplayString(overview.value.emby?.mediainfo?.backed_up ?? 0) + " · 待补 " + _toDisplayString(overview.value.emby?.mediainfo?.pending ?? 0), 1)
                          ]),
                          _createElementVNode("div", _hoisted_76, [
                            overview.value.emby?.mediainfo_job?.running ? (_openBlock(), _createBlock(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "error",
                              "prepend-icon": "mdi-stop",
                              loading: actionBusy.value === "emby_mediainfo_stop",
                              onClick: _cache[22] || (_cache[22] = ($event) => triggerAction("emby_mediainfo_stop"))
                            }, {
                              default: _withCtx(() => [..._cache[94] || (_cache[94] = [
                                _createTextVNode(" 停止 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"])) : (_openBlock(), _createBlock(_component_VBtn, {
                              key: 1,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              "prepend-icon": "mdi-play",
                              loading: actionBusy.value === "emby_mediainfo",
                              onClick: _cache[23] || (_cache[23] = ($event) => triggerAction("emby_mediainfo"))
                            }, {
                              default: _withCtx(() => [..._cache[95] || (_cache[95] = [
                                _createTextVNode(" 提取缺失 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"])),
                            _createVNode(_component_VBtn, {
                              size: "x-small",
                              variant: "text",
                              loading: actionBusy.value === "emby_mediainfo_retry",
                              onClick: _cache[24] || (_cache[24] = ($event) => triggerAction("emby_mediainfo_retry"))
                            }, {
                              default: _withCtx(() => [..._cache[96] || (_cache[96] = [
                                _createTextVNode(" 重试失败 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"]),
                            (overview.value.emby?.mediainfo?.failed ?? 0) > 0 ? (_openBlock(), _createBlock(_component_VBtn, {
                              key: 2,
                              size: "x-small",
                              variant: "text",
                              color: "error",
                              onClick: _cache[25] || (_cache[25] = ($event) => openEmbyFailures("mediainfo"))
                            }, {
                              default: _withCtx(() => [
                                _createTextVNode(" 失败(" + _toDisplayString(overview.value.emby?.mediainfo?.failed) + ") ", 1)
                              ]),
                              _: 1
                            })) : _createCommentVNode("", true)
                          ])
                        ]),
                        _createElementVNode("div", _hoisted_77, [
                          _createElementVNode("div", _hoisted_78, [
                            _createVNode(_component_VIcon, {
                              icon: "mdi-image",
                              size: "16",
                              color: "primary"
                            }),
                            _cache[97] || (_cache[97] = _createElementVNode("span", { class: "font-weight-medium" }, "缩略图生成", -1)),
                            _createElementVNode("span", _hoisted_79, " 已完成 " + _toDisplayString(overview.value.emby?.thumbnail?.done ?? 0) + " · 待补 " + _toDisplayString(overview.value.emby?.thumbnail?.pending ?? 0), 1)
                          ]),
                          _createElementVNode("div", _hoisted_80, [
                            overview.value.emby?.thumbnail_job?.running ? (_openBlock(), _createBlock(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "error",
                              "prepend-icon": "mdi-stop",
                              loading: actionBusy.value === "emby_thumbnail_stop",
                              onClick: _cache[26] || (_cache[26] = ($event) => triggerAction("emby_thumbnail_stop"))
                            }, {
                              default: _withCtx(() => [..._cache[98] || (_cache[98] = [
                                _createTextVNode(" 停止 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"])) : (_openBlock(), _createBlock(_component_VBtn, {
                              key: 1,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              "prepend-icon": "mdi-play",
                              loading: actionBusy.value === "emby_thumbnail",
                              onClick: _cache[27] || (_cache[27] = ($event) => triggerAction("emby_thumbnail"))
                            }, {
                              default: _withCtx(() => [..._cache[99] || (_cache[99] = [
                                _createTextVNode(" 生成缺失 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"])),
                            _createVNode(_component_VBtn, {
                              size: "x-small",
                              variant: "text",
                              loading: actionBusy.value === "emby_thumbnail_retry",
                              onClick: _cache[28] || (_cache[28] = ($event) => triggerAction("emby_thumbnail_retry"))
                            }, {
                              default: _withCtx(() => [..._cache[100] || (_cache[100] = [
                                _createTextVNode(" 重试失败 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"]),
                            (overview.value.emby?.thumbnail?.failed ?? 0) > 0 ? (_openBlock(), _createBlock(_component_VBtn, {
                              key: 2,
                              size: "x-small",
                              variant: "text",
                              color: "error",
                              onClick: _cache[29] || (_cache[29] = ($event) => openEmbyFailures("thumbnail"))
                            }, {
                              default: _withCtx(() => [
                                _createTextVNode(" 失败(" + _toDisplayString(overview.value.emby?.thumbnail?.failed) + ") ", 1)
                              ]),
                              _: 1
                            })) : _createCommentVNode("", true)
                          ])
                        ]),
                        _createElementVNode("div", _hoisted_81, [
                          _createElementVNode("div", _hoisted_82, [
                            _createVNode(_component_VIcon, {
                              icon: "mdi-tune",
                              size: "16",
                              color: "primary"
                            }),
                            _cache[101] || (_cache[101] = _createElementVNode("span", { class: "font-weight-medium" }, "片头片尾检测", -1)),
                            _createElementVNode("span", _hoisted_83, " 已检测 " + _toDisplayString(overview.value.emby?.intro_skip?.detected ?? 0) + " · 剧集 " + _toDisplayString(overview.value.emby?.intro_skip?.series ?? 0), 1)
                          ]),
                          _createElementVNode("div", _hoisted_84, [
                            overview.value.emby?.intro_skip_job?.running || overview.value.emby?.intro_skip_job?.active ? (_openBlock(), _createBlock(_component_VBtn, {
                              key: 0,
                              size: "x-small",
                              variant: "tonal",
                              color: "error",
                              "prepend-icon": "mdi-stop",
                              loading: actionBusy.value === "emby_intro_skip_cancel",
                              onClick: _cache[30] || (_cache[30] = ($event) => triggerAction("emby_intro_skip_cancel"))
                            }, {
                              default: _withCtx(() => [..._cache[102] || (_cache[102] = [
                                _createTextVNode(" 取消 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"])) : (_openBlock(), _createBlock(_component_VBtn, {
                              key: 1,
                              size: "x-small",
                              variant: "tonal",
                              color: "primary",
                              "prepend-icon": "mdi-play",
                              loading: actionBusy.value === "emby_intro_skip",
                              onClick: _cache[31] || (_cache[31] = ($event) => triggerAction("emby_intro_skip"))
                            }, {
                              default: _withCtx(() => [..._cache[103] || (_cache[103] = [
                                _createTextVNode(" 检测缺失 ", -1)
                              ])]),
                              _: 1
                            }, 8, ["loading"]))
                          ])
                        ])
                      ])
                    ])
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })
          ], 64)) : activeTab.value === "queue_failed" ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
            _createElementVNode("div", {
              class: _normalizeClass(["mv-card mb-3", { "mv-card--danger": guardRisk.value.at_risk }])
            }, [
              _createElementVNode("div", _hoisted_85, [
                _createElementVNode("div", _hoisted_86, [
                  _createElementVNode("span", {
                    class: _normalizeClass(["mv-icon-badge mv-icon-badge--sm", guardRisk.value.at_risk ? "mv-icon-badge--error" : "mv-icon-badge--success"])
                  }, [
                    _createVNode(_component_VIcon, {
                      icon: guardRisk.value.at_risk ? "mdi-shield-alert-outline" : "mdi-shield-check",
                      size: "15"
                    }, null, 8, ["icon"])
                  ], 2),
                  _createElementVNode("div", null, [
                    _createElementVNode("div", _hoisted_87, _toDisplayString(guardRisk.value.at_risk ? "CloudGuard 检测到风控/熔断，自动重试已暂停" : "CloudGuard 风控护盾正常"), 1),
                    _createElementVNode("div", _hoisted_88, [
                      guardRisk.value.at_risk && guardRisk.value.reasons?.length ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                        _createTextVNode(_toDisplayString(guardRisk.value.reasons.join("；")), 1)
                      ], 64)) : primaryGuardDrive.value ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                        _createTextVNode(_toDisplayString(primaryGuardDrive.value.name) + " · QPS 上限 " + _toDisplayString(primaryGuardDrive.value.qps_limit ?? "-") + " · 24h 请求 " + _toDisplayString(_unref(formatNumber)(primaryGuardDrive.value.requests_24h)) + " · 错误 " + _toDisplayString(primaryGuardDrive.value.errors_24h ?? 0) + " · 限流 " + _toDisplayString(primaryGuardDrive.value.rate_limit_24h ?? 0), 1)
                      ], 64)) : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                        _createTextVNode("所有云盘实例运行正常，自动巡检重试策略处于就绪状态")
                      ], 64))
                    ])
                  ])
                ]),
                _createVNode(_component_VChip, {
                  size: "x-small",
                  variant: "tonal",
                  color: guardRisk.value.at_risk ? "error" : "success"
                }, {
                  default: _withCtx(() => [
                    _createTextVNode(_toDisplayString(guardRisk.value.at_risk ? `熔断 ${guardRisk.value.paused_drives} / 风险 ${guardRisk.value.risk_drives}` : "运行正常"), 1)
                  ]),
                  _: 1
                }, 8, ["color"])
              ])
            ], 2),
            _createElementVNode("div", _hoisted_89, [
              _createElementVNode("div", _hoisted_90, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_91, [
                    _cache[106] || (_cache[106] = _createTextVNode(" 实时监控上传队列 ", -1)),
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
                  _cache[107] || (_cache[107] = _createElementVNode("div", { class: "mv-subtitle" }, "可对等待延迟中的入库文件一键「跳过延迟」立即触发上传，或取消异常项", -1))
                ]),
                _createElementVNode("div", _hoisted_92, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "text",
                    "prepend-icon": "mdi-refresh",
                    onClick: _cache[32] || (_cache[32] = ($event) => loadQueue(false))
                  }, {
                    default: _withCtx(() => [..._cache[108] || (_cache[108] = [
                      _createTextVNode("刷新队列", -1)
                    ])]),
                    _: 1
                  }),
                  queueItems.value.length ? (_openBlock(), _createBlock(_component_VBtn, {
                    key: 0,
                    size: "small",
                    variant: "tonal",
                    color: "error",
                    "prepend-icon": "mdi-delete-outline",
                    onClick: _cache[33] || (_cache[33] = ($event) => clearQueueConfirm.value = true)
                  }, {
                    default: _withCtx(() => [..._cache[109] || (_cache[109] = [
                      _createTextVNode(" 清空队列 ", -1)
                    ])]),
                    _: 1
                  })) : _createCommentVNode("", true)
                ])
              ]),
              !queueItems.value.length && !activeUploads.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_93, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle-outline",
                  size: "26",
                  color: "success"
                }),
                _cache[110] || (_cache[110] = _createElementVNode("div", null, "当前没有排队等待上传的文件", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_94, [
                  _createVNode(_component_VTable, { density: "comfortable" }, {
                    default: _withCtx(() => [
                      _cache[113] || (_cache[113] = _createElementVNode("thead", null, [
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
                              _createElementVNode("div", _hoisted_95, _toDisplayString(item.file_name || item.file_path || "-"), 1),
                              _createElementVNode("div", _hoisted_96, _toDisplayString(item.file_path || item.dest_path || ""), 1)
                            ]),
                            _createElementVNode("td", _hoisted_97, [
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
                            _createElementVNode("td", _hoisted_98, [
                              item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                                key: 0,
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                "prepend-icon": "mdi-play",
                                loading: actionBusy.value === `queue_skip_delay_${item.file_path}`,
                                onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                              }, {
                                default: _withCtx(() => [..._cache[111] || (_cache[111] = [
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
                                default: _withCtx(() => [..._cache[112] || (_cache[112] = [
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
                _createElementVNode("div", _hoisted_99, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(queueItems.value, (item, idx) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: String(item.id ?? item.file_path ?? idx),
                      class: "mv-mobile-item"
                    }, [
                      _createElementVNode("div", _hoisted_100, [
                        _createElementVNode("span", _hoisted_101, _toDisplayString(item.file_name || item.file_path), 1),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: "info"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(item.status || "排队中"), 1)
                          ]),
                          _: 2
                        }, 1024)
                      ]),
                      _createElementVNode("div", _hoisted_102, _toDisplayString(item.file_path || item.dest_path), 1),
                      _createElementVNode("div", _hoisted_103, [
                        item.file_path ? (_openBlock(), _createBlock(_component_VBtn, {
                          key: 0,
                          size: "x-small",
                          variant: "tonal",
                          color: "primary",
                          onClick: ($event) => runQueueAction("skip_delay", { file_path: item.file_path })
                        }, {
                          default: _withCtx(() => [..._cache[114] || (_cache[114] = [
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
                          default: _withCtx(() => [..._cache[115] || (_cache[115] = [
                            _createTextVNode(" 取消 ", -1)
                          ])]),
                          _: 1
                        }, 8, ["onClick"])) : _createCommentVNode("", true)
                      ])
                    ]);
                  }), 128))
                ])
              ], 64))
            ]),
            _createElementVNode("div", _hoisted_104, [
              _createElementVNode("div", _hoisted_105, [
                _createElementVNode("div", null, [
                  _cache[116] || (_cache[116] = _createElementVNode("div", { class: "mv-section-title" }, "115 上传失败重试队列", -1)),
                  _createElementVNode("div", _hoisted_106, " 自动区分常规可重试、清锁可重传与需人工核对项（当前可重试 " + _toDisplayString(retryableEvents.value.length) + " · 需核对 " + _toDisplayString(manualConfirmEvents.value.length) + "） ", 1)
                ]),
                _createElementVNode("div", _hoisted_107, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-broom",
                    loading: actionBusy.value === "clear_115_attempts",
                    onClick: _cache[34] || (_cache[34] = ($event) => triggerAction("clear_115_attempts"))
                  }, {
                    default: _withCtx(() => [..._cache[117] || (_cache[117] = [
                      _createTextVNode(" 清理 115 锁文件 ", -1)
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
                    onClick: _cache[35] || (_cache[35] = ($event) => retryAllSafe(true))
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 清锁并批量重传 (" + _toDisplayString(retryableEvents.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["loading", "disabled"])
                ])
              ]),
              !failedEvents.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_108, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle",
                  size: "28",
                  color: "success"
                }),
                _cache[118] || (_cache[118] = _createElementVNode("div", null, "当前没有失败的 115 上传任务", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_109, [
                  _createVNode(_component_VTable, { density: "comfortable" }, {
                    default: _withCtx(() => [
                      _cache[121] || (_cache[121] = _createElementVNode("thead", null, [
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
                            _createElementVNode("td", _hoisted_110, "#" + _toDisplayString(ev.id), 1),
                            _createElementVNode("td", null, [
                              _createElementVNode("div", _hoisted_111, _toDisplayString(ev.file_name || "-"), 1),
                              _createElementVNode("div", _hoisted_112, _toDisplayString(ev.dest_path || ev.file_path), 1)
                            ]),
                            _createElementVNode("td", _hoisted_113, [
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
                            _createElementVNode("td", _hoisted_114, _toDisplayString(ev.error || ev.message || "-"), 1),
                            _createElementVNode("td", _hoisted_115, _toDisplayString(ev.auto_attempts), 1),
                            _createElementVNode("td", _hoisted_116, [
                              _createVNode(_component_VBtn, {
                                size: "x-small",
                                variant: "tonal",
                                color: "primary",
                                loading: actionBusy.value === `retry_${ev.id}`,
                                onClick: ($event) => retrySingle(ev, true, true)
                              }, {
                                default: _withCtx(() => [..._cache[119] || (_cache[119] = [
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
                                default: _withCtx(() => [..._cache[120] || (_cache[120] = [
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
                _createElementVNode("div", _hoisted_117, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(failedEvents.value, (ev) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: ev.id,
                      class: "mv-mobile-item"
                    }, [
                      _createElementVNode("div", _hoisted_118, [
                        _createElementVNode("span", _hoisted_119, "#" + _toDisplayString(ev.id) + " " + _toDisplayString(ev.file_name || "-"), 1),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: ev.retry_category === "retryable" ? "success" : ev.retry_category === "clear_lock_retry" ? "info" : "warning"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(ev.retry_category === "retryable" ? "可重试" : ev.retry_category === "clear_lock_retry" ? "清锁重传" : "需核对"), 1)
                          ]),
                          _: 2
                        }, 1032, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_120, _toDisplayString(ev.error || ev.message || "-"), 1),
                      _createElementVNode("div", _hoisted_121, _toDisplayString(ev.dest_path || ev.file_path), 1),
                      _createElementVNode("div", _hoisted_122, [
                        _createElementVNode("span", _hoisted_123, "自动重试 " + _toDisplayString(ev.auto_attempts) + " 次", 1),
                        _createElementVNode("div", _hoisted_124, [
                          _createVNode(_component_VBtn, {
                            size: "x-small",
                            variant: "text",
                            onClick: ($event) => retrySingle(ev, false, false)
                          }, {
                            default: _withCtx(() => [..._cache[122] || (_cache[122] = [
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
                            default: _withCtx(() => [..._cache[123] || (_cache[123] = [
                              _createTextVNode("清锁重传", -1)
                            ])]),
                            _: 1
                          }, 8, ["onClick"])
                        ])
                      ])
                    ]);
                  }), 128))
                ])
              ], 64))
            ])
          ], 64)) : activeTab.value === "strm_health" ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
            _createElementVNode("div", _hoisted_125, [
              _createElementVNode("div", _hoisted_126, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_127, [
                    _cache[124] || (_cache[124] = _createTextVNode(" STRM 播放健康异常（近 7 天） ", -1)),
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
                  _cache[125] || (_cache[125] = _createElementVNode("div", { class: "mv-subtitle" }, "展示播放失败或路径失效的 STRM，支持批量一键重建或标记已处理", -1))
                ]),
                _createElementVNode("div", _hoisted_128, [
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
                    onClick: _cache[36] || (_cache[36] = ($event) => runPlayHealthAction(selectedPlayHealthKeys.value, "ignore"))
                  }, {
                    default: _withCtx(() => [..._cache[126] || (_cache[126] = [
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
                    onClick: _cache[37] || (_cache[37] = ($event) => runPlayHealthAction(selectedPlayHealthKeys.value, "regenerate"))
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 批量重建 STRM (" + _toDisplayString(selectedPlayHealthKeys.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["disabled", "loading"])
                ])
              ]),
              !playHealthItems.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_129, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle",
                  size: "28",
                  color: "success"
                }),
                _cache[127] || (_cache[127] = _createElementVNode("div", null, "近期无 STRM 播放健康异常", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_130, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(playHealthItems.value, (item) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: item.key,
                    class: "mv-health-row"
                  }, [
                    _createElementVNode("div", _hoisted_131, [
                      _createVNode(_component_VCheckboxBtn, {
                        "model-value": selectedPlayHealthKeys.value.includes(item.key),
                        density: "compact",
                        color: "primary",
                        "onUpdate:modelValue": (val) => {
                          if (val) selectedPlayHealthKeys.value = [...selectedPlayHealthKeys.value, item.key];
                          else selectedPlayHealthKeys.value = selectedPlayHealthKeys.value.filter((k) => k !== item.key);
                        }
                      }, null, 8, ["model-value", "onUpdate:modelValue"]),
                      _createElementVNode("div", _hoisted_132, [
                        _createElementVNode("div", _hoisted_133, [
                          _createElementVNode("span", _hoisted_134, _toDisplayString(item.media_name || item.key), 1),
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
                          _createElementVNode("span", _hoisted_135, " 失败 " + _toDisplayString(item.failures ?? 1) + " 次 · " + _toDisplayString(item.last_client || "-"), 1)
                        ]),
                        item.cloud_path ? (_openBlock(), _createElementBlock("div", _hoisted_136, " 云盘：" + _toDisplayString(item.cloud_path), 1)) : _createCommentVNode("", true),
                        item.hint ? (_openBlock(), _createElementBlock("div", _hoisted_137, _toDisplayString(item.hint), 1)) : _createCommentVNode("", true)
                      ])
                    ]),
                    _createElementVNode("div", _hoisted_138, [
                      _createVNode(_component_VBtn, {
                        size: "x-small",
                        variant: "tonal",
                        color: "primary",
                        loading: actionBusy.value === `ph_regenerate_${item.key}`,
                        onClick: ($event) => runPlayHealthAction([item.key], "regenerate")
                      }, {
                        default: _withCtx(() => [..._cache[128] || (_cache[128] = [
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
                        default: _withCtx(() => [..._cache[129] || (_cache[129] = [
                          _createTextVNode(" 已处理 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["loading", "onClick"]),
                      _createVNode(_component_VBtn, {
                        size: "x-small",
                        variant: "text",
                        onClick: ($event) => runPlayHealthAction([item.key], "ignore")
                      }, {
                        default: _withCtx(() => [..._cache[130] || (_cache[130] = [
                          _createTextVNode(" 忽略 ", -1)
                        ])]),
                        _: 1
                      }, 8, ["onClick"])
                    ])
                  ]);
                }), 128))
              ]))
            ]),
            _createElementVNode("div", _hoisted_139, [
              _createElementVNode("div", _hoisted_140, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_141, [
                    _cache[131] || (_cache[131] = _createTextVNode(" 失效 STRM 扫描与清理 ", -1)),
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
                  _createElementVNode("div", _hoisted_142, _toDisplayString(cleanupStatus.value.running ? "正在扫描比对失效 STRM..." : cleanupStatus.value.finished_at ? `上次扫描：${cleanupStatus.value.finished_at}（已扫 ${_unref(formatNumber)(cleanupStatus.value.scanned ?? cleanupStatus.value.total_scanned)} 项）` : "先触发扫描，复核无误后再勾选执行安全清理"), 1)
                ]),
                _createElementVNode("div", _hoisted_143, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-broom",
                    loading: actionBusy.value === "cleanup_scan" || Boolean(cleanupStatus.value.running),
                    onClick: _cache[38] || (_cache[38] = ($event) => triggerAction("cleanup_scan", {
                      source_dir: quickForm.source_dir,
                      target_dir: quickForm.target_dir,
                      storage: quickForm.storage
                    }))
                  }, {
                    default: _withCtx(() => [..._cache[132] || (_cache[132] = [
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
                    onClick: _cache[39] || (_cache[39] = ($event) => cleanupConfirmDialog.value = true)
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(" 清理选中 (" + _toDisplayString(selectedCleanupIds.value.length) + ") ", 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"])) : _createCommentVNode("", true)
                ])
              ]),
              !invalidCleanupItems.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_144, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-playlist-check",
                  size: "26",
                  color: "success"
                }),
                _cache[133] || (_cache[133] = _createElementVNode("div", null, "当前无待清理的失效 STRM 项", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_145, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(invalidCleanupItems.value.slice(0, 100), (item, idx) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: cleanupItemKey(item, idx),
                    class: "mv-health-row"
                  }, [
                    _createElementVNode("div", _hoisted_146, [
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
                      _createElementVNode("div", _hoisted_147, [
                        _createElementVNode("div", _hoisted_148, _toDisplayString(item.strm_path || item.source_path || "-"), 1),
                        _createElementVNode("div", _hoisted_149, [
                          _createTextVNode(_toDisplayString(item.reason || "云盘源文件不存在") + " ", 1),
                          item.cloud_path || item.source_path ? (_openBlock(), _createElementBlock("span", _hoisted_150, " (" + _toDisplayString(item.cloud_path || item.source_path) + ") ", 1)) : _createCommentVNode("", true)
                        ])
                      ])
                    ])
                  ]);
                }), 128)),
                invalidCleanupItems.value.length > 100 ? (_openBlock(), _createElementBlock("div", _hoisted_151, " 仅预览前 100 条（共 " + _toDisplayString(invalidCleanupItems.value.length) + " 条），全选将包含全部条目 ", 1)) : _createCommentVNode("", true)
              ]))
            ]),
            _createElementVNode("div", _hoisted_152, [
              _createElementVNode("div", _hoisted_153, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", _hoisted_154, [
                    _cache[134] || (_cache[134] = _createTextVNode(" STRM 健康审计问题 ", -1)),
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
                  _cache[135] || (_cache[135] = _createElementVNode("div", { class: "mv-subtitle" }, "排查重复、空内容或模板异常的 STRM 文件", -1))
                ]),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-pulse",
                  loading: actionBusy.value === "strm_audit_scan",
                  onClick: _cache[40] || (_cache[40] = ($event) => triggerAction("strm_audit_scan"))
                }, {
                  default: _withCtx(() => [..._cache[136] || (_cache[136] = [
                    _createTextVNode(" 立即审计扫描 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"])
              ]),
              !auditIssues.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_155, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-check-circle-outline",
                  size: "26",
                  color: "success"
                }),
                _cache[137] || (_cache[137] = _createElementVNode("div", null, "当前无未解决的 STRM 审计问题", -1))
              ])) : (_openBlock(), _createElementBlock("div", _hoisted_156, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(auditIssues.value, (issue) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: issue.id,
                    class: "mv-health-row"
                  }, [
                    _createElementVNode("div", _hoisted_157, [
                      _createElementVNode("div", _hoisted_158, [
                        _createElementVNode("span", _hoisted_159, _toDisplayString(issue.title || issue.type || "审计异常"), 1),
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
                      _createElementVNode("div", _hoisted_160, _toDisplayString(issue.strm_path || issue.path || issue.message || issue.detail || "-"), 1)
                    ]),
                    _createVNode(_component_VBtn, {
                      size: "x-small",
                      variant: "tonal",
                      color: "success",
                      loading: actionBusy.value === `audit_${issue.id}`,
                      onClick: ($event) => resolveAuditIssue(issue.id)
                    }, {
                      default: _withCtx(() => [..._cache[138] || (_cache[138] = [
                        _createTextVNode(" 标记已解决 ", -1)
                      ])]),
                      _: 1
                    }, 8, ["loading", "onClick"])
                  ]);
                }), 128))
              ]))
            ])
          ], 64)) : activeTab.value === "share" ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
            _createElementVNode("div", _hoisted_161, [
              _cache[141] || (_cache[141] = _createElementVNode("div", { class: "mv-section-title" }, "115 分享链接直连转存", -1)),
              _cache[142] || (_cache[142] = _createElementVNode("div", { class: "mv-subtitle" }, "解析分享信息后一键转存到指定 115 目录，也支持直接发链接到 MP 消息通道自动转存", -1)),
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
                        modelValue: shareForm.share_url,
                        "onUpdate:modelValue": _cache[41] || (_cache[41] = ($event) => shareForm.share_url = $event),
                        label: "115 分享链接",
                        placeholder: "https://115cdn.com/s/...",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    sm: "4",
                    md: "2"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: shareForm.receive_code,
                        "onUpdate:modelValue": _cache[42] || (_cache[42] = ($event) => shareForm.receive_code = $event),
                        label: "访问码(可选)",
                        placeholder: "4位访问码",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    sm: "8",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: shareForm.target_path,
                        "onUpdate:modelValue": _cache[44] || (_cache[44] = ($event) => shareForm.target_path = $event),
                        label: "目标网盘目录(可选)",
                        placeholder: "/media/Inbox",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-cloud-outline",
                            size: "x-small",
                            variant: "text",
                            title: "浏览选择 115 网盘目录",
                            onClick: _cache[43] || (_cache[43] = _withModifiers(($event) => openDirPicker("cloud", shareForm.target_path || "/", config.value.default_storage || "115-default", "选择转存目标 115 目录", (res) => {
                              shareForm.target_path = res.path;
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
              _createElementVNode("div", _hoisted_162, [
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  "prepend-icon": "mdi-magnify",
                  loading: shareForm.parsing,
                  onClick: parseShare
                }, {
                  default: _withCtx(() => [..._cache[139] || (_cache[139] = [
                    _createTextVNode(" 解析链接 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"]),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "flat",
                  color: "primary",
                  "prepend-icon": "mdi-send",
                  loading: shareForm.receiving,
                  onClick: receiveShare
                }, {
                  default: _withCtx(() => [..._cache[140] || (_cache[140] = [
                    _createTextVNode(" 立即转存到 115 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"])
              ]),
              shareForm.parsed ? (_openBlock(), _createElementBlock("div", _hoisted_163, [
                _createElementVNode("div", _hoisted_164, " 解析结果：" + _toDisplayString(shareForm.parsed.title || shareForm.parsed.share_title || "已解析"), 1),
                _createElementVNode("div", _hoisted_165, " 文件数：" + _toDisplayString(shareForm.parsed.count ?? shareForm.parsed.file_count ?? "-"), 1)
              ])) : _createCommentVNode("", true)
            ]),
            _createElementVNode("div", _hoisted_166, [
              _createElementVNode("div", _hoisted_167, [
                _cache[144] || (_cache[144] = _createElementVNode("div", { class: "mv-section-title" }, "最近转存记录", -1)),
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "text",
                  "prepend-icon": "mdi-refresh",
                  onClick: loadShareRecords
                }, {
                  default: _withCtx(() => [..._cache[143] || (_cache[143] = [
                    _createTextVNode("刷新", -1)
                  ])]),
                  _: 1
                })
              ]),
              !shareRecords.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_168, [
                _createVNode(_component_VIcon, {
                  icon: "mdi-link-variant",
                  size: "26"
                }),
                _cache[145] || (_cache[145] = _createElementVNode("div", null, "暂无分享转存记录", -1))
              ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                _createElementVNode("div", _hoisted_169, [
                  _createVNode(_component_VTable, { density: "comfortable" }, {
                    default: _withCtx(() => [
                      _cache[146] || (_cache[146] = _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", null, "时间"),
                          _createElementVNode("th", null, "标题 / 链接"),
                          _createElementVNode("th", null, "目标目录"),
                          _createElementVNode("th", null, "状态")
                        ])
                      ], -1)),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(shareRecords.value, (rec, idx) => {
                          return _openBlock(), _createElementBlock("tr", {
                            key: rec.id || idx
                          }, [
                            _createElementVNode("td", _hoisted_170, _toDisplayString(rec.created_at || "-"), 1),
                            _createElementVNode("td", null, _toDisplayString(rec.title || rec.share_title || rec.share_url || "-"), 1),
                            _createElementVNode("td", _hoisted_171, _toDisplayString(rec.target_path || "-"), 1),
                            _createElementVNode("td", null, [
                              _createVNode(_component_VChip, {
                                size: "x-small",
                                variant: "tonal",
                                color: rec.status === "failed" ? "error" : "success"
                              }, {
                                default: _withCtx(() => [
                                  _createTextVNode(_toDisplayString(rec.status || "done"), 1)
                                ]),
                                _: 2
                              }, 1032, ["color"])
                            ])
                          ]);
                        }), 128))
                      ])
                    ]),
                    _: 1
                  })
                ]),
                _createElementVNode("div", _hoisted_172, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(shareRecords.value, (rec, idx) => {
                    return _openBlock(), _createElementBlock("div", {
                      key: rec.id || idx,
                      class: "mv-mobile-item"
                    }, [
                      _createElementVNode("div", _hoisted_173, [
                        _createElementVNode("span", _hoisted_174, _toDisplayString(rec.title || rec.share_title || rec.share_url), 1),
                        _createVNode(_component_VChip, {
                          size: "x-small",
                          variant: "tonal",
                          color: rec.status === "failed" ? "error" : "success"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(rec.status || "done"), 1)
                          ]),
                          _: 2
                        }, 1032, ["color"])
                      ]),
                      _createElementVNode("div", _hoisted_175, _toDisplayString(rec.target_path || "-"), 1),
                      _createElementVNode("div", _hoisted_176, _toDisplayString(rec.created_at || "-"), 1)
                    ]);
                  }), 128))
                ])
              ], 64))
            ])
          ], 64)) : (_openBlock(), _createElementBlock("div", _hoisted_177, [
            _createElementVNode("div", _hoisted_178, [
              _cache[148] || (_cache[148] = _createElementVNode("div", { class: "mv-section-title" }, "联动执行日志", -1)),
              _createElementVNode("div", _hoisted_179, [
                _createVNode(_component_VSelect, {
                  modelValue: logCategory.value,
                  "onUpdate:modelValue": _cache[45] || (_cache[45] = ($event) => logCategory.value = $event),
                  items: [
                    { title: "全部分类", value: "all" },
                    { title: "上传重试", value: "upload_retry" },
                    { title: "风控护盾", value: "cloud_guard" },
                    { title: "入库联动", value: "transfer_hook" },
                    { title: "STRM体检/清理", value: "strm_health" },
                    { title: "分享转存", value: "share_transfer" },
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
                  "onUpdate:modelValue": _cache[46] || (_cache[46] = ($event) => logKeyword.value = $event),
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
                  default: _withCtx(() => [..._cache[147] || (_cache[147] = [
                    _createTextVNode(" 清空 ", -1)
                  ])]),
                  _: 1
                })
              ])
            ]),
            !filteredLogs.value.length ? (_openBlock(), _createElementBlock("div", _hoisted_180, [
              _createVNode(_component_VIcon, {
                icon: "mdi-history",
                size: "26"
              }),
              _cache[149] || (_cache[149] = _createElementVNode("div", null, "暂无联动日志", -1))
            ])) : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
              _createElementVNode("div", _hoisted_181, [
                _createVNode(_component_VTable, { density: "comfortable" }, {
                  default: _withCtx(() => [
                    _cache[150] || (_cache[150] = _createElementVNode("thead", null, [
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
                          _createElementVNode("td", _hoisted_182, _toDisplayString(item.time), 1),
                          _createElementVNode("td", _hoisted_183, _toDisplayString(logCategoryLabel(item.category)), 1),
                          _createElementVNode("td", _hoisted_184, [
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
                          _createElementVNode("td", _hoisted_185, _toDisplayString(item.detail || "-"), 1)
                        ]);
                      }), 128))
                    ])
                  ]),
                  _: 1
                })
              ]),
              _createElementVNode("div", _hoisted_186, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredLogs.value, (item) => {
                  return _openBlock(), _createElementBlock("div", {
                    key: item.id,
                    class: "mv-mobile-item"
                  }, [
                    _createElementVNode("div", _hoisted_187, [
                      _createElementVNode("span", _hoisted_188, _toDisplayString(item.time) + " · " + _toDisplayString(logCategoryLabel(item.category)), 1),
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
                    _createElementVNode("div", _hoisted_189, _toDisplayString(item.summary), 1),
                    item.detail ? (_openBlock(), _createElementBlock("div", _hoisted_190, _toDisplayString(item.detail), 1)) : _createCommentVNode("", true)
                  ]);
                }), 128))
              ])
            ], 64))
          ]))
        ], 64)),
        _createVNode(_component_VDialog, {
          modelValue: savePairDialog.value,
          "onUpdate:modelValue": _cache[50] || (_cache[50] = ($event) => savePairDialog.value = $event),
          "max-width": "440"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_191, [
                  _createElementVNode("div", _hoisted_192, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-folder-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[151] || (_cache[151] = _createElementVNode("span", { class: "font-weight-semibold" }, "保存为常用路径对", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[47] || (_cache[47] = ($event) => savePairDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createVNode(_component_VTextField, {
                      modelValue: newPairName.value,
                      "onUpdate:modelValue": _cache[48] || (_cache[48] = ($event) => newPairName.value = $event),
                      label: "路径对别名（如：全库 / 日番 / 电影）",
                      variant: "outlined",
                      density: "compact",
                      "hide-details": "auto"
                    }, null, 8, ["modelValue"]),
                    _createElementVNode("div", _hoisted_193, " 云盘源目录：" + _toDisplayString(quickForm.source_dir || "-"), 1),
                    _createElementVNode("div", _hoisted_194, " STRM 目标目录：" + _toDisplayString(quickForm.target_dir || "-"), 1),
                    _createElementVNode("div", _hoisted_195, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[49] || (_cache[49] = ($event) => savePairDialog.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[152] || (_cache[152] = [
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
                        default: _withCtx(() => [..._cache[153] || (_cache[153] = [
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
          "onUpdate:modelValue": _cache[54] || (_cache[54] = ($event) => clearQueueConfirm.value = $event),
          "max-width": "420"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_196, [
                  _createElementVNode("div", _hoisted_197, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "warning"
                    }),
                    _cache[154] || (_cache[154] = _createElementVNode("span", { class: "font-weight-semibold" }, "确认清空监控排队队列", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[51] || (_cache[51] = ($event) => clearQueueConfirm.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _cache[157] || (_cache[157] = _createElementVNode("div", { class: "text-body-2" }, "确定清空 MediaVault 目录监控中等待上传的队列项吗？本地源文件不会被删除。", -1)),
                    _createElementVNode("div", _hoisted_198, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[52] || (_cache[52] = ($event) => clearQueueConfirm.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[155] || (_cache[155] = [
                          _createTextVNode("取消", -1)
                        ])]),
                        _: 1
                      }),
                      _createVNode(_component_VBtn, {
                        size: "small",
                        color: "error",
                        variant: "flat",
                        loading: actionBusy.value.startsWith("queue_clear"),
                        onClick: _cache[53] || (_cache[53] = ($event) => runQueueAction("clear"))
                      }, {
                        default: _withCtx(() => [..._cache[156] || (_cache[156] = [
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
          "onUpdate:modelValue": _cache[57] || (_cache[57] = ($event) => cleanupConfirmDialog.value = $event),
          "max-width": "460"
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_199, [
                  _createElementVNode("div", _hoisted_200, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "error"
                    }),
                    _cache[158] || (_cache[158] = _createElementVNode("span", { class: "font-weight-semibold" }, "确认清理失效 STRM", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[55] || (_cache[55] = ($event) => cleanupConfirmDialog.value = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_201, [
                      _cache[159] || (_cache[159] = _createTextVNode(" 即将通知 MediaVault 删除已勾选的 ", -1)),
                      _createElementVNode("strong", null, _toDisplayString(selectedCleanupIds.value.length), 1),
                      _cache[160] || (_cache[160] = _createTextVNode(" 项失效 STRM 文件及对应索引记录（仅清理失效 `.strm`，不触碰有效云盘文件）。 ", -1))
                    ]),
                    _createElementVNode("div", _hoisted_202, [
                      _createVNode(_component_VBtn, {
                        size: "small",
                        variant: "text",
                        onClick: _cache[56] || (_cache[56] = ($event) => cleanupConfirmDialog.value = false)
                      }, {
                        default: _withCtx(() => [..._cache[161] || (_cache[161] = [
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
                        default: _withCtx(() => [..._cache[162] || (_cache[162] = [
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
          modelValue: embyFailureDialog.open,
          "onUpdate:modelValue": _cache[59] || (_cache[59] = ($event) => embyFailureDialog.open = $event),
          "max-width": "680",
          scrollable: ""
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_203, [
                  _createElementVNode("div", _hoisted_204, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-alert-circle-outline",
                      size: "18",
                      color: "error"
                    }),
                    _createElementVNode("span", _hoisted_205, " Emby " + _toDisplayString(embyFailureDialog.kind === "thumbnail" ? "缩略图" : "MediaInfo") + " 失败明细 ", 1)
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[58] || (_cache[58] = ($event) => embyFailureDialog.open = false)
                  })
                ]),
                _createVNode(_component_VCardText, { class: "pa-4" }, {
                  default: _withCtx(() => [
                    embyFailureDialog.loading ? (_openBlock(), _createElementBlock("div", _hoisted_206, [
                      _createVNode(_component_VProgressCircular, {
                        indeterminate: "",
                        size: "24",
                        width: "2",
                        color: "primary"
                      })
                    ])) : !embyFailureDialog.items.length ? (_openBlock(), _createElementBlock("div", _hoisted_207, [
                      _createVNode(_component_VIcon, {
                        icon: "mdi-check-circle-outline",
                        size: "26",
                        color: "success"
                      }),
                      _cache[163] || (_cache[163] = _createElementVNode("div", null, "暂无失败明细记录", -1))
                    ])) : (_openBlock(), _createElementBlock("div", _hoisted_208, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(embyFailureDialog.items, (it, idx) => {
                        return _openBlock(), _createElementBlock("div", {
                          key: idx,
                          class: "mv-health-row"
                        }, [
                          _createElementVNode("div", _hoisted_209, [
                            _createElementVNode("div", _hoisted_210, _toDisplayString(it.name || it.title || it.item_name || it.path || "-"), 1),
                            _createElementVNode("div", _hoisted_211, _toDisplayString(it.error || it.reason || it.message || "-"), 1)
                          ])
                        ]);
                      }), 128))
                    ]))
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
          "onUpdate:modelValue": _cache[62] || (_cache[62] = ($event) => settingsDialog.value = $event),
          "max-width": "920",
          scrollable: ""
        }, {
          default: _withCtx(() => [
            _createVNode(_component_VCard, { class: "mv-dialog" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_212, [
                  _createElementVNode("div", _hoisted_213, [
                    _createVNode(_component_VIcon, {
                      icon: "mdi-cog-outline",
                      size: "18",
                      color: "primary"
                    }),
                    _cache[164] || (_cache[164] = _createElementVNode("span", { class: "font-weight-semibold" }, "MediaVault 联动配置", -1))
                  ]),
                  _createVNode(_component_VBtn, {
                    icon: "mdi-close",
                    size: "small",
                    variant: "text",
                    onClick: _cache[60] || (_cache[60] = ($event) => settingsDialog.value = false)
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
                      onClose: _cache[61] || (_cache[61] = ($event) => settingsDialog.value = false)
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
          "onUpdate:modelValue": _cache[63] || (_cache[63] = ($event) => dirPicker.open = $event),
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
          "onUpdate:modelValue": _cache[64] || (_cache[64] = ($event) => snackbar.show = $event),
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

const AppPage = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a8ecbcf1"]]);

export { AppPage as default };
