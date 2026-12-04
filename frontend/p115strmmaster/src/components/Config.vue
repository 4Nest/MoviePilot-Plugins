<template>
  <div class="p115-root p115-config" :class="{ 'p115-config--embedded': embedded }">
    <div :class="embedded ? 'p115-config-embedded' : 'p115-dialog-card p115-config-shell'">
      <!-- 独立弹窗模式标题头 -->
      <div v-if="!embedded" class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-cog-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">115 STRM 全能助手配置</span>
        </div>
        <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="emit('close')">
          <v-icon icon="mdi-close" size="18" />
        </v-btn>
      </div>

      <!-- 主内容区 -->
      <div :class="embedded ? 'p115-config-body--embedded' : 'p115-config-body'">
        <transition name="p115-fade" appear>
          <v-alert v-if="message.text" :type="message.type" density="compact" class="mb-3 text-caption" variant="tonal"
            closable @click:close="message.text = ''">
            {{ message.text }}
          </v-alert>
        </transition>

        <transition name="p115-fade" mode="out-in">
          <v-skeleton-loader v-if="loading" key="skeleton" type="article, actions" />

          <div v-else key="content" class="p115-config-stack">
            <!-- 基础设置（清爽可折叠卡片） -->
            <div class="p115-surface">
              <div
                class="p115-section-head p115-section-head--collapsible"
                :class="{ 'is-collapsed': !isBasicConfigOpen }"
                role="button"
                tabindex="0"
                :aria-expanded="isBasicConfigOpen"
                @click="toggleBasicConfig"
                @keydown.enter.prevent="toggleBasicConfig"
                @keydown.space.prevent="toggleBasicConfig"
              >
                <div class="p115-section-head__lead">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-cog-outline" size="15" />
                  </span>
                  <span class="p115-section-head__title">基础设置</span>
                  <v-chip size="x-small" :color="config.enabled ? 'success' : 'default'" variant="tonal" label>
                    {{ config.enabled ? '已启用' : '未启用' }}
                  </v-chip>
                </div>
                <v-btn
                  icon
                  size="x-small"
                  variant="text"
                  :aria-label="isBasicConfigOpen ? '收起基础设置' : '展开基础设置'"
                  @click.stop="toggleBasicConfig"
                >
                  <v-icon :icon="isBasicConfigOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
                </v-btn>
              </div>

              <v-expand-transition>
                <div v-show="isBasicConfigOpen" class="p115-section-body">
                  <!-- 核心开关紧凑网格 -->
                  <div class="p115-switch-grid mb-4">
                    <v-switch v-model="config.enabled" label="启用插件" color="success" density="compact" hide-details />
                    <v-switch v-model="config.notify" label="发送通知" color="success" density="compact" hide-details />
                  </div>

                  <!-- 下拉选项行 -->
                  <v-row dense class="mb-1">
                    <v-col cols="12" md="4">
                      <v-select
                        v-model="config.strm_url_format"
                        label="STRM文件URL格式"
                        :items="[
                          { title: 'pickcode', value: 'pickcode' },
                          { title: 'pickcode + name', value: 'pickname' }
                        ]"
                        :hint="config.strm_url_template_enabled ? '已启用自定义模板时优先使用模板，模板渲染失败时将使用此设置作为后备方案' : '选择 STRM 文件的 URL 格式'"
                        persistent-hint
                        variant="outlined"
                        density="compact"
                        hide-details="auto"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-select
                        v-model="config.link_redirect_mode"
                        label="直链获取模式"
                        :items="[
                          { title: 'Cookie', value: 'cookie' },
                          { title: 'OpenAPI', value: 'open' }
                        ]"
                        variant="outlined"
                        density="compact"
                        hide-details="auto"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-select
                        v-model="config.language"
                        label="通知语言"
                        :items="[
                          { title: '简体中文', value: 'zh_CN' },
                          { title: '繁中台湾', value: 'zh_TW' },
                          { title: '繁中港澳', value: 'zh_HK' },
                          { title: '柔情猫娘', value: 'zh_CN_catgirl' },
                          { title: '粤韵风华', value: 'zh_yue' },
                          { title: '咚咚搬砖', value: 'zh_CN_dong' }
                        ]"
                        variant="outlined"
                        density="compact"
                        hide-details="auto"
                      />
                    </v-col>
                  </v-row>

                  <!-- 凭证与地址行 -->
                  <v-row dense class="mt-2">
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="config.cookies"
                        label="115 Cookie"
                        hint="点击图标切换显隐、复制或扫码"
                        persistent-hint
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                        :type="isCookieVisible ? 'text' : 'password'"
                      >
                        <template #append-inner>
                          <v-icon
                            :icon="isCookieVisible ? 'mdi-eye-off' : 'mdi-eye'"
                            :aria-label="isCookieVisible ? '隐藏Cookie' : '显示Cookie'"
                            :title="isCookieVisible ? '隐藏Cookie' : '显示Cookie'"
                            class="mr-1"
                            size="small"
                            @click="isCookieVisible = !isCookieVisible"
                          />
                          <v-icon
                            icon="mdi-content-copy"
                            :disabled="!config.cookies"
                            aria-label="复制Cookie"
                            title="复制Cookie到剪贴板"
                            size="small"
                            class="mr-1"
                            @click="copyCookieToClipboard"
                          />
                        </template>
                        <template #append>
                          <v-icon
                            icon="mdi-qrcode-scan"
                            :color="config.cookies ? 'success' : 'default'"
                            :aria-label="config.cookies ? '更新/更换Cookie (重新扫码)' : '扫码获取Cookie'"
                            :title="config.cookies ? '更新/更换Cookie (重新扫码)' : '扫码获取Cookie'"
                            @click="openQrCodeDialog"
                          />
                        </template>
                      </v-text-field>
                    </v-col>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="config.moviepilot_address"
                        label="STRM 文件内链接地址"
                        hint="留空时无法生成 STRM。点右侧图标自动填充当前站点地址。"
                        persistent-hint
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                      >
                        <template #append>
                          <v-icon
                            icon="mdi-web"
                            aria-label="使用当前站点地址"
                            title="使用当前站点地址"
                            color="info"
                            @click="setMoviePilotAddressToCurrentOrigin"
                          />
                        </template>
                      </v-text-field>
                    </v-col>
                  </v-row>

                  <!-- 扩展名行 -->
                  <v-row dense class="mt-2">
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="config.user_rmt_mediaext"
                        label="可整理媒体文件扩展名"
                        hint="支持的媒体文件扩展名，多个用逗号分隔"
                        persistent-hint
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                      />
                    </v-col>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="config.user_download_mediaext"
                        label="可下载媒体数据文件扩展名"
                        hint="下载的字幕等附属文件扩展名，多个用逗号分隔"
                        persistent-hint
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                      />
                    </v-col>
                  </v-row>
                </div>
              </v-expand-transition>
            </div>

            <!-- 主功能配置卡片 -->
            <div class="p115-surface">
              <!-- Neo 凹槽分段胶囊主分类切换 -->
              <div class="p115-section-head p115-category-bar">
                <div class="p115-segmented p115-segmented--full" role="tablist" aria-label="功能分类">
                  <button
                    v-for="tab in mainCategoryTabs"
                    :key="tab.value"
                    type="button"
                    role="tab"
                    class="p115-segmented__btn"
                    :class="{ 'is-active': mainCategory === tab.value }"
                    :aria-selected="mainCategory === tab.value"
                    @click="mainCategory = tab.value"
                  >
                    <v-icon :icon="tab.icon" size="15" />
                    <span>{{ tab.label }}</span>
                  </button>
                </div>
              </div>

              <!-- 主分类内容区域 -->
              <v-window v-model="mainCategory" :touch="false">
                <!-- STRM同步分类 -->
                <v-window-item value="category-strm">
                  <StrmSyncSection />
                </v-window-item>

                <!-- 网盘管理分类 -->
                <v-window-item value="category-pan">
                  <PanManagementSection />
                </v-window-item>

                <!-- 其他功能分类 -->
                <v-window-item value="category-other">
                  <OtherFeaturesSection />
                </v-window-item>

                <!-- 系统配置分类 -->
                <v-window-item value="category-system">
                  <SystemConfigSection />
                </v-window-item>
              </v-window>
            </div>
          </div>
        </transition>
      </div>

      <!-- 底部操作条 -->
      <div class="p115-action-bar" :class="{ 'p115-action-bar--sticky': embedded }">
        <v-btn color="default" variant="text" size="small" prepend-icon="mdi-arrow-left" @click="emit('switch')">
          {{ embedded ? '返回控制台' : '返回' }}
        </v-btn>
        <div class="p115-action-bar__group">
          <v-btn color="default" variant="tonal" size="small" prepend-icon="mdi-sync"
            @click="fullSyncConfirmDialog = true">
            全量同步
          </v-btn>
          <v-btn color="primary" variant="flat" size="small" class="px-4" prepend-icon="mdi-content-save"
            :loading="saveLoading" @click="saveConfig">
            保存配置
          </v-btn>
        </div>
      </div>
    </div>

    <!-- 全量同步确认对话框 -->
    <FullSyncConfirmDialog v-model="fullSyncConfirmDialog" :loading="syncLoading"
      :has-media-server-refresh="config.full_sync_media_server_refresh_enabled" @confirm="handleConfirmFullSync" />

    <!-- 目录选择器对话框 -->
    <DirSelectorDialog :dir-dialog="dirDialog" @load-dir="loadDirContent" @navigate-up="navigateToParentDir"
      @select-dir="selectDir" @confirm="confirmDirSelection" @close="closeDirDialog" />

    <!-- 手动整理确认对话框 -->
    <ManualTransferDialog :manual-transfer-dialog="manualTransferDialog" @confirm="confirmManualTransfer"
      @close="closeManualTransferDialog" />

    <!-- 115网盘扫码登录对话框 -->
    <QrCodeDialog :qr-dialog="qrDialog" :client-types="clientTypes" @refresh="refreshQrCode" @close="closeQrDialog" />

    <!-- 生活事件故障检查对话框 -->
    <LifeEventCheckDialog :life-event-check-dialog="lifeEventCheckDialog" @check="checkLifeEventStatus"
      @close="closeLifeEventCheckDialog" @copy-debug="copyDebugInfo" />
  </div>
