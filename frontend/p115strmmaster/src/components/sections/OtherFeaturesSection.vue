<template>
  <div class="p115-section-wrap">
    <!-- 轻量二级子分类胶囊导航 -->
    <div class="p115-subnav" role="tablist" aria-label="其他功能子分类">
      <button
        v-for="tab in otherSubTabs"
        :key="tab.value"
        type="button"
        role="tab"
        class="p115-subnav__btn"
        :class="{ 'is-active': otherSubTab === tab.value }"
        :aria-selected="otherSubTab === tab.value"
        @click="otherSubTab = tab.value"
      >
        <v-icon :icon="tab.icon" size="15" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <v-window v-model="otherSubTab" :touch="false">
      <!-- 同步删除 -->
      <v-window-item value="tab-sync-del">
        <div class="p115-tab-pane">
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.sync_del_enabled" label="启用同步删除" color="warning" density="compact" hide-details />
            <v-switch v-model="config.sync_del_notify" label="发送通知" color="success" density="compact" hide-details />
            <v-switch v-model="config.sync_del_source" label="删除源文件" color="error" density="compact" hide-details />
            <v-switch v-model="config.sync_del_p115_force_delete_files" label="强制删除文件" color="warning"
              density="compact" hide-details />
          </div>

          <v-row dense class="mb-3">
            <v-col cols="12" md="6">
              <v-switch v-model="config.sync_del_remove_versions" label="开启多版本删除" color="info" density="compact"
                hint="请查看下方警告提示了解详细说明" persistent-hint />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="config.sync_del_mediaservers" label="媒体服务器" :items="embyMediaservers" multiple
                variant="outlined" density="compact" chips closable-chips hide-details="auto"
                hint="用于获取TMDB ID，仅支持Emby" persistent-hint />
            </v-col>
          </v-row>

          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-swap-outline" size="15" />
              </span>
              <span class="p115-section-head__title">路径映射配置</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(path, index) in syncDelLibraryPaths" :key="`sync-del-${index}`"
                  class="p115-path-row mb-2">
                  <v-row dense align="start">
                    <v-col cols="12" md="4">
                      <v-text-field v-model="path.mediaserver" label="媒体服务器STRM路径" density="compact"
                        variant="outlined" hint="例如：/media/strm" persistent-hint hide-details="auto" />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field v-model="path.moviepilot" label="MoviePilot路径" density="compact" variant="outlined"
                        hint="例如：/mnt/strm" persistent-hint hide-details="auto" append-icon="mdi-folder-home"
                        @click:append="openDirSelector(index, 'local', 'syncDelLibrary', 'moviepilot')" />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field v-model="path.p115" label="115网盘媒体库路径" density="compact" variant="outlined"
                        hint="例如：/影视" persistent-hint hide-details="auto" append-icon="mdi-cloud"
                        @click:append="openDirSelector(index, 'remote', 'syncDelLibrary', 'p115')" />
                    </v-col>
                  </v-row>
                  <div class="d-flex justify-end mt-2">
                    <v-btn icon size="x-small" variant="text" color="error" title="删除此路径映射"
                      @click="removePath(index, 'syncDelLibrary')">
                      <v-icon icon="mdi-delete-outline" size="18" />
                    </v-btn>
                  </div>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('syncDelLibrary')">
                  添加路径映射
                </v-btn>
              </div>
            </div>
          </div>

          <div class="p115-callout mb-3">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">关于路径映射</div>
              <div class="p115-callout__desc">
                <div>• <strong>媒体服务器STRM路径：</strong>媒体服务器中STRM文件的实际路径</div>
                <div>• <strong>MoviePilot路径：</strong>MoviePilot中对应的路径</div>
                <div>• <strong>115网盘媒体库路径：</strong>115网盘中媒体库的路径</div>
              </div>
            </div>
          </div>

          <div class="p115-callout p115-callout--warning">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">注意事项</div>
              <div class="p115-callout__desc">
                <div>• 不正确配置会导致查询不到转移记录！</div>
                <div>• 需要使用神医助手PRO且版本在v3.0.0.3及以上或神医助手社区版且版本在v2.0.0.27及以上！</div>
                <div>• 同步删除多版本功能需要使用助手Pro v3.0.0.22才支持！</div>
                <div>•
                  <strong>开启多版本删除：</strong>开启后会将电影和电视剧季删除通过神医返回的路径改为电影单部/电视剧单集删除，从而防止误删其它版本，如果无多版本电影和电视剧季删除的需求，推荐关闭此按钮，提升删除效率
                </div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 定期清理 -->
      <v-window-item value="tab-cleanup">
        <div class="p115-tab-pane">
          <div class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc">注意，清空 回收站/最近接收 后文件不可恢复，如果产生重要数据丢失本程序不负责！</div>
            </div>
          </div>

          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.clear_recyclebin_enabled" label="清空回收站" color="error" density="compact"
              hide-details />
            <v-switch v-model="config.clear_receive_path_enabled" label="清空最近接收目录" color="error" density="compact"
              hide-details />
          </div>

          <v-row dense>
            <v-col cols="12" md="6">
              <v-text-field v-model="config.password" label="115访问密码" hint="115网盘安全密码" persistent-hint type="password"
                density="compact" variant="outlined" hide-details="auto" />
            </v-col>
            <v-col cols="12" md="6">
              <VCronField v-model="config.cron_clear" label="清理周期" hint="设置清理任务的执行周期" persistent-hint
                variant="outlined" density="compact" />
            </v-col>
          </v-row>
        </div>
      </v-window-item>

      <!-- 多端播放 -->
      <v-window-item value="tab-same-playback">
        <div class="p115-tab-pane">
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.same_playback" label="启用多端播放" color="info" density="compact" hide-details />
          </div>

          <div class="p115-callout mb-3">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">多设备同步播放</div>
              <div class="p115-callout__desc">支持多个设备同时播放同一影片</div>
            </div>
          </div>

          <div class="p115-callout p115-callout--warning">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">使用限制</div>
              <div class="p115-callout__desc">
                <div>• 最多支持双IP同时播放</div>
                <div>• 禁止多IP滥用</div>
                <div>• 违规操作可能导致账号封禁</div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 115 签到 -->
      <v-window-item value="tab-p115-checkin">
        <div class="p115-tab-pane">
          <v-row dense align="start" class="mb-3">
            <v-col cols="12" md="4">
              <div class="p115-switch-grid">
                <v-switch v-model="config.p115_checkin_enabled" label="115 每日签到" color="primary" density="compact"
                  hide-details />
              </div>
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field v-model="config.p115_checkin_time_range" label="签到随机时间段"
                hint="格式 HH:MM-HH:MM，例如 06:30-09:45" persistent-hint density="compact" variant="outlined"
                hide-details="auto" />
            </v-col>
          </v-row>

          <div class="p115-callout">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">115 签到</div>
              <div class="p115-callout__desc">
                <div>• 无需额外账号，使用已配置的 115 Cookie 自动签到</div>
                <div>• 启用后将在设定时间窗口内<strong>每天随机一刻</strong>执行一次签到</div>
                <div>• 签到功能不支持 web 类型 Cookie，请使用其他客户端类型扫码登录</div>
                <div>• 也可在 Telegram 等渠道发送 <code>/p115_checkin</code> 手动触发签到</div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 实用工具 -->
      <v-window-item value="tab-utility">
        <div class="p115-tab-pane">
          <!-- 功能 1: 自动删除低质量源文件 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                <v-icon icon="mdi-delete-alert" size="15" />
              </span>
              <span class="p115-section-head__title">自动删除低质量源文件</span>
            </div>
            <div class="p115-panel-body">
              <v-switch v-model="config.auto_delete_inferior_source_enabled" label="启用功能" color="warning"
                density="compact" hide-details class="mb-3" />
              <div class="p115-callout p115-callout--warning">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-alert-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    <strong>注意：</strong>按文件大小整理失败时（媒体库已存在更高质量文件），自动删除源文件<br>
                    支持所有存储类型：本地、115网盘、CloudDrive
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 功能 2: 媒体库已存在时拦截整理 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
                <v-icon icon="mdi-cancel" size="15" />
              </span>
              <span class="p115-section-head__title">媒体库已存在时拦截整理</span>
            </div>
            <div class="p115-panel-body">
              <v-switch v-model="config.transfer_intercept_exists_enabled" label="启用功能" color="error"
                density="compact" hide-details class="mb-3" />
              <div class="p115-callout p115-callout--error">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
                  <v-icon icon="mdi-alert-circle-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    整理前查询所有媒体服务器，若已存在则立即终止并记录失败<br>
                    <strong>生效条件：</strong>目标路径尚无同名文件时触发（首次入库场景）<br>
                    若目标文件已存在，覆盖检查会优先介入，本功能不会触发<br>
                    <strong>注意：</strong>每次整理均会请求媒体服务器，需确保媒体已完成刮削入库
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 本地 STRM 备份 -->
      <v-window-item value="tab-strm-backup">
        <div class="p115-tab-pane">
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.strm_backup_enabled" label="启用 STRM 备份" color="primary" density="compact"
              hide-details />
          </div>

          <div v-for="(item, index) in strmBackupItems" :key="`backup-${index}`" class="p115-surface mb-4">
            <div class="p115-section-head justify-space-between">
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm">
                  <v-icon icon="mdi-archive-outline" size="15" />
                </span>
                <span class="p115-section-head__title text-truncate">{{ item.name || `备份任务 ${index + 1}` }}</span>
              </div>
              <v-btn icon size="x-small" color="error" variant="text" title="删除此任务"
                @click="removeBackupItem(index)">
                <v-icon icon="mdi-delete-outline" size="18" />
              </v-btn>
            </div>
            <div class="p115-panel-body">
              <v-row dense class="mb-2">
                <v-col cols="12" md="4">
                  <v-text-field v-model="item.name" label="任务名称" density="compact" variant="outlined"
                    hint="备份任务名称，用于标识" persistent-hint hide-details="auto" />
                </v-col>
                <v-col cols="12" md="4">
                  <v-select v-model="item.target_type" label="备份目标" :items="[
                    { title: '本地目录', value: 'local' },
                    { title: '115网盘', value: 'cloud' }
                  ]" density="compact" variant="outlined" hide-details />
                </v-col>
                <v-col cols="12" md="4" class="d-flex align-center">
                  <v-switch v-model="item.enabled" label="启用" color="success" density="compact" hide-details />
                </v-col>
              </v-row>

              <div class="mt-3 mb-3">
                <div class="p115-group-label">源目录列表</div>
                <div v-for="(sp, spIndex) in item.source_paths" :key="`sp-${index}-${spIndex}`"
                  class="p115-path-row mb-2 d-flex align-center ga-2">
                  <v-text-field v-model="item.source_paths[spIndex]" label="源目录路径" density="compact"
                    variant="outlined" hide-details class="flex-grow-1" append-icon="mdi-folder-home"
                    @click:append="openDirSelector(index, 'local', 'backupSourcePath', String(spIndex))" />
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此目录"
                    @click="removeSourcePath(index, spIndex)">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary" class="mt-1"
                  @click="addSourcePath(index)">
                  添加目录
                </v-btn>
              </div>

              <v-row v-if="item.target_type === 'local'" dense class="mb-2">
                <v-col cols="12">
                  <v-text-field v-model="item.local_target_path" label="本地备份目录" density="compact" variant="outlined"
                    hint="备份文件存放的本地目录" persistent-hint hide-details="auto" append-icon="mdi-folder-home"
                    @click:append="openDirSelector(index, 'local', 'backupItems', 'local_target_path')" />
                </v-col>
              </v-row>

              <v-row v-if="item.target_type === 'cloud'" dense class="mb-2">
                <v-col cols="12">
                  <v-text-field v-model="item.cloud_target_path" label="115网盘备份目录" density="compact"
                    variant="outlined" hint="备份文件存放的115网盘目录" persistent-hint hide-details="auto" append-icon="mdi-cloud"
                    @click:append="openDirSelector(index, 'remote', 'backupItems', 'cloud_target_path')" />
                </v-col>
              </v-row>

              <v-row dense class="mt-2">
                <v-col cols="12" md="4" class="d-flex align-center">
                  <v-switch v-model="item.timing_enabled" label="定时备份" color="info" density="compact" hide-details />
                </v-col>
                <v-col v-if="item.timing_enabled" cols="12" md="4">
                  <VCronField v-model="item.cron" label="备份周期" density="compact" variant="outlined"
                    hint="设置备份任务的执行周期" persistent-hint />
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field v-model.number="item.retain_count" label="保留备份数" type="number" density="compact"
                    variant="outlined" :min="1" hint="保留最近N个备份" persistent-hint hide-details="auto" />
                </v-col>
              </v-row>

              <div class="d-flex flex-wrap ga-2 mt-3">
                <v-btn size="small" color="primary" variant="flat" prepend-icon="mdi-backup-restore"
                  :loading="backupLoading[item.name]" :disabled="!item.name" @click="triggerBackup(item.name)">
                  立即备份
                </v-btn>
                <v-btn size="small" color="default" variant="tonal" prepend-icon="mdi-format-list-bulleted"
                  :disabled="!item.name" @click="listBackups(item.name)">
                  查看备份
                </v-btn>
              </div>
            </div>
          </div>

          <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary" @click="addBackupItem">
            添加备份任务
          </v-btn>

          <div class="p115-callout mt-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">STRM 备份说明</div>
              <div class="p115-callout__desc">
                <div>• 支持将本地 STRM 目录打包为 tar.gz 备份文件</div>
                <div>• 支持备份到本地目录或上传到 115 网盘</div>
                <div>• 支持定时自动备份和手动立即备份</div>
                <div>• 可设置保留备份数量，自动清理旧备份</div>
                <div>• 支持从备份文件一键恢复</div>
              </div>
            </div>
          </div>

          <!-- 备份列表对话框 -->
          <v-dialog v-model="backupListDialog" max-width="800">
            <div class="p115-dialog-card">
              <div class="p115-dialog-head">
                <div class="p115-dialog-head__left">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-archive-outline" size="16" />
                  </span>
                  <span class="p115-dialog-head__title text-truncate">备份列表 - {{ currentListTaskName }}</span>
                </div>
                <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="backupListDialog = false">
                  <v-icon icon="mdi-close" size="18" />
                </v-btn>
              </div>
              <div class="p115-dialog-body">
                <v-data-table :headers="backupListHeaders" :items="backupListData" density="compact"
                  :loading="backupListLoading" no-data-text="暂无备份记录" items-per-page-text="每页条数">
                  <template #item.file_size="{ item }">
                    <span class="p115-tabular">{{ formatBytes(item.file_size) }}</span>
                  </template>
                  <template #item.actions="{ item }">
                    <v-btn size="small" color="warning" variant="tonal" @click="showRestoreConfirm(item)">
                      恢复
                    </v-btn>
                  </template>
                </v-data-table>
              </div>
            </div>
          </v-dialog>

          <!-- 确认恢复对话框 -->
          <v-dialog v-model="restoreConfirmDialog" max-width="480" persistent>
            <div class="p115-dialog-card">
              <div class="p115-dialog-head">
                <div class="p115-dialog-head__left">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                    <v-icon icon="mdi-alert-circle-outline" size="16" />
                  </span>
                  <span class="p115-dialog-head__title">确认恢复</span>
                </div>
                <v-btn icon size="x-small" variant="text" aria-label="关闭" :disabled="restoreConfirmLoading"
                  @click="restoreConfirmDialog = false">
                  <v-icon icon="mdi-close" size="18" />
                </v-btn>
              </div>
              <div class="p115-dialog-body">
                <div class="text-body-2 mb-2">确定要从备份 <strong>{{ restoreTarget?.filename }}</strong> 恢复吗？</div>
                <div class="text-caption text-medium-emphasis">恢复操作将解压备份文件到源目录，同名文件会被覆盖</div>
              </div>
              <div class="p115-dialog-foot">
                <v-btn color="default" variant="text" size="small" :disabled="restoreConfirmLoading"
                  @click="restoreConfirmDialog = false">
                  取消
                </v-btn>
                <v-btn color="warning" variant="flat" size="small" :loading="restoreConfirmLoading"
                  @click="handleConfirmRestore">
                  确认恢复
                </v-btn>
              </div>
            </div>
          </v-dialog>
        </div>
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup>
import { ref, inject, computed, reactive } from 'vue';

