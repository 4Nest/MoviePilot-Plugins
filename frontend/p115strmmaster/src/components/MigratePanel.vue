<template>
  <div class="p115-root">
    <!-- 顶部说明横幅 -->
    <div class="p115-callout mb-4">
      <span class="p115-icon-badge p115-icon-badge--info">
        <v-icon icon="mdi-swap-horizontal" size="16" />
      </span>
      <div class="p115-min-w-0">
        <div class="p115-callout__title">STRM 重定向</div>
        <div class="p115-callout__desc">
          批量无损切换已有 <code class="p115-mono">.strm</code> 播放地址，不触发媒体库重扫。原地覆写保留原
          <code class="p115-mono">inode</code> 并纳秒级锁死 <code class="p115-mono">mtime</code>，自动留存回滚快照。
        </div>
      </div>
    </div>

    <!-- 操作反馈提示 -->
    <v-alert
      v-if="feedback.text"
      :type="feedback.type"
      variant="tonal"
      density="compact"
      class="mb-4"
      closable
      @click:close="feedback.text = ''"
    >
      {{ feedback.text }}
    </v-alert>

    <!-- 重定向参数设置卡 -->
    <v-card flat class="p115-surface mb-4">
      <div class="p115-section-head">
        <span class="p115-icon-badge p115-icon-badge--sm">
          <v-icon icon="mdi-tune-variant" size="15" />
        </span>
        <span class="p115-section-head__title">重定向参数设置</span>
        <v-spacer />
        <v-btn
          icon
          size="x-small"
          variant="text"
          :loading="initLoading"
          title="重新读取默认参数与快照"
          aria-label="重新读取默认参数与快照"
          @click="loadSnapshots"
        >
          <v-icon size="17">mdi-refresh</v-icon>
        </v-btn>
      </div>

      <v-card-text class="pa-4">
        <v-row dense>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.strm_root"
              label="本地 STRM 根目录"
              placeholder="/Volumes/Media/strm"
              hint="将递归扫描该目录下全部 .strm 文件"
              persistent-hint
              variant="outlined"
              density="compact"
              prepend-inner-icon="mdi-folder-outline"
              append-inner-icon="mdi-folder-search"
              @click:append-inner="openLocalDirSelector"
            />
          </v-col>

          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.base_url"
              label="目标 302 播放基础地址"
              placeholder="http://127.0.0.1:3001"
              hint="MoviePilot 或反代地址（不含尾部斜杠），点击右侧图标填入当前站点地址"
              persistent-hint
              variant="outlined"
              density="compact"
              prepend-inner-icon="mdi-link-variant"
              append-inner-icon="mdi-web"
              @click:append-inner="fillCurrentOrigin"
            />
          </v-col>

          <v-col cols="12" sm="6" md="4" class="mt-2">
            <v-select
              v-model="form.url_format"
              label="目标 URL 格式"
              :items="urlFormatItems"
              item-title="title"
              item-value="value"
              variant="outlined"
              density="compact"
              hint="与插件基础设置保持一致即可"
              persistent-hint
            />
          </v-col>

          <v-col cols="12" sm="6" md="5" class="mt-2">
            <v-text-field
              v-model="form.only_match_prefix"
              label="仅匹配旧 URL 前缀（可选）"
              placeholder="留空重定向全部，如 http://192.168.1.2:7811"
              hint="仅处理原内容以此字符串开头的 .strm 文件"
              persistent-hint
              variant="outlined"
              density="compact"
              clearable
            />
          </v-col>

          <v-col cols="12" md="3" class="mt-2 d-flex align-center">
            <v-switch
              v-model="form.encode_path"
              label="文件名 URL 编码"
              color="primary"
              density="compact"
              hide-details
            />
          </v-col>
        </v-row>

        <!-- 目标链接实时示例 -->
        <div class="p115-surface-soft pa-3 mt-4">
          <div class="text-caption text-medium-emphasis mb-1">目标 STRM 链接示例</div>
          <code class="text-caption p115-mono p115-url-code">{{ sampleTargetUrl }}</code>
        </div>

        <!-- 操作按钮组 -->
        <div class="d-flex flex-wrap align-center gap-2 mt-4">
          <v-btn
            color="default"
            variant="outlined"
            size="small"
            prepend-icon="mdi-eye-outline"
            :loading="running && lastActionDryRun"
            :disabled="running || !canSubmit"
            @click="runMigrate(true)"
          >
            预览改动 (Dry-Run)
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="mdi-swap-horizontal"
            :loading="running && !lastActionDryRun"
            :disabled="running || !canSubmit"
            @click="confirmMigrateDialog = true"
          >
            开始重定向
          </v-btn>
          <span class="text-caption text-medium-emphasis ml-1">建议先执行 Dry-Run 核对前后链接无误后再正式写入</span>
        </div>
      </v-card-text>
    </v-card>

    <!-- 执行结果与重定向对照预览 -->
    <v-card v-if="migrateResult" flat class="p115-surface mb-4">
      <div class="p115-section-head flex-wrap">
        <span
          class="p115-icon-badge p115-icon-badge--sm"
          :class="migrateResult.dry_run ? 'p115-icon-badge--info' : 'p115-icon-badge--success'"
        >
          <v-icon :icon="migrateResult.dry_run ? 'mdi-file-find-outline' : 'mdi-check-decagram-outline'" size="15" />
        </span>
        <span class="p115-section-head__title">
          {{ migrateResult.dry_run ? '预览结果 (Dry-Run · 未写入磁盘)' : '重定向执行结果' }}
        </span>
        <v-chip size="x-small" :color="migrateResult.dry_run ? 'info' : 'success'" variant="tonal">
          {{ migrateResult.dry_run ? '仅预览' : '已写入' }}
        </v-chip>
      </div>

      <v-card-text class="pa-4">
        <!-- 统计摘要网格 -->
        <v-row dense class="mb-3">
          <v-col v-for="stat in resultStats" :key="stat.label" cols="6" sm="4" md="2">
            <div class="p115-surface-soft pa-3 text-center">
              <div class="text-h6 font-weight-bold p115-tabular" :class="stat.colorClass">{{ stat.value }}</div>
              <div class="text-caption text-medium-emphasis mt-1">{{ stat.label }}</div>
            </div>
          </v-col>
        </v-row>

        <div v-if="migrateResult.snapshot_file" class="p115-callout mb-3">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--success">
            <v-icon icon="mdi-content-save-check-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__desc mt-0">
              已自动保存回滚快照：<code class="p115-mono">{{ migrateResult.snapshot_file }}</code>
            </div>
          </div>
        </div>

        <div v-if="resultErrors.length > 0" class="p115-callout p115-callout--error mb-3">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__title p115-tabular">处理异常（显示前 {{ resultErrors.length }} 条）</div>
            <div v-for="(errMsg, idx) in resultErrors" :key="idx" class="p115-callout__desc text-break">
              • {{ errMsg }}
            </div>
          </div>
        </div>

        <!-- 重定向前后对照列表 -->
        <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-2 mt-1">
          <span class="text-subtitle-2 p115-tabular">
            重定向前后对照样本（展示前 {{ previewList.length }} 条）
          </span>
          <span
            v-if="migrateResult.matched > previewList.length"
            class="text-caption text-medium-emphasis p115-tabular"
          >
            共 {{ migrateResult.matched }} 个待变更文件，当前仅展示前 {{ previewList.length }} 条样本
          </span>
        </div>

        <div v-if="previewList.length === 0" class="p115-surface-soft text-center py-6 text-body-2 text-medium-emphasis">
          没有需要变更的 STRM 文件（可能全部已是目标格式，或未匹配到前缀）
        </div>

        <div v-else class="d-flex flex-column gap-2 p115-preview-list-scroll">
          <div
            v-for="(item, index) in previewList"
            :key="item.strm_path || index"
            class="p115-surface-soft pa-3"
          >
            <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-2">
              <div class="d-flex align-center p115-min-w-0 flex-grow-1">
                <v-icon icon="mdi-file-document-outline" size="small" color="primary" class="mr-2 flex-shrink-0" />
                <span class="text-body-2 font-weight-medium text-break">{{ item.strm_path }}</span>
              </div>
              <v-chip v-if="item.pickcode" size="x-small" color="primary" variant="tonal" label class="p115-mono">
                pickcode: {{ item.pickcode }}
              </v-chip>
            </div>
            <div class="p115-diff-line p115-diff-line--old pa-2 rounded mb-1">
              <span class="p115-diff-tag p115-diff-tag--old mr-2">旧</span>
              <code class="text-caption p115-mono p115-url-code">{{ item.old_url }}</code>
            </div>
            <div class="p115-diff-line p115-diff-line--new pa-2 rounded">
              <span class="p115-diff-tag p115-diff-tag--new mr-2">新</span>
              <code class="text-caption p115-mono p115-url-code">{{ item.new_url }}</code>
            </div>
          </div>
        </div>
      </v-card-text>
    </v-card>

    <!-- 回滚快照列表 -->
    <v-card flat class="p115-surface">
      <div class="p115-section-head">
        <span class="p115-icon-badge p115-icon-badge--sm">
          <v-icon icon="mdi-history" size="15" />
        </span>
        <span class="p115-section-head__title">重定向快照与一键回滚</span>
        <v-chip v-if="snapshots.length > 0" size="x-small" color="primary" variant="tonal" class="p115-tabular">
          {{ snapshots.length }} 份
        </v-chip>
        <v-spacer />
        <v-btn size="x-small" variant="text" prepend-icon="mdi-refresh" :loading="initLoading" @click="loadSnapshots">
          刷新
        </v-btn>
      </div>

      <v-card-text class="pa-3">
        <v-skeleton-loader
          v-if="initLoading && snapshots.length === 0"
          type="list-item-two-line@2"
          class="bg-transparent"
        />
        <div v-else-if="snapshots.length === 0" class="text-center py-6 text-caption text-medium-emphasis">
          暂无重定向快照；每次执行正式重定向时会自动创建快照
        </div>
        <v-list v-else bg-color="transparent" class="bg-transparent pa-0">
          <template v-for="(snap, index) in snapshots" :key="snap.name || index">
            <v-list-item class="px-2 py-2 p115-snapshot-item rounded">
              <template v-slot:prepend>
                <v-icon icon="mdi-file-restore-outline" color="primary" class="mr-2" />
              </template>
              <v-list-item-title class="text-body-2 font-weight-medium text-break p115-mono">
                {{ snap.name }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption mt-1">
                <div class="d-flex flex-wrap align-center gap-2">
                  <span v-if="snap.created_at" class="p115-tabular">
                    <v-icon icon="mdi-clock-outline" size="x-small" class="mr-1" />{{ snap.created_at }}
                  </span>
                  <v-chip size="x-small" color="primary" variant="tonal" class="p115-tabular">
                    {{ snap.count ?? 0 }} 个文件
                  </v-chip>
                </div>
                <div v-if="snap.strm_root" class="text-medium-emphasis mt-1 text-break p115-mono">
                  目录：{{ snap.strm_root }}
                </div>
              </v-list-item-subtitle>
              <template v-slot:append>
                <v-btn
                  size="small"
                  color="warning"
                  variant="tonal"
                  prepend-icon="mdi-undo-variant"
                  :loading="rollingBackName === snap.name"
                  :disabled="!!rollingBackName || running"
                  @click="askRollback(snap)"
                >
                  一键回滚
                </v-btn>
              </template>
            </v-list-item>
            <v-divider v-if="index < snapshots.length - 1" class="my-1" />
          </template>
        </v-list>
      </v-card-text>
    </v-card>

    <!-- 正式重定向二次确认弹窗 -->
    <v-dialog v-model="confirmMigrateDialog" max-width="520" persistent>
      <v-card class="p115-dialog-card">
        <div class="p115-dialog-head">
          <div class="p115-dialog-head__left">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-circle-outline" size="16" />
            </span>
            <span class="p115-dialog-head__title">确认执行 STRM 重定向</span>
          </div>
          <v-btn
            icon
            size="x-small"
            variant="text"
            :disabled="running"
            aria-label="关闭"
            @click="confirmMigrateDialog = false"
          >
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>

        <div class="p115-dialog-body">
          <div class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-pause-circle-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">操作前建议暂停 Emby 实时监控</div>
              <div class="p115-callout__desc">
                建议先在 Emby 后台临时关闭对应媒体库的「启用实时监控」，重定向完成并抽检可正常播放后再恢复开启。
              </div>
            </div>
          </div>

          <div class="text-body-2 font-weight-medium mb-2">本次操作将按以下方式原地覆写：</div>
          <ul class="text-caption text-medium-emphasis pl-5 mb-0">
            <li class="mb-1">目标目录：<code class="p115-mono">{{ form.strm_root }}</code></li>
            <li class="mb-1">
              目标播放地址：<code class="p115-mono">{{ normalizedBaseUrl }}</code>（格式：<code class="p115-mono">{{ form.url_format }}</code>）
            </li>
            <li class="mb-1">原地截断覆写保留原 <strong>inode</strong>，并纳秒级锁死原始 <strong>mtime / atime</strong></li>
            <li>写入完成后自动生成回滚快照，可随时一键还原旧内容与时间戳</li>
          </ul>
        </div>

        <div class="p115-dialog-foot">
          <v-btn variant="text" size="small" :disabled="running" @click="confirmMigrateDialog = false">
            取消
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="mdi-check"
            :loading="running"
            @click="confirmAndRunMigrate"
          >
            已暂停监控，开始重定向
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- 一键回滚二次确认弹窗 -->
    <v-dialog v-model="rollbackConfirmDialog.show" max-width="480" persistent>
      <v-card class="p115-dialog-card">
        <div class="p115-dialog-head">
          <div class="p115-dialog-head__left">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-undo-variant" size="16" />
            </span>
            <span class="p115-dialog-head__title">确认回滚快照</span>
          </div>
          <v-btn
            icon
            size="x-small"
            variant="text"
            :disabled="!!rollingBackName"
            aria-label="关闭"
            @click="rollbackConfirmDialog.show = false"
          >
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>

        <div class="p115-dialog-body">
          <div class="text-body-2 mb-2">
            确定使用快照 <strong class="p115-mono">{{ rollbackConfirmDialog.target?.name }}</strong> 进行回滚吗？
          </div>
          <div class="text-caption text-medium-emphasis mb-3 text-break p115-tabular">
            涉及目录：<span class="p115-mono">{{ rollbackConfirmDialog.target?.strm_root || '-' }}</span>（共
            {{ rollbackConfirmDialog.target?.count ?? 0 }} 个文件）
          </div>
          <div class="p115-callout">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc mt-0">
                回滚将原地覆写恢复为重定向前的旧 STRM 链接，并还原原始文件修改时间（mtime）。
              </div>
            </div>
          </div>
        </div>

        <div class="p115-dialog-foot">
          <v-btn
            variant="text"
            size="small"
            :disabled="!!rollingBackName"
            @click="rollbackConfirmDialog.show = false"
          >
            取消
          </v-btn>
          <v-btn
            color="warning"
            variant="flat"
            size="small"
            prepend-icon="mdi-undo-variant"
            :loading="!!rollingBackName"
            @click="executeRollback"
          >
            确认回滚
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- 本地目录选择器对话框 -->
    <DirSelectorDialog
      :dir-dialog="dirDialog"
      @load-dir="loadLocalDir"
      @navigate-up="navigateLocalUp"
      @select-dir="selectLocalDir"
      @confirm="confirmLocalDir"
      @close="closeLocalDir"
    />
  </div>
</template>

<script setup>
import '../styles/neo-theme.css';
import { ref, reactive, computed, onMounted, inject } from 'vue';
import { P115_STRM_HELPER_PLUGIN_ID } from '../utils/pluginId.js';
import DirSelectorDialog from './dialogs/DirSelectorDialog.vue';

const props = defineProps({
  api: {
    type: [Object, Function],
    required: true,
  },
  pluginId: {
    type: String,
    default: P115_STRM_HELPER_PLUGIN_ID,
  },
});

const hostToast = inject('moviepilot:toast', null);

const effectivePluginId = computed(() => props.pluginId || P115_STRM_HELPER_PLUGIN_ID);

const urlFormatItems = [
  { title: 'pickcode（简洁推荐）', value: 'pickcode' },
  { title: 'pickcode + file_name（兼容按扩展名识别）', value: 'pickname' },
];

const form = reactive({
  strm_root: '/Volumes/Media/strm',
  base_url: '',
  url_format: 'pickcode',
  encode_path: false,
  only_match_prefix: '',
});

const initLoading = ref(false);
const running = ref(false);
const lastActionDryRun = ref(true);
const confirmMigrateDialog = ref(false);
const migrateResult = ref(null);
const snapshots = ref([]);
const rollingBackName = ref('');
const rollbackConfirmDialog = reactive({
  show: false,
  target: null,
});

const feedback = reactive({
  text: '',
  type: 'info',
});

const notify = (text, type = 'info') => {
  feedback.text = text;
  feedback.type = type;
  if (hostToast && typeof hostToast[type] === 'function') {
    hostToast[type](text);
  }
};

const normalizedBaseUrl = computed(() => {
  const raw = String(form.base_url || '').trim().replace(/\/+$/, '');
  return raw || (typeof window !== 'undefined' && window.location?.origin) || 'http://127.0.0.1:3001';
});

const sampleTargetUrl = computed(() => {
  const base = normalizedBaseUrl.value;
  const pid = effectivePluginId.value;
  if (form.url_format === 'pickname') {
    const sampleName = form.encode_path ? 'Movie%20(2025).mkv' : 'Movie (2025).mkv';
    return `${base}/api/v1/plugin/${pid}/redirect_url?pickcode=abc123xyz&file_name=${sampleName}`;
  }
  return `${base}/api/v1/plugin/${pid}/redirect_url?pickcode=abc123xyz`;
});

const canSubmit = computed(() => Boolean(String(form.strm_root || '').trim()));

const previewList = computed(() =>
  Array.isArray(migrateResult.value?.preview) ? migrateResult.value.preview : [],
);

const resultErrors = computed(() =>
  Array.isArray(migrateResult.value?.errors) ? migrateResult.value.errors : [],
);

const resultStats = computed(() => {
  const d = migrateResult.value || {};
  const unchanged = d.already_target ?? d.unchanged ?? 0;
  const failed = d.failed ?? (Array.isArray(d.errors) ? d.errors.length : 0);
  return [
    { label: '总扫描', value: d.total ?? 0, colorClass: 'text-high-emphasis' },
    { label: '匹配待改', value: d.matched ?? 0, colorClass: 'text-info' },
    { label: '已无损更新', value: d.migrated ?? 0, colorClass: 'text-success' },
    { label: '已是目标', value: unchanged, colorClass: 'text-medium-emphasis' },
    { label: '跳过 / 未解析', value: (d.skipped ?? 0) + (d.unparsed ?? 0), colorClass: 'text-warning' },
    { label: '失败', value: failed, colorClass: failed > 0 ? 'text-error' : 'text-medium-emphasis' },
  ];
});

const fillCurrentOrigin = () => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    form.base_url = window.location.origin;
  }
};