</template>

<script setup>
import '../styles/neo-theme.css';
import { ref, reactive, computed, onMounted, watch, provide } from 'vue';
import { P115_STRM_HELPER_PLUGIN_ID } from '../utils/pluginId.js';
import { usePathManagement } from './composables/usePathManagement.js';
import { useQrCode } from './composables/useQrCode.js';
import { useDirSelector } from './composables/useDirSelector.js';
import { useSizeFormatter } from './composables/useSizeFormatter.js';
import QrCodeDialog from './dialogs/QrCodeDialog.vue';
import DirSelectorDialog from './dialogs/DirSelectorDialog.vue';
import LifeEventCheckDialog from './dialogs/LifeEventCheckDialog.vue';
import ManualTransferDialog from './dialogs/ManualTransferDialog.vue';
import FullSyncConfirmDialog from './dialogs/FullSyncConfirmDialog.vue';
import StrmSyncSection from './sections/StrmSyncSection.vue';
import PanManagementSection from './sections/PanManagementSection.vue';
import OtherFeaturesSection from './sections/OtherFeaturesSection.vue';
import SystemConfigSection from './sections/SystemConfigSection.vue';

const props = defineProps({
  api: {
    type: [Object, Function],
    required: true
  },
  initialConfig: {
    type: Object,
    default: () => ({})
  },
  embedded: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['save', 'close', 'switch']);

const PLUGIN_ID = P115_STRM_HELPER_PLUGIN_ID;

// 状态变量
const loading = ref(true);
const saveLoading = ref(false);
const syncLoading = ref(false);
const clearIdPathCacheLoading = ref(false);
const clearP115ClientCacheLoading = ref(false);
const clearIncrementSkipCacheLoading = ref(false);
const clearR302CacheLoading = ref(false);
// 主分类标签
const mainCategory = ref('category-strm');
const mainCategoryTabs = [
  { value: 'category-strm', label: 'STRM 同步', icon: 'mdi-file-link' },
  { value: 'category-pan', label: '网盘管理', icon: 'mdi-cloud-outline' },
  { value: 'category-other', label: '其他功能', icon: 'mdi-puzzle-outline' },
  { value: 'category-system', label: '系统配置', icon: 'mdi-tune-variant' },
];
const mediaservers = ref([]);
// 过滤出 Emby 类型的媒体服务器（用于同步删除功能）
const embyMediaservers = computed(() => {
  return mediaservers.value.filter(server => server.type === 'emby');
});
const isCookieVisible = ref(false);
const isTransferModuleEnhancementLocked = ref(true);
// 基础设置折叠状态（兼容历史数组持久化结构）
const basicConfigExpanded = ref((() => {
  try {
    const saved = localStorage.getItem('p115strmmaster_basic_config_expanded');
    return saved !== null ? JSON.parse(saved) : ['basic-config'];
  } catch (e) {
    return ['basic-config'];
  }
})());
const isBasicConfigOpen = computed(() =>
  Array.isArray(basicConfigExpanded.value)
    ? basicConfigExpanded.value.includes('basic-config')
    : Boolean(basicConfigExpanded.value)
);
const toggleBasicConfig = () => {
  basicConfigExpanded.value = isBasicConfigOpen.value ? [] : ['basic-config'];
};
const config = reactive({
  language: "zh_CN",
  enabled: false,
  notify: false,
  strm_url_format: 'pickcode',
  link_redirect_mode: 'cookie',
  cookies: '',
  password: '',
  moviepilot_address: '',
  user_rmt_mediaext: 'mp4,mkv,ts,iso,rmvb,avi,mov,mpeg,mpg,wmv,3gp,asf,m4v,flv,m2ts,tp,f4v',
  user_download_mediaext: 'srt,ssa,ass',
  transfer_monitor_enabled: false,
  transfer_monitor_scrape_metadata_enabled: false,
  transfer_monitor_scrape_metadata_exclude_paths: '',
  transfer_monitor_paths: '',
  transfer_mp_mediaserver_paths: '',
  transfer_monitor_media_server_refresh_enabled: false,
  transfer_monitor_media_server_refresh_delay: 0,
  transfer_monitor_emby_mediainfo_enabled: false,
  transfer_monitor_clouddrive2_enabled: false,
  transfer_monitor_remove_stale_strm: false,
  transfer_monitor_remove_stale_strm_dir: false,
  transfer_monitor_remove_stale_strm_file: false,
  transfer_monitor_mediaservers: [],
  timing_full_sync_strm: false,
  full_sync_overwrite_mode: "never",
  full_sync_remove_unless_strm: false,
  full_sync_remove_unless_dir: false,
  full_sync_remove_unless_file: false,
  full_sync_media_server_refresh_enabled: false,
  full_sync_media_server_refresh_delay: 0,
  full_sync_mediaservers: [],
  full_sync_auto_download_mediainfo_enabled: false,
  full_sync_strm_log: true,
  full_sync_batch_num: 5000,
  full_sync_process_num: 128,
  cron_full_sync_strm: '0 */7 * * *',
  full_sync_strm_paths: '',
  full_sync_iter_function: 'iter_files_with_path_skim',
  full_sync_min_file_size: 0,
  full_sync_process_rust: false,
  full_sync_remove_unless_max_threshold: 10,
  full_sync_remove_unless_stable_threshold: 5,
  full_sync_cleanup_confirm_mode: "none",
  increment_sync_strm_enabled: false,
  increment_sync_auto_download_mediainfo_enabled: false,
  increment_sync_cron: "0 * * * *",
  increment_sync_strm_paths: '',
  increment_sync_mp_mediaserver_paths: '',
  increment_sync_scrape_metadata_enabled: false,
  increment_sync_scrape_metadata_exclude_paths: '',
  increment_sync_media_server_refresh_enabled: false,
  increment_sync_media_server_refresh_delay: 0,
  increment_sync_mediaservers: [],
  increment_sync_emby_mediainfo_enabled: false,
  increment_sync_min_file_size: 0,
  increment_sync_second_level_dir_scan: false,
  increment_sync_itertree_timeout_seconds: 0,
  increment_sync_remove_unless_strm: false,
  increment_sync_remove_unless_dir: false,
  increment_sync_remove_unless_file: false,
  increment_sync_remove_unless_max_threshold: 10,
  increment_sync_remove_unless_stable_threshold: 5,
  monitor_life_enabled: false,
  monitor_life_auto_download_mediainfo_enabled: false,
  monitor_life_paths: '',
  monitor_life_mp_mediaserver_paths: '',
  monitor_life_media_server_refresh_enabled: false,
  monitor_life_media_server_refresh_delay: 0,
  monitor_life_mediaservers: [],
  monitor_life_emby_mediainfo_enabled: false,
  monitor_life_event_modes: [],
  monitor_life_scrape_metadata_enabled: false,
  monitor_life_scrape_metadata_exclude_paths: '',
  monitor_life_remove_mp_history: false,
  monitor_life_remove_mp_source: false,
  monitor_life_move_out_media_remove_local_strm: false,
  monitor_life_move_media_keep_old_strm: true,
  monitor_life_move_media_create_new_strm: true,
  monitor_life_move_media_mode: 'recreate',
  monitor_life_move_media_to_transfer_remove_local_strm: false,
  monitor_life_move_media_local_move_related_files: true,
  monitor_life_rename_auto_related_files: true,
  monitor_life_min_file_size: 0,
  monitor_life_transfer_stall_timeout_minutes: 60,
  api_strm_config: [],
  api_strm_mediaservers: [],
  api_strm_mp_mediaserver_paths: '',
  api_strm_scrape_metadata_enabled: false,
  api_strm_media_server_refresh_enabled: false,
  api_strm_media_server_refresh_delay: 0,
  clear_recyclebin_enabled: false,
  clear_receive_path_enabled: false,
  cron_clear: '0 */7 * * *',
  pan_transfer_enabled: false,
  pan_transfer_clouddrive2_config: { enabled: false, prefix: '' },
  pan_transfer_paths: '',
  pan_transfer_unrecognized_path: '',
  share_recieve_paths: [],
  offline_download_paths: [],
  directory_upload_enabled: false,
  directory_upload_mode: 'compatibility',
  directory_upload_uploadext: 'mp4,mkv,ts,iso,rmvb,avi,mov,mpeg,mpg,wmv,3gp,asf,m4v,flv,m2ts,tp,f4v',
  directory_upload_copyext: 'srt,ssa,ass',
  directory_upload_skip_bdmv_stream: true,
  directory_upload_path: [],
  directory_upload_clouddrive2_config: { enabled: false, prefix: '' },
  same_playback: false,
  p115_checkin_enabled: false,
  p115_checkin_time_range: '06:00-09:00',
  auto_delete_inferior_source_enabled: false,
  transfer_intercept_exists_enabled: false,
  strm_backup_enabled: false,
  strm_backup_items: [],
  upload_module_enhancement: false,
  upload_module_skip_slow_upload: false,
  upload_module_notify: true,
  upload_module_wait_time: 300,
  upload_module_wait_timeout: 3600,
  upload_module_skip_upload_wait_size: 0,
  upload_module_force_upload_wait_size: 0,
  upload_module_skip_slow_upload_size: 0,
  upload_module_recheck_secupload: false,
  upload_module_recheck_secupload_interval: 300,
  upload_open_result_notify: false,
  upload_offline_info: true,
  transfer_module_enhancement: false,
  pan_transfer_takeover: false,
  pan_transfer_linked_subtitle_audio: true,
  rename_dict_supplement_enabled: false,
  rename_dict_supplement_overwrite_mode: 'fill_missing',
  native_emby_mediainfo_enabled: false,
  sidebar_nav_keys: ['start'],
  strm_url_template_enabled: false,
  strm_url_template: '',
  strm_url_template_custom: '',
  strm_filename_template_enabled: false,
  strm_filename_template: '',
  strm_filename_template_custom: '',
  strm_generate_blacklist: [],
  mediainfo_download_whitelist: [],
  mediainfo_download_blacklist: [],
  strm_url_encode: false,
  storage_module: 'u115',
  sync_del_enabled: false,
  sync_del_notify: true,
  sync_del_source: false,
  sync_del_p115_library_path: '',
  sync_del_p115_force_delete_files: false,
  sync_del_remove_versions: false,
  sync_del_mediaservers: [],
  timeout_enabled: true,
  timeout_default_connect: 30,
  timeout_default_pool: 15,
  timeout_default_read: 60,
  timeout_default_write: 60,
  timeout_slow_connect: 30,
  timeout_slow_pool: 15,
  timeout_slow_read: 300,
  timeout_slow_write: 300,
});

// 消息提示
const message = reactive({
  text: '',
  type: 'info'
});

// 使用 composables
const pathMgmt = usePathManagement(config);
const {
  transferPaths, transferMpPaths, fullSyncPaths, incrementSyncPaths, incrementSyncMPPaths,
  monitorLifePaths, monitorLifeMpPaths, apiStrmPaths, apiStrmMPPaths, panTransferPaths,
  shareReceivePaths, offlineDownloadPaths, transferExcludePaths, incrementSyncExcludePaths,
  monitorLifeExcludePaths, directoryUploadPaths, syncDelLibraryPaths,
  generatePathsConfig,
  addPath, removePath, addPanTransferPath, removePanTransferPath,
  addShareReceivePath, removeShareReceivePath, addOfflineDownloadPath, removeOfflineDownloadPath,
} = pathMgmt;

const qrMgmt = useQrCode(props.api, config, message, PLUGIN_ID);
const {
  qrDialog, clientTypes,
  openQrCodeDialog, refreshQrCode, closeQrDialog,
} = qrMgmt;

const dirMgmt = useDirSelector(props.api, config, message, PLUGIN_ID, pathMgmt);
const {
  dirDialog,
  openDirSelector, loadDirContent, selectDir, navigateToParentDir, confirmDirSelection, closeDirDialog,
  openExcludeDirSelector, removeExcludePathEntry,
} = dirMgmt;

// 文件大小输入使用 ref，避免输入时 get 返回 formatBytes 导致内容被重写（如输入 "500M" 时被截断）
const skipUploadWaitSizeFormattedRef = ref('');
const forceUploadWaitSizeFormattedRef = ref('');
const skipSlowUploadSizeFormattedRef = ref('');
const fullSyncMinFileSizeFormattedRef = ref('');
const incrementSyncMinFileSizeFormattedRef = ref('');
const monitorLifeMinFileSizeFormattedRef = ref('');

const { parseSize, formatBytes } = useSizeFormatter();

const fullSyncConfirmDialog = ref(false);
const machineId = ref('');

// 生活事件故障检查对话框
const lifeEventCheckDialog = reactive({
  show: false,
  loading: false,
  error: null,
  result: null,
  startTime: '', // 拉取指定时间内的全部数据的开始时间（datetime-local 字符串）
});

// 手动整理对话框
const manualTransferDialog = reactive({
  show: false,
  loading: false,
  path: '',
  result: null, // { type: 'success' | 'error', title: string, message: string }
});

const manualTransfer = (index) => {
  if (index < 0 || index >= panTransferPaths.value.length) {
    message.text = '路径项不存在';
    message.type = 'error';
    return;
  }
  const pathItem = panTransferPaths.value[index];
  if (!pathItem) {
    message.text = '路径项不存在';
    message.type = 'error';
    return;
  }
  const path = pathItem.path;
  if (!path || typeof path !== 'string' || !path.trim()) {
    message.text = '请先配置网盘路径';
    message.type = 'warning';
    return;
  }
  Object.assign(manualTransferDialog, {
    path: path.trim(),
    loading: false,
    result: null,
    show: true
  });
};

const confirmManualTransfer = async () => {
  if (!manualTransferDialog.path) return;
  manualTransferDialog.loading = true;
  manualTransferDialog.result = null;
  try {
    const result = await props.api.post(`plugin/${PLUGIN_ID}/manual_transfer`, {
      path: manualTransferDialog.path
    });
    if (result.code === 0) {
      manualTransferDialog.result = {
        type: 'success',
        title: '整理任务已启动',
        message: '整理任务已在后台启动，正在执行中。您可以在日志中查看详细进度。'
      };
    } else {
      manualTransferDialog.result = {
        type: 'error',
        title: '启动失败',
        message: result.msg || '启动整理任务失败，请检查配置和网络连接。'
      };
    }
  } catch (error) {
    manualTransferDialog.result = {
      type: 'error',
      title: '启动失败',
      message: `启动整理任务时发生错误：${error.message || error}`
    };
  } finally {
    manualTransferDialog.loading = false;
  }
};

const closeManualTransferDialog = () => {
  Object.assign(manualTransferDialog, {
    show: false,
    path: '',
    loading: false,
    result: null
  });
};

const checkTransferModuleEnhancement = async () => {
  try {
    const result = await props.api.get(`plugin/${PLUGIN_ID}/check_feature?name=transfer_module_enhancement`);
    if (result && result.enabled === true) {
      isTransferModuleEnhancementLocked.value = false;
    } else {
      isTransferModuleEnhancementLocked.value = true;
      config.transfer_module_enhancement = false;
    }
  } catch (err) {
    isTransferModuleEnhancementLocked.value = true;
    config.transfer_module_enhancement = false;
    console.error('检查 "整理模块增强" 功能授权失败:', err);
  }
};

// 加载配置
const loadConfig = async () => {
  try {
    loading.value = true;
    const data = await props.api.get(`plugin/${PLUGIN_ID}/get_config`);
    if (data) {
      Object.assign(config, data);
      directoryUploadPaths.value = (Array.isArray(config.directory_upload_path) && config.directory_upload_path.length > 0)
        ? config.directory_upload_path.map(p => ({ src: p.src ?? '', dest_remote: p.dest_remote ?? '', dest_local: p.dest_local ?? '', dest_strm: p.dest_strm ?? '', delete: !!p.delete }))
        : [{ src: '', dest_remote: '', dest_local: '', dest_strm: '', delete: false }];
      if (data.mediaservers) {
        mediaservers.value = data.mediaservers;
      }
      // 确保 sync_del_mediaservers 如果是 null，转换为空数组以匹配前端显示
      if (config.sync_del_mediaservers === null || config.sync_del_mediaservers === undefined) {
        config.sync_del_mediaservers = [];
      }
      const p115LocalPaths = new Set();
      if (config.transfer_monitor_paths) {
        config.transfer_monitor_paths.split('\n')
          .map(p => p.split('#')[0]?.trim()).filter(p => p).forEach(p => p115LocalPaths.add(p));
      }
      if (config.full_sync_strm_paths) {
        config.full_sync_strm_paths.split('\n')
          .map(p => p.split('#')[0]?.trim()).filter(p => p).forEach(p => p115LocalPaths.add(p));
      }
      if (config.monitor_life_paths) {
        config.monitor_life_paths.split('\n')
          .map(p => p.split('#')[0]?.trim()).filter(p => p).forEach(p => p115LocalPaths.add(p));
      }
      // 文件大小输入框：从 config 同步到 ref，避免输入时被 formatBytes 重写
      skipUploadWaitSizeFormattedRef.value = (config.upload_module_skip_upload_wait_size > 0) ? formatBytes(config.upload_module_skip_upload_wait_size) : '';
      forceUploadWaitSizeFormattedRef.value = (config.upload_module_force_upload_wait_size > 0) ? formatBytes(config.upload_module_force_upload_wait_size) : '';
      skipSlowUploadSizeFormattedRef.value = (config.upload_module_skip_slow_upload_size > 0) ? formatBytes(config.upload_module_skip_slow_upload_size) : '';
      fullSyncMinFileSizeFormattedRef.value = (config.full_sync_min_file_size > 0) ? formatBytes(config.full_sync_min_file_size) : '';
      incrementSyncMinFileSizeFormattedRef.value = (config.increment_sync_min_file_size > 0) ? formatBytes(config.increment_sync_min_file_size) : '';
      monitorLifeMinFileSizeFormattedRef.value = (config.monitor_life_min_file_size > 0) ? formatBytes(config.monitor_life_min_file_size) : '';
    }
  } catch (err) {
    console.error('加载配置失败:', err);
    message.text = `加载配置失败: ${err.message || '未知错误'}`;
    message.type = 'error';
  } finally {
    loading.value = false;
  }
};

// 保存配置
const saveConfig = async () => {
  saveLoading.value = true;
  message.text = '';
  message.type = 'info';
  try {
    config.moviepilot_address = config.moviepilot_address?.trim() || null;
    // 文件大小输入框：从 ref 同步到 config 再提交
    config.upload_module_skip_upload_wait_size = parseSize(skipUploadWaitSizeFormattedRef.value) || 0;
    config.upload_module_force_upload_wait_size = parseSize(forceUploadWaitSizeFormattedRef.value) || 0;
    config.upload_module_skip_slow_upload_size = parseSize(skipSlowUploadSizeFormattedRef.value) || 0;
    config.full_sync_min_file_size = parseSize(fullSyncMinFileSizeFormattedRef.value) || 0;
    config.increment_sync_min_file_size = parseSize(incrementSyncMinFileSizeFormattedRef.value) || 0;
    config.monitor_life_min_file_size = parseSize(monitorLifeMinFileSizeFormattedRef.value) || 0;
    config.transfer_monitor_paths = generatePathsConfig(transferPaths.value, 'transfer');
    config.transfer_mp_mediaserver_paths = generatePathsConfig(transferMpPaths.value, 'mp');
    config.full_sync_strm_paths = generatePathsConfig(fullSyncPaths.value, 'fullSync');
    config.increment_sync_strm_paths = generatePathsConfig(incrementSyncPaths.value, 'incrementSync');
    config.increment_sync_mp_mediaserver_paths = generatePathsConfig(incrementSyncMPPaths.value, 'increment-mp');
    config.monitor_life_paths = generatePathsConfig(monitorLifePaths.value, 'monitorLife');
    config.monitor_life_mp_mediaserver_paths = generatePathsConfig(monitorLifeMpPaths.value, 'monitorLifeMp');
    config.api_strm_config = apiStrmPaths.value
      .filter(p => p.local?.trim() && p.remote?.trim())
      .map(p => ({ local_path: p.local.trim(), pan_path: p.remote.trim() }));
    config.api_strm_mp_mediaserver_paths = generatePathsConfig(apiStrmMPPaths.value, 'apiStrm-mp');
    config.sync_del_p115_library_path = syncDelLibraryPaths.value
      .filter(p => p.mediaserver?.trim() || p.moviepilot?.trim() || p.p115?.trim())
      .map(p => `${p.mediaserver || ''}#${p.moviepilot || ''}#${p.p115 || ''}`)
      .join('\n');
    // 处理 sync_del_mediaservers：如果数组为空，转换为 null 以匹配后端的 Optional[List[str]]
    if (Array.isArray(config.sync_del_mediaservers) && config.sync_del_mediaservers.length === 0) {
      config.sync_del_mediaservers = null;
    }
    config.pan_transfer_paths = generatePathsConfig(panTransferPaths.value, 'panTransfer');
    config.share_recieve_paths = shareReceivePaths.value.filter(p => p.path?.trim()).map(p => p.path);
    config.offline_download_paths = offlineDownloadPaths.value.filter(p => p.path?.trim()).map(p => p.path);
    config.directory_upload_path = directoryUploadPaths.value.filter(p => p.src?.trim() || p.dest_remote?.trim() || p.dest_local?.trim() || p.dest_strm?.trim());
    emit('save', JSON.parse(JSON.stringify(config)));
    message.text = '配置已发送保存请求，请稍候...';
    message.type = 'info';
  } catch (err) {
    console.error('发送保存事件时出错:', err);
    message.text = `发送保存请求时出错: ${err.message || '未知错误'}`;
    message.type = 'error';
  } finally {
    saveLoading.value = false;
    setTimeout(() => {
      if (message.type === 'info' || message.type === 'error') {
        message.text = '';
      }
    }, 5000);
  }
};

const getMachineId = async () => {
  machineId.value = '正在获取...';
  try {
    const result = await props.api.get(`plugin/${PLUGIN_ID}/get_machine_id`);
    if (result && result.machine_id) {
      machineId.value = result.machine_id;
      message.text = '设备ID获取成功！';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || '未能获取设备ID');
    }
  } catch (err) {
    machineId.value = '获取失败，请重试';
    message.text = `获取设备ID失败: ${err.message || '未知错误'}`;
    message.type = 'error';
  }
  setTimeout(() => {
    if (message.type === 'success' || message.type === 'info') {
      message.text = '';
    }
  }, 3000);
};