const otherSubTab = ref('tab-sync-del');
const otherSubTabs = [
  { value: 'tab-sync-del', label: '同步删除', icon: 'mdi-delete-sweep' },
  { value: 'tab-cleanup', label: '定期清理', icon: 'mdi-broom' },
  { value: 'tab-same-playback', label: '多端播放', icon: 'mdi-play-network-outline' },
  { value: 'tab-p115-checkin', label: '115 签到', icon: 'mdi-check-circle-outline' },
  { value: 'tab-utility', label: '实用工具', icon: 'mdi-toolbox-outline' },
  { value: 'tab-strm-backup', label: '本地 STRM 备份', icon: 'mdi-backup-restore' },
];

const config = inject('config');
const embyMediaservers = inject('embyMediaservers');
const syncDelLibraryPaths = inject('syncDelLibraryPaths');
const addPath = inject('addPath');
const removePath = inject('removePath');
const openDirSelector = inject('openDirSelector');
const api = inject('api');
const message = inject('message');
const PLUGIN_ID = inject('PLUGIN_ID');
const formatBytes = inject('formatBytes');

const strmBackupItems = computed(() => config.strm_backup_items || []);

const backupLoading = reactive({});
const backupListDialog = ref(false);
const backupListLoading = ref(false);
const backupListData = ref([]);
const currentListTaskName = ref('');