const loadSnapshots = async () => {
  initLoading.value = true;
  try {
    const res = await props.api.get(`plugin/${effectivePluginId.value}/migrate_snapshots`);
    if (res && res.code === 0 && res.data) {
      snapshots.value = Array.isArray(res.data.items) ? res.data.items : [];
      if (res.data.default_strm_root && (!form.strm_root || form.strm_root === '/Volumes/Media/strm')) {
        form.strm_root = res.data.default_strm_root;
      }
      if (!form.base_url) {
        form.base_url = res.data.default_base_url || (typeof window !== 'undefined' ? window.location.origin : '');
      }
      if (res.data.default_url_format) {
        form.url_format = res.data.default_url_format;
      }
    } else if (res?.msg) {
      notify(res.msg, 'error');
    }
  } catch (err) {
    notify(`加载重定向快照失败: ${err.message || err}`, 'error');
  } finally {
    initLoading.value = false;
  }
};

const runMigrate = async (dryRun) => {
  if (!canSubmit.value) {
    notify('请先填写本地 STRM 根目录', 'warning');
    return;
  }
  running.value = true;
  lastActionDryRun.value = dryRun;
  feedback.text = '';
  try {
    const payload = {
      strm_root: String(form.strm_root).trim(),
      base_url: normalizedBaseUrl.value,
      url_format: form.url_format || 'pickcode',
      encode_path: Boolean(form.encode_path),
      only_match_prefix: String(form.only_match_prefix || '').trim(),
      dry_run: Boolean(dryRun),
      preview_limit: 30,
    };
    const res = await props.api.post(`plugin/${effectivePluginId.value}/migrate_strm`, payload);
    if (res && res.code === 0 && res.data) {
      migrateResult.value = res.data;
      notify(res.msg || (dryRun ? '预览完成' : 'STRM 重定向完成'), dryRun ? 'info' : 'success');
      if (!dryRun) {
        await loadSnapshots();
      }
    } else {
      if (res?.data) {
        migrateResult.value = res.data;
      }
      notify(res?.msg || '执行重定向失败', 'error');
    }
  } catch (err) {
    notify(`重定向请求失败: ${err.message || err}`, 'error');
  } finally {
    running.value = false;
  }
};