const handleConfirmFullSync = async () => {
  fullSyncConfirmDialog.value = false;
  await triggerFullSync();
};

const triggerFullSync = async () => {
  syncLoading.value = true;
  message.text = '';
  try {
    if (!config.enabled) throw new Error('插件未启用，请先启用插件');
    if (!config.cookies || config.cookies.trim() === '') throw new Error('请先设置115 Cookie');
    config.full_sync_strm_paths = generatePathsConfig(fullSyncPaths.value, 'fullSync');
    if (!config.full_sync_strm_paths) throw new Error('请先配置全量同步路径');

    const result = await props.api.post(`plugin/${PLUGIN_ID}/full_sync`);
    if (result && result.code === 0) {
      message.text = result.msg || '全量同步任务已启动';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || '启动全量同步失败');
    }
  } catch (err) {
    message.text = `启动全量同步失败: ${err.message || '未知错误'}`;
    message.type = 'error';
    console.error('启动全量同步失败:', err);
  } finally {
    syncLoading.value = false;
  }
};

// 清理文件路径ID缓存
const clearIdPathCache = async () => {
  clearIdPathCacheLoading.value = true;
  message.text = '';
  try {
    const result = await props.api.post(`plugin/${PLUGIN_ID}/clear_id_path_cache`);
    if (result && result.code === 0) {
      message.text = result.msg || '文件路径ID缓存清理成功';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || '文件路径ID缓存清理失败');
    }
  } catch (err) {
    message.text = `文件路径ID缓存清理失败: ${err.message || '未知错误'}`;
    message.type = 'error';
    console.error('文件路径ID缓存清理失败:', err);
  } finally {
    clearIdPathCacheLoading.value = false;
    setTimeout(() => {
      if (message.type === 'success' || message.type === 'error') {
        message.text = '';
      }
    }, 3000);
  }
};