const backupListHeaders = [
  { title: '文件名', key: 'filename', sortable: true },
  { title: '大小', key: 'file_size', sortable: true },
  { title: '创建时间', key: 'created_at', sortable: true },
  { title: '状态', key: 'status', sortable: true },
  { title: '操作', key: 'actions', sortable: false },
];

function addBackupItem() {
  const newItem = {
    name: '',
    enabled: true,
    source_paths: [],
    target_type: 'local',
    local_target_path: null,
    cloud_target_path: null,
    cron: '0 */6 * * *',
    retain_count: 7,
    timing_enabled: false,
  };
  if (!config.strm_backup_items) {
    config.strm_backup_items = [];
  }
  config.strm_backup_items.push(newItem);
}

function removeBackupItem(index) {
  config.strm_backup_items.splice(index, 1);
}

function addSourcePath(itemIndex) {
  const item = config.strm_backup_items[itemIndex];
  if (item) {
    item.source_paths.push('');
  }
}

function removeSourcePath(itemIndex, spIndex) {
  const item = config.strm_backup_items[itemIndex];
  if (item && item.source_paths) {
    item.source_paths.splice(spIndex, 1);
  }
}

async function triggerBackup(taskName) {
  backupLoading[taskName] = true;
  try {
    const response = await api.post(`plugin/${PLUGIN_ID}/trigger_backup`, { task_name: taskName });
    if (response.code === 0) {
      message.text = response.msg || '备份任务已启动';
      message.type = 'success';
    } else {
      message.text = response.msg || '启动备份任务失败';
      message.type = 'error';
    }
  } catch (error) {
    message.text = `启动备份任务失败: ${error.message}`;
    message.type = 'error';
  } finally {
    backupLoading[taskName] = false;
  }
}