const confirmAndRunMigrate = async () => {
  confirmMigrateDialog.value = false;
  await runMigrate(false);
};

const askRollback = (snap) => {
  rollbackConfirmDialog.target = snap;
  rollbackConfirmDialog.show = true;
};

const executeRollback = async () => {
  const target = rollbackConfirmDialog.target;
  if (!target?.name) return;
  rollingBackName.value = target.name;
  try {
    const res = await props.api.post(`plugin/${effectivePluginId.value}/migrate_rollback`, {
      snapshot: target.name,
    });
    if (res && res.code === 0) {
      const restored = res.data?.restored ?? 0;
      const failed = res.data?.failed ?? (Array.isArray(res.data?.errors) ? res.data.errors.length : 0);
      const summary = failed > 0
        ? `${res.msg || `已恢复 ${restored} 个文件`}（失败 ${failed} 个）`
        : (res.msg || `回滚完成：已恢复 ${restored} 个 STRM 文件`);
      notify(summary, failed > 0 ? 'warning' : 'success');
      rollbackConfirmDialog.show = false;
    } else {
      notify(res?.msg || '回滚失败', 'error');
    }
  } catch (err) {
    notify(`回滚异常: ${err.message || err}`, 'error');
  } finally {
    rollingBackName.value = '';
  }
};