const clearP115ClientCache = async () => {
  clearP115ClientCacheLoading.value = true;
  message.text = '';
  try {
    const result = await props.api.post(`plugin/${PLUGIN_ID}/clear_p115client_cache`);
    if (result && result.code === 0) {
      message.text = result.msg || 'P115Client 缓存清理成功';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || 'P115Client 缓存清理失败');
    }
  } catch (err) {
    message.text = `P115Client 缓存清理失败: ${err.message || '未知错误'}`;
    message.type = 'error';
    console.error('P115Client 缓存清理失败:', err);
  } finally {
    clearP115ClientCacheLoading.value = false;
    setTimeout(() => {
      if (message.type === 'success' || message.type === 'error') {
        message.text = '';
      }
    }, 3000);
  }
};

// 清理增量同步跳过路径缓存
const clearIncrementSkipCache = async () => {
  clearIncrementSkipCacheLoading.value = true;
  message.text = '';
  try {
    const result = await props.api.post(`plugin/${PLUGIN_ID}/clear_increment_skip_cache`);
    if (result && result.code === 0) {
      message.text = result.msg || '增量同步跳过路径缓存清理成功';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || '增量同步跳过路径缓存清理失败');
    }
  } catch (err) {
    message.text = `增量同步跳过路径缓存清理失败: ${err.message || '未知错误'}`;
    message.type = 'error';
    console.error('增量同步跳过路径缓存清理失败:', err);
  } finally {
    clearIncrementSkipCacheLoading.value = false;
    setTimeout(() => {
      if (message.type === 'success' || message.type === 'error') {
        message.text = '';
      }
    }, 3000);
  }
};