async function listBackups(taskName) {
  currentListTaskName.value = taskName;
  backupListDialog.value = true;
  backupListLoading.value = true;
  backupListData.value = [];
  try {
    const response = await api.get(`plugin/${PLUGIN_ID}/list_backups?task_name=${encodeURIComponent(taskName)}`);
    if (response.code === 0) {
      backupListData.value = response.data || [];
    } else {
      message.text = response.msg || '获取备份列表失败';
      message.type = 'error';
    }
  } catch (error) {
    message.text = `获取备份列表失败: ${error.message}`;
    message.type = 'error';
  } finally {
    backupListLoading.value = false;
  }
}

const restoreConfirmDialog = ref(false);
const restoreConfirmLoading = ref(false);
const restoreTarget = ref(null);

function showRestoreConfirm(backupItem) {
  restoreTarget.value = backupItem;
  restoreConfirmDialog.value = true;
}

async function handleConfirmRestore() {
  if (!restoreTarget.value) return;
  const backupItem = restoreTarget.value;
  restoreConfirmLoading.value = true;
  try {
    const response = await api.post(`plugin/${PLUGIN_ID}/restore_backup`, {
      task_name: backupItem.task_name,
      backup_path: backupItem.target_path,
    });
    if (response.code === 0) {
      message.text = response.msg || '恢复任务已启动，后台执行中';
      message.type = 'success';
    } else {
      message.text = response.msg || '启动恢复任务失败';
      message.type = 'error';
    }
  } catch (error) {
    message.text = `备份恢复失败: ${error.message}`;
    message.type = 'error';
  } finally {
    restoreConfirmLoading.value = false;
    restoreConfirmDialog.value = false;
    restoreTarget.value = null;
  }
}
</script>

<style scoped>
.p115-tab-pane {
  padding: 16px;
}

.p115-panel-body {
  padding: 14px 16px;
}

@media (max-width: 640px) {
  .p115-tab-pane {
    padding: 12px;
  }

  .p115-panel-body {
    padding: 12px;
  }
}
</style>