// 本地目录选择弹窗逻辑
const dirDialog = reactive({
  show: false,
  isLocal: true,
  loading: false,
  error: null,
  currentPath: '/',
  items: [],
});

const loadLocalDir = async () => {
  dirDialog.loading = true;
  dirDialog.error = null;
  dirDialog.items = [];
  try {
    const response = await props.api.post('storage/list', {
      path: dirDialog.currentPath || '/',
      type: 'share',
      flag: 'ROOT',
    });
    const items = Array.isArray(response) ? response : response?.data;
    if (Array.isArray(items)) {
      dirDialog.items = items
        .filter((item) => item.type === 'dir')
        .map((item) => ({ name: item.name, path: item.path, is_dir: true }))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
    } else {
      throw new Error(response?.message || '浏览本地目录失败');
    }
  } catch (err) {
    dirDialog.error = `浏览本地目录失败: ${err.message || '未知错误'}`;
    dirDialog.items = [];
  } finally {
    dirDialog.loading = false;
  }
};

const openLocalDirSelector = () => {
  dirDialog.show = true;
  dirDialog.isLocal = true;
  dirDialog.currentPath = String(form.strm_root || '').trim() || '/';
  loadLocalDir();
};

const selectLocalDir = (item) => {
  if (!item?.is_dir || !item.path) return;
  dirDialog.currentPath = item.path;
  loadLocalDir();
};