// 清理302跳转缓存
const clearR302Cache = async () => {
  clearR302CacheLoading.value = true;
  message.text = '';
  try {
    const result = await props.api.post(`plugin/${PLUGIN_ID}/clear_302_cache`);
    if (result && result.code === 0) {
      message.text = result.msg || '302跳转缓存清理成功';
      message.type = 'success';
    } else {
      throw new Error(result?.msg || '302跳转缓存清理失败');
    }
  } catch (err) {
    message.text = `302跳转缓存清理失败: ${err.message || '未知错误'}`;
    message.type = 'error';
    console.error('302跳转缓存清理失败:', err);
  } finally {
    clearR302CacheLoading.value = false;
    setTimeout(() => {
      if (message.type === 'success' || message.type === 'error') {
        message.text = '';
      }
    }, 3000);
  }
};

const copyCookieToClipboard = async () => {
  if (!config.cookies) { message.text = 'Cookie为空，无法复制。'; message.type = 'warning'; return; }
  try {
    await navigator.clipboard.writeText(config.cookies);
    message.text = 'Cookie已复制到剪贴板！';
    message.type = 'success';
  } catch (err) {
    console.error('复制Cookie失败:', err);
    message.text = '复制Cookie失败。请检查浏览器权限或确保通过HTTPS访问，或尝试手动复制。';
    message.type = 'error';
  }
  setTimeout(() => { if (message.type === 'success' || message.type === 'warning' || message.type === 'error') message.text = ''; }, 3000);
};

// 生活事件故障检查
const checkLifeEventStatus = async () => {
  lifeEventCheckDialog.show = true;
  lifeEventCheckDialog.loading = true;
  lifeEventCheckDialog.error = null;
  lifeEventCheckDialog.result = null;

  const body = {};
  const startTimeStr = (lifeEventCheckDialog.startTime || '').trim();
  if (startTimeStr) {
    const startDate = new Date(startTimeStr);
    if (!Number.isNaN(startDate.getTime())) {
      body.start_time = Math.floor(startDate.getTime() / 1000);
    }
  }

  try {
    const response = await props.api.post(
      `plugin/${PLUGIN_ID}/check_life_event_status`,
      Object.keys(body).length ? body : undefined
    );
    if (response.code === 0) {
      lifeEventCheckDialog.result = response;
    } else {
      lifeEventCheckDialog.error = response.msg || '检查失败';
    }
  } catch (error) {
    lifeEventCheckDialog.error = error.message || '检查时发生错误';
  } finally {
    lifeEventCheckDialog.loading = false;
  }
};

const closeLifeEventCheckDialog = () => {
  lifeEventCheckDialog.show = false;
  lifeEventCheckDialog.error = null;
  lifeEventCheckDialog.result = null;
  // 不重置 startTime，方便用户再次打开时沿用
};