const navigateLocalUp = () => {
  const path = dirDialog.currentPath;
  if (path === '/' || path === 'C:\\' || path === 'C:/') return;
  const normalized = path.replace(/\\/g, '/');
  const parts = normalized.split('/').filter(Boolean);
  if (parts.length <= 1) {
    dirDialog.currentPath = normalized.includes(':') ? `${parts[0]}:/` : '/';
  } else {
    parts.pop();
    dirDialog.currentPath = (normalized.startsWith('/') ? '/' : '') + parts.join('/') + '/';
  }
  loadLocalDir();
};

const confirmLocalDir = () => {
  if (!dirDialog.currentPath) return;
  let selected = dirDialog.currentPath;
  if (selected !== '/' && !/^[a-zA-Z]:[\\/]$/.test(selected) && selected.endsWith('/')) {
    selected = selected.slice(0, -1);
  }
  form.strm_root = selected;
  closeLocalDir();
};

const closeLocalDir = () => {
  dirDialog.show = false;
  dirDialog.items = [];
  dirDialog.error = null;
};

onMounted(() => {
  loadSnapshots();
});
</script>

<style scoped>
.p115-url-code {
  white-space: pre-wrap;
  line-height: 1.45;
}

.p115-preview-list-scroll {
  max-height: 520px;
  overflow-y: auto;
}

.p115-diff-line {
  display: flex;
  align-items: flex-start;
  min-width: 0;
}

.p115-diff-line--old {
  background: rgba(var(--v-theme-error), 0.08);
}

.p115-diff-line--new {
  background: rgba(var(--v-theme-success), 0.09);
}

.p115-diff-tag {
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  line-height: 1.4;
}

.p115-diff-tag--old {
  background: rgba(var(--v-theme-error), 0.16);
  color: rgb(var(--v-theme-error));
}

.p115-diff-tag--new {
  background: rgba(var(--v-theme-success), 0.16);
  color: rgb(var(--v-theme-success));
}

.p115-snapshot-item {
  transition: background-color 0.14s ease;
}

.p115-snapshot-item:hover {
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.04));
}
</style>