const copyDebugInfo = async () => {
  if (lifeEventCheckDialog.result?.data?.debug_info) {
    try {
      await navigator.clipboard.writeText(lifeEventCheckDialog.result.data.debug_info);
      message.text = '调试信息已复制到剪贴板';
      message.type = 'success';
    } catch (error) {
      message.text = '复制失败，请手动选择文本复制';
      message.type = 'error';
    }
  }
};

onMounted(async () => {
  await loadConfig();
  await checkTransferModuleEnhancement();
});


// 监听基础设置折叠状态变化并保存到 localStorage
watch(basicConfigExpanded, (newVal) => {
  localStorage.setItem('p115strmmaster_basic_config_expanded', JSON.stringify(newVal));
}, { deep: true });

const setMoviePilotAddressToCurrentOrigin = () => {
  if (window && window.location && window.location.origin) {
    config.moviepilot_address = window.location.origin;
    message.text = 'MoviePilot地址已设置为当前站点地址！';
    message.type = 'success';
  } else {
    message.text = '无法获取当前站点地址。';
    message.type = 'error';
  }
  setTimeout(() => {
    if (message.type === 'success' || message.type === 'error') {
      message.text = '';
    }
  }, 3000);
};

provide('config', config);
provide('message', message);
provide('api', props.api);
provide('PLUGIN_ID', PLUGIN_ID);
provide('mediaservers', mediaservers);
provide('embyMediaservers', embyMediaservers);

// Path refs
provide('transferPaths', transferPaths);
provide('transferMpPaths', transferMpPaths);
provide('fullSyncPaths', fullSyncPaths);
provide('incrementSyncPaths', incrementSyncPaths);
provide('incrementSyncMPPaths', incrementSyncMPPaths);
provide('monitorLifePaths', monitorLifePaths);
provide('monitorLifeMpPaths', monitorLifeMpPaths);
provide('apiStrmPaths', apiStrmPaths);
provide('apiStrmMPPaths', apiStrmMPPaths);
provide('panTransferPaths', panTransferPaths);
provide('shareReceivePaths', shareReceivePaths);
provide('offlineDownloadPaths', offlineDownloadPaths);
provide('transferExcludePaths', transferExcludePaths);
provide('incrementSyncExcludePaths', incrementSyncExcludePaths);
provide('monitorLifeExcludePaths', monitorLifeExcludePaths);
provide('directoryUploadPaths', directoryUploadPaths);
provide('syncDelLibraryPaths', syncDelLibraryPaths);

// Path actions
provide('addPath', addPath);
provide('removePath', removePath);
provide('addPanTransferPath', addPanTransferPath);
provide('removePanTransferPath', removePanTransferPath);
provide('addShareReceivePath', addShareReceivePath);
provide('removeShareReceivePath', removeShareReceivePath);
provide('addOfflineDownloadPath', addOfflineDownloadPath);
provide('removeOfflineDownloadPath', removeOfflineDownloadPath);
provide('generatePathsConfig', generatePathsConfig);

// Dir selector
provide('openDirSelector', openDirSelector);
provide('openExcludeDirSelector', openExcludeDirSelector);
provide('removeExcludePathEntry', removeExcludePathEntry);

// Size
provide('parseSize', parseSize);
provide('formatBytes', formatBytes);
provide('skipUploadWaitSizeFormattedRef', skipUploadWaitSizeFormattedRef);
provide('forceUploadWaitSizeFormattedRef', forceUploadWaitSizeFormattedRef);
provide('skipSlowUploadSizeFormattedRef', skipSlowUploadSizeFormattedRef);
provide('fullSyncMinFileSizeFormattedRef', fullSyncMinFileSizeFormattedRef);
provide('incrementSyncMinFileSizeFormattedRef', incrementSyncMinFileSizeFormattedRef);
provide('monitorLifeMinFileSizeFormattedRef', monitorLifeMinFileSizeFormattedRef);

// Loading states
provide('syncLoading', syncLoading);
provide('clearIdPathCacheLoading', clearIdPathCacheLoading);
provide('clearP115ClientCacheLoading', clearP115ClientCacheLoading);
provide('clearIncrementSkipCacheLoading', clearIncrementSkipCacheLoading);
provide('clearR302CacheLoading', clearR302CacheLoading);

// UI states
provide('isTransferModuleEnhancementLocked', isTransferModuleEnhancementLocked);
provide('isCookieVisible', isCookieVisible);

// Actions
provide('triggerFullSync', triggerFullSync);
provide('clearIdPathCache', clearIdPathCache);
provide('clearP115ClientCache', clearP115ClientCache);
provide('clearIncrementSkipCache', clearIncrementSkipCache);
provide('clearR302Cache', clearR302Cache);
provide('checkLifeEventStatus', checkLifeEventStatus);
provide('manualTransfer', manualTransfer);
provide('getMachineId', getMachineId);
provide('copyDebugInfo', copyDebugInfo);

// Dialog states
provide('fullSyncConfirmDialog', fullSyncConfirmDialog);
provide('lifeEventCheckDialog', lifeEventCheckDialog);
provide('machineId', machineId);

</script>

<style scoped>
/* ==========================================================================
 * Config.vue 局部布局补充（零 Vuetify / MDI 类选择器，主体视觉复用 neo-theme.css）
 * ========================================================================== */
.p115-config {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.p115-config--embedded {
  height: auto;
  overflow: visible;
}

.p115-config-embedded {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.p115-config-shell {
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  width: 100%;
  min-height: 0;
}

.p115-config-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 20px;
  -webkit-overflow-scrolling: touch;
}

.p115-config-body--embedded {
  width: 100%;
  min-width: 0;
}

.p115-config-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.p115-section-head--collapsible {
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.p115-section-head--collapsible:hover {
  background-color: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.03));
}

.p115-section-head--collapsible.is-collapsed {
  border-bottom-color: transparent;
}

.p115-section-head__lead {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.p115-section-body {
  padding: 16px;
}

.p115-category-bar {
  padding: 10px 14px;
}

.p115-action-bar__group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.p115-fade-enter-active {
  transition: opacity 0.2s ease;
}

.p115-fade-leave-active {
  transition: opacity 0.14s ease;
}

.p115-fade-enter-from,
.p115-fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .p115-config-shell {
    flex: 1 1 auto;
    max-height: none;
    height: 100%;
  }
}

@media (max-width: 640px) {
  .p115-config-body {
    padding: 12px 14px;
  }

  .p115-section-body {
    padding: 12px;
  }

  .p115-category-bar {
    padding: 8px 10px;
  }
}
</style>
