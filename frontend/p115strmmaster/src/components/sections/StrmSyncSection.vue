<template>
  <div class="p115-section-wrap">
    <!-- 轻量二级子分类胶囊导航 -->
    <div class="p115-subnav" role="tablist" aria-label="STRM 同步子分类">
      <button
        v-for="tab in strmSubTabs"
        :key="tab.value"
        type="button"
        role="tab"
        class="p115-subnav__btn"
        :class="{ 'is-active': strmSubTab === tab.value }"
        :aria-selected="strmSubTab === tab.value"
        @click="strmSubTab = tab.value"
      >
        <v-icon :icon="tab.icon" size="15" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <v-window v-model="strmSubTab" :touch="false">
      <!-- 1. 监控 MP 整理 -->
      <v-window-item value="tab-transfer">
        <div class="p115-tab-pane">
          <div class="p115-callout mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">监控MoviePilot整理入库事件，自动在本地对应目录生成STRM文件。</div>
            </div>
          </div>

          <!-- 核心开关紧凑网格 -->
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.transfer_monitor_enabled" label="启用监控" color="info" density="compact"
              hide-details />
            <v-switch v-model="config.transfer_monitor_scrape_metadata_enabled" label="STRM自动刮削" color="primary"
              density="compact" hide-details />
            <v-switch v-model="config.transfer_monitor_clouddrive2_enabled" label="CloudDrive2储存监控" color="info"
              density="compact" hide-details />
          </div>

          <!-- 媒体服务器刷新与提取 -->
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.transfer_monitor_media_server_refresh_enabled" label="媒体服务器刷新"
                  color="warning" density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model.number="config.transfer_monitor_media_server_refresh_delay" label="媒体库延迟刷新(秒)"
                  type="number" min="0" variant="outlined" density="compact" hide-details="auto" hint="0 表示不延迟，立即刷新"
                  persistent-hint />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.transfer_monitor_emby_mediainfo_enabled" label="Emby 媒体信息提取" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-select v-model="config.transfer_monitor_mediaservers" label="媒体服务器" :items="mediaservers" multiple
                  chips closable-chips variant="outlined" density="compact" hide-details="auto" />
              </v-col>
            </v-row>
          </div>

          <div v-if="config.transfer_monitor_emby_mediainfo_enabled && !config.native_emby_mediainfo_enabled"
            class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-circle-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc">
                此功能需配合<strong>神医助手PRO</strong>使用，请确保神医助手PRO版本为 <strong>v3.0.0.40</strong> 及以上。
              </div>
            </div>
          </div>

          <!-- 刮削排除目录 -->
          <div v-if="config.transfer_monitor_scrape_metadata_enabled" class="p115-surface-soft pa-3 mb-4">
            <div class="p115-group-label">刮削排除目录</div>
            <div class="d-flex flex-column">
              <div v-for="(item, index) in transferExcludePaths" :key="`transfer-exclude-${index}`"
                class="p115-path-row mb-2 d-flex align-center ga-2">
                <v-text-field v-model="item.path" label="刮削排除目录" density="compact" variant="outlined" readonly
                  hide-details class="flex-grow-1" />
                <v-btn icon size="x-small" color="error" variant="text" :disabled="!item.path" title="删除排除目录"
                  @click="removeExcludePathEntry(index, 'transfer_exclude')">
                  <v-icon icon="mdi-delete-outline" size="18" />
                </v-btn>
              </div>
              <v-btn size="small" prepend-icon="mdi-folder-plus-outline" variant="tonal" color="primary"
                class="mt-1 align-self-start"
                @click="openExcludeDirSelector('transfer_monitor_scrape_metadata_exclude_paths')">
                添加刮削排除目录
              </v-btn>
            </div>
            <div class="text-caption text-medium-emphasis mt-2">
              此处添加的本地目录，在STRM文件生成后将不会自动触发刮削。
            </div>
          </div>

          <!-- 重新整理清理 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                <v-icon icon="mdi-recycle" size="15" />
              </span>
              <span class="p115-section-head__title">重新整理清理</span>
            </div>
            <div class="p115-panel-body">
              <div class="p115-callout p115-callout--warning mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-recycle" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    当整理方式为「移动」且源路径已在媒体库内时（即重新整理场景），自动清理源路径对应的旧失效 STRM 文件。
                  </div>
                </div>
              </div>
              <div class="p115-switch-grid">
                <v-switch v-model="config.transfer_monitor_remove_stale_strm" label="清理失效STRM" color="error"
                  density="compact" hide-details />
                <v-switch v-model="config.transfer_monitor_remove_stale_strm_dir" label="清理无效STRM目录" color="error"
                  density="compact" hide-details :disabled="!config.transfer_monitor_remove_stale_strm" />
                <v-switch v-model="config.transfer_monitor_remove_stale_strm_file" label="清理无效STRM关联媒体信息文件"
                  color="error" density="compact" hide-details :disabled="!config.transfer_monitor_remove_stale_strm" />
              </div>
            </div>
          </div>

          <!-- STRM 路径映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-swap-outline" size="15" />
              </span>
              <span class="p115-section-head__title">监控目录映射</span>
            </div>
            <div class="p115-panel-body">
              <div v-if="config.transfer_monitor_clouddrive2_enabled" class="p115-callout mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    仅 CloudDrive2 储存的路径需要填写「CD2 挂载前缀」，该前缀会与该行的网盘媒体库目录拼接成最终路径。
                  </div>
                </div>
              </div>

              <div v-if="hasCd2ConfigWhenDisabled" class="p115-callout p115-callout--warning mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-alert-circle-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    CloudDrive2 储存监控已关闭，但「监控MP整理」目录配置中仍存在 CD2 挂载前缀，请检查配置。
                  </div>
                </div>
              </div>

              <div class="d-flex flex-column">
                <div v-for="(pair, index) in transferPaths" :key="`transfer-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="本地STRM目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder"
                      @click:append="openDirSelector(index, 'local', 'transfer')" />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="网盘媒体库目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder-network"
                      @click:append="openDirSelector(index, 'remote', 'transfer')" />
                  </div>
                  <template v-if="config.transfer_monitor_clouddrive2_enabled">
                    <v-text-field v-model="pair.cd2Prefix" label="CD2 挂载前缀" variant="outlined" density="compact"
                      placeholder="可选，如 /115open" hide-details class="p115-cd2-field" />
                  </template>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'transfer')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('transfer')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• <strong>本地STRM目录：</strong>本地STRM文件生成路径</div>
                    <div>• <strong>网盘媒体库目录：</strong>需要生成本地STRM文件的网盘媒体库路径</div>
                    <div v-if="config.transfer_monitor_clouddrive2_enabled">• <strong>CD2 挂载前缀：</strong>仅 CloudDrive2 储存时填写，将与此行网盘路径拼接</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 媒体服务器路径映射 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-server-network" size="15" />
              </span>
              <span class="p115-section-head__title">媒体服务器路径映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in transferMpPaths" :key="`mp-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="媒体库服务器映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="MP映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'mp')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('mp')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• 媒体服务器映射路径和MP映射路径不一样时请配置此项，如果不配置则无法正常刷新或Emby提取媒体信息。</div>
                    <div>• 当映射路径一样时可省略此配置。</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 2. 全量同步 -->
      <v-window-item value="tab-sync">
        <div class="p115-tab-pane">
          <div class="p115-callout mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">全量扫描配置的网盘目录，并在对应的本地目录生成STRM文件。</div>
            </div>
          </div>

          <!-- 清理开关网格 -->
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.full_sync_remove_unless_strm" label="清理失效STRM文件" color="warning"
              density="compact" hide-details />
            <v-switch v-model="config.full_sync_remove_unless_dir" label="清理无效STRM目录" color="warning"
              density="compact" hide-details :disabled="!config.full_sync_remove_unless_strm" />
            <v-switch v-model="config.full_sync_remove_unless_file" label="清理无效STRM文件关联的媒体信息文件" color="warning"
              density="compact" hide-details :disabled="!config.full_sync_remove_unless_strm" />
          </div>

          <!-- 覆盖与清理策略 -->
          <v-row dense class="mb-3">
            <v-col cols="12" md="4">
              <v-select v-model="config.full_sync_overwrite_mode" label="覆盖模式" :items="[
                { title: '总是', value: 'always' },
                { title: '从不', value: 'never' }
              ]" variant="outlined" density="compact" hide-details="auto" />
            </v-col>
            <v-col cols="12" md="8">
              <v-select v-model="config.full_sync_cleanup_confirm_mode" label="清理失效 STRM 二次验证" :items="[
                { title: '无（通过稳定性检查后立即删除）', value: 'none' },
                { title: '插件界面确认', value: 'plugin_ui' },
                { title: 'Telegram 通知按钮确认', value: 'telegram' },
              ]" hint="需开启「清理失效STRM文件」；选择后待删文件先入队，确认后再物理删除" persistent-hint variant="outlined" density="compact"
                hide-details="auto" :disabled="!config.full_sync_remove_unless_strm" />
            </v-col>
          </v-row>

          <!-- 定时与过滤 -->
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.timing_full_sync_strm" label="定期全量同步" color="info" density="compact"
                  hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <VCronField v-model="config.cron_full_sync_strm" label="运行全量同步周期" hint="设置全量同步的执行周期" persistent-hint
                  variant="outlined" density="compact" />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.full_sync_auto_download_mediainfo_enabled" label="下载媒体数据文件" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model="fullSyncMinFileSizeFormattedRef" label="STRM最小文件大小"
                  hint="小于此值的文件将不生成STRM(单位K,M,G)" persistent-hint variant="outlined" density="compact"
                  hide-details="auto" placeholder="例如: 100M (可为空)" clearable />
              </v-col>
            </v-row>
          </div>

          <!-- 全量同步后刷新媒体库 -->
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.full_sync_media_server_refresh_enabled" label="全量同步后刷新媒体库" color="error"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model.number="config.full_sync_media_server_refresh_delay" label="媒体库延迟刷新(秒)"
                  type="number" min="0" variant="outlined" density="compact" hide-details="auto" hint="0 表示不延迟"
                  persistent-hint />
              </v-col>
              <v-col cols="12" md="6">
                <v-select v-model="config.full_sync_mediaservers" label="媒体服务器" :items="mediaservers" multiple chips
                  closable-chips variant="outlined" density="compact" hide-details="auto"
                  :disabled="!config.full_sync_media_server_refresh_enabled" hint="全量同步完成后将刷新整个媒体库，请谨慎使用"
                  persistent-hint />
              </v-col>
            </v-row>

            <div v-if="config.full_sync_media_server_refresh_enabled" class="p115-callout p115-callout--warning mt-3">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                <v-icon icon="mdi-alert-outline" size="15" />
              </span>
              <div class="p115-min-w-0">
                <div class="p115-callout__title">重要警告</div>
                <div class="p115-callout__desc">
                  启用此功能后，全量同步完成后将自动刷新整个媒体库。此操作会扫描所有媒体文件，可能导致媒体服务器负载增加，请确保您已了解此风险并自行承担相应责任。
                </div>
              </div>
            </div>
          </div>

          <!-- 全量同步目录映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-sync-outline" size="15" />
              </span>
              <span class="p115-section-head__title">全量同步路径映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in fullSyncPaths" :key="`full-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="本地STRM目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder"
                      @click:append="openDirSelector(index, 'local', 'fullSync')" />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="网盘媒体库目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder-network"
                      @click:append="openDirSelector(index, 'remote', 'fullSync')" />
                  </div>
                  <v-tooltip :text="pair.enabled ? '参与全量同步，点击关闭' : '不参与全量同步，点击开启'" location="top">
                    <template #activator="{ props: tooltipProps }">
                      <v-btn v-bind="tooltipProps" icon size="x-small" :color="pair.enabled ? 'primary' : 'default'"
                        variant="text" class="flex-shrink-0" @click="pair.enabled = !pair.enabled">
                        <v-icon :icon="pair.enabled ? 'mdi-sync' : 'mdi-sync-off'" size="18" />
                      </v-btn>
                    </template>
                  </v-tooltip>
                  <v-btn icon size="x-small" color="error" variant="text" class="flex-shrink-0" title="删除此路径"
                    @click="removePath(index, 'fullSync')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('fullSync')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• <strong>同步：</strong>开启时该目录参与全量同步，关闭则不参与（机器人命令按路径执行不受影响）</div>
                    <div>• <strong>本地STRM目录：</strong>本地STRM文件生成路径</div>
                    <div>• <strong>网盘媒体库目录：</strong>需要生成本地STRM文件的网盘媒体库路径</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 全量同步高级配置（清爽可折叠） -->
          <div class="p115-surface">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !fullSyncAdvancedOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="fullSyncAdvancedOpen"
              @click="fullSyncAdvancedOpen = !fullSyncAdvancedOpen"
              @keydown.enter.prevent="fullSyncAdvancedOpen = !fullSyncAdvancedOpen"
              @keydown.space.prevent="fullSyncAdvancedOpen = !fullSyncAdvancedOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm">
                  <v-icon icon="mdi-tune-variant" size="15" />
                </span>
                <span class="p115-section-head__title">高级配置</span>
              </div>
              <v-btn icon size="x-small" variant="text"
                :aria-label="fullSyncAdvancedOpen ? '收起高级配置' : '展开高级配置'"
                @click.stop="fullSyncAdvancedOpen = !fullSyncAdvancedOpen">
                <v-icon :icon="fullSyncAdvancedOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="fullSyncAdvancedOpen" class="p115-panel-body">
                <v-row dense align="center" class="mb-3">
                  <v-col cols="12" md="3">
                    <v-switch v-model="config.full_sync_strm_log" label="输出STRM同步日志" color="primary"
                      density="compact" hide-details />
                  </v-col>
                  <v-col cols="12" md="3">
                    <v-switch v-model="config.full_sync_process_rust" label="Rust模式处理数据" color="primary"
                      density="compact" hide-details />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-select v-model="config.full_sync_iter_function" label="迭代函数" :items="[
                      { title: 'iter_files_with_path_skim', value: 'iter_files_with_path_skim' },
                      { title: 'iter_files_with_path', value: 'iter_files_with_path' }
                    ]" variant="outlined" density="compact" hide-details="auto" />
                  </v-col>
                </v-row>
                <v-row dense class="mb-3">
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.full_sync_batch_num" label="全量同步批处理数量" type="number"
                      hint="每次批量处理的文件/目录数量" persistent-hint variant="outlined" density="compact" hide-details="auto" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.full_sync_process_num" label="全量同步生成进程数" type="number"
                      hint="同时执行同步任务的进程数量" persistent-hint variant="outlined" density="compact" hide-details="auto" />
                  </v-col>
                </v-row>
                <v-row dense>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.full_sync_remove_unless_max_threshold"
                      label="清理无效 STRM 最大删除比例阈值 (%)" type="number"
                      hint="当待删除文件数占本地文件总数的百分比超过此值时，将进入数据稳定性检查（默认 10%）" persistent-hint variant="outlined"
                      density="compact" hide-details="auto" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.full_sync_remove_unless_stable_threshold"
                      label="清理数据稳定性检查阈值 (%)" type="number"
                      hint="数据稳定性检查的变异系数阈值，低于此值表示删除数据稳定可执行操作（默认 5%）" persistent-hint variant="outlined"
                      density="compact" hide-details="auto" />
                  </v-col>
                </v-row>
              </div>
            </v-expand-transition>
          </div>
        </div>
      </v-window-item>

      <!-- 3. 增量同步 -->
      <v-window-item value="tab-increment-sync">
        <div class="p115-tab-pane">
          <div class="p115-callout mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">增量扫描配置的网盘目录，并在对应的本地目录生成STRM文件。</div>
            </div>
          </div>

          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.increment_sync_strm_enabled" label="启用增量同步" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <VCronField v-model="config.increment_sync_cron" label="运行增量同步周期" hint="设置增量同步的执行周期" persistent-hint
                  variant="outlined" density="compact" />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model="incrementSyncMinFileSizeFormattedRef" label="STRM最小文件大小"
                  hint="小于此值的文件将不生成STRM(单位K,M,G)" persistent-hint variant="outlined" density="compact"
                  hide-details="auto" placeholder="例如: 100M (可为空)" clearable />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.increment_sync_auto_download_mediainfo_enabled" label="下载媒体数据文件"
                  color="warning" density="compact" hide-details />
              </v-col>
            </v-row>
          </div>

          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.increment_sync_media_server_refresh_enabled" label="媒体服务器刷新" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model.number="config.increment_sync_media_server_refresh_delay" label="媒体库延迟刷新(秒)"
                  type="number" min="0" variant="outlined" density="compact" hide-details="auto" hint="0 表示不延迟"
                  persistent-hint />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.increment_sync_emby_mediainfo_enabled" label="Emby 媒体信息提取" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-select v-model="config.increment_sync_mediaservers" label="媒体服务器" :items="mediaservers" multiple
                  chips closable-chips variant="outlined" density="compact" hide-details="auto" />
              </v-col>
            </v-row>
          </div>

          <div v-if="config.increment_sync_emby_mediainfo_enabled && !config.native_emby_mediainfo_enabled"
            class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-circle-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc">
                此功能需配合<strong>神医助手PRO</strong>使用，请确保神医助手PRO版本为 <strong>v3.0.0.40</strong> 及以上。
              </div>
            </div>
          </div>

          <!-- 刮削与清理开关网格 -->
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.increment_sync_scrape_metadata_enabled" label="STRM自动刮削" color="primary"
              density="compact" hide-details />
            <v-switch v-model="config.increment_sync_remove_unless_strm" label="清理失效STRM文件" color="warning"
              density="compact" hide-details />
            <v-switch v-model="config.increment_sync_remove_unless_dir" label="清理无效STRM目录" color="warning"
              density="compact" hide-details :disabled="!config.increment_sync_remove_unless_strm" />
            <v-switch v-model="config.increment_sync_remove_unless_file" label="清理无效STRM文件关联的媒体信息文件" color="warning"
              density="compact" hide-details :disabled="!config.increment_sync_remove_unless_strm" />
          </div>

          <!-- 增量同步刮削排除目录 -->
          <div v-if="config.increment_sync_scrape_metadata_enabled" class="p115-surface-soft pa-3 mb-4">
            <div class="p115-group-label">刮削排除目录</div>
            <div class="d-flex flex-column">
              <div v-for="(item, index) in incrementSyncExcludePaths" :key="`increment-exclude-${index}`"
                class="p115-path-row mb-2 d-flex align-center ga-2">
                <v-text-field v-model="item.path" label="刮削排除目录" density="compact" variant="outlined" readonly
                  hide-details class="flex-grow-1" />
                <v-btn icon size="x-small" color="error" variant="text" :disabled="!item.path" title="删除排除目录"
                  @click="removeExcludePathEntry(index, 'increment_exclude')">
                  <v-icon icon="mdi-delete-outline" size="18" />
                </v-btn>
              </div>
              <v-btn size="small" prepend-icon="mdi-folder-plus-outline" variant="tonal" color="primary"
                class="mt-1 align-self-start"
                @click="openExcludeDirSelector('increment_sync_scrape_metadata_exclude_paths')">
                添加刮削排除目录
              </v-btn>
            </div>
            <div class="text-caption text-medium-emphasis mt-2">
              此处添加的本地目录，在STRM文件生成后将不会自动触发刮削。
            </div>
          </div>

          <!-- 增量同步目录映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-swap-outline" size="15" />
              </span>
              <span class="p115-section-head__title">增量同步路径映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in incrementSyncPaths" :key="`increment-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="本地STRM目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder"
                      @click:append="openDirSelector(index, 'local', 'incrementSync')" />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="网盘媒体库目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder-network"
                      @click:append="openDirSelector(index, 'remote', 'incrementSync')" />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'incrementSync')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('incrementSync')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• <strong>本地STRM目录：</strong>本地STRM文件生成路径</div>
                    <div>• <strong>网盘媒体库目录：</strong>需要生成本地STRM文件的网盘媒体库路径</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 媒体服务器路径映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-server-network" size="15" />
              </span>
              <span class="p115-section-head__title">媒体服务器路径映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in incrementSyncMPPaths" :key="`increment-mp-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="媒体库服务器映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="MP映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'increment-mp')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('increment-mp')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• 媒体服务器映射路径和MP映射路径不一样时请配置此项，如果不配置则无法正常刷新或 Emby 提取媒体信息。</div>
                    <div>• 当映射路径一样时可省略此配置。</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 增量同步高级配置（清爽可折叠） -->
          <div class="p115-surface">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !incrementAdvancedOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="incrementAdvancedOpen"
              @click="incrementAdvancedOpen = !incrementAdvancedOpen"
              @keydown.enter.prevent="incrementAdvancedOpen = !incrementAdvancedOpen"
              @keydown.space.prevent="incrementAdvancedOpen = !incrementAdvancedOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm">
                  <v-icon icon="mdi-tune-variant" size="15" />
                </span>
                <span class="p115-section-head__title">高级配置</span>
              </div>
              <v-btn icon size="x-small" variant="text"
                :aria-label="incrementAdvancedOpen ? '收起高级配置' : '展开高级配置'"
                @click.stop="incrementAdvancedOpen = !incrementAdvancedOpen">
                <v-icon :icon="incrementAdvancedOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="incrementAdvancedOpen" class="p115-panel-body">
                <v-row dense align="start" class="mb-3">
                  <v-col cols="12" md="6" class="d-flex align-center">
                    <v-switch v-model="config.increment_sync_second_level_dir_scan" label="扫描二级目录生成目录树"
                      color="primary" density="compact" hide-details />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.increment_sync_itertree_timeout_seconds" label="目录树导出超时（秒）"
                      type="number" min="0" hide-spin-buttons variant="outlined" density="compact" hide-details="auto"
                      hint="115 云端导出目录树任务的最大等待时间；0 表示不限制" persistent-hint />
                  </v-col>
                </v-row>
                <div class="p115-callout mb-3">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                    <v-icon icon="mdi-information-outline" size="15" />
                  </span>
                  <div class="p115-min-w-0">
                    <div class="p115-callout__desc">
                      开启后，将扫描「增量同步目录」中配置的网盘路径下的二级子目录，并以这些二级目录为单位生成目录树。每个配置路径下仅允许包含子文件夹、不得包含文件，且二级目录数量不超过 100 个。
                    </div>
                  </div>
                </div>
                <v-row v-if="config.increment_sync_remove_unless_strm" dense>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.increment_sync_remove_unless_max_threshold"
                      label="清理无效 STRM 最大删除比例阈值 (%)" type="number"
                      hint="待删除文件数占本地文件总数的百分比超过此值时，将进入数据稳定性检查（默认 10%）" persistent-hint variant="outlined"
                      density="compact" hide-details="auto" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.increment_sync_remove_unless_stable_threshold"
                      label="清理数据稳定性检查阈值 (%)" type="number"
                      hint="数据稳定性检查的变异系数阈值，低于此值表示删除数据稳定可执行操作（默认 5%）" persistent-hint variant="outlined"
                      density="compact" hide-details="auto" />
                  </v-col>
                </v-row>
              </div>
            </v-expand-transition>
          </div>
        </div>
      </v-window-item>
      <!-- 4. 监控 115 生活事件 -->
      <v-window-item value="tab-life">
        <div class="p115-tab-pane">
          <div class="p115-callout mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">
                监控115生活（上传、移动、接收文件、删除、复制、重命名）事件，自动在本地对应目录生成STRM文件或者删除STRM文件。
              </div>
            </div>
          </div>

          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="4" class="d-flex align-center">
                <v-switch v-model="config.monitor_life_enabled" label="启用生活事件监控" color="info" density="compact"
                  hide-details />
              </v-col>
              <v-col cols="12" md="8">
                <v-select v-model="config.monitor_life_event_modes" label="处理事件类型" :items="[
                  { title: '新增事件', value: 'creata' },
                  { title: '删除事件', value: 'remove' },
                  { title: '重命名事件', value: 'rename' },
                  { title: '网盘整理', value: 'transfer' }
                ]" multiple chips closable-chips variant="outlined" density="compact" hide-details="auto" />
              </v-col>
            </v-row>
          </div>

          <!-- 同步删除与重命名关联开关网格 -->
          <div class="p115-switch-grid mb-4">
            <v-switch v-model="config.monitor_life_remove_mp_history" label="同步删除历史记录" color="warning"
              density="compact" hide-details :disabled="config.monitor_life_remove_mp_source" />
            <v-switch v-model="config.monitor_life_remove_mp_source" label="同步删除源文件" color="warning" density="compact"
              hide-details @change="value => { if (value) config.monitor_life_remove_mp_history = true }" />
            <v-switch v-model="config.monitor_life_rename_auto_related_files" label="重命名事件时同步重命名 STRM 关联文件"
              color="primary" density="compact" hide-details />
          </div>

          <!-- 移动事件处理策略 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-tune-variant" size="15" />
              </span>
              <span class="p115-section-head__title">移动事件处理策略</span>
            </div>
            <div class="p115-panel-body">
              <v-row dense align="center" class="mb-3">
                <v-col cols="12" md="4">
                  <v-select v-model="config.monitor_life_move_media_mode" label="媒体目录内移动模式" :items="[
                    { title: '删除/重建（recreate）', value: 'recreate' },
                    { title: '纯本地迁移（local_move）', value: 'local_move' }
                  ]" density="compact" variant="outlined" hide-details="auto" />
                </v-col>
                <v-col cols="12" md="4">
                  <v-switch v-model="config.monitor_life_move_out_media_remove_local_strm"
                    label="媒体 -> 其它目录 时删除本地STRM" color="warning" density="compact" hide-details />
                </v-col>
                <v-col cols="12" md="4">
                  <v-switch v-model="config.monitor_life_move_media_to_transfer_remove_local_strm"
                    label="媒体 -> 待整理 时删除本地STRM" color="warning" density="compact" hide-details />
                </v-col>
              </v-row>

              <div v-if="config.monitor_life_move_media_mode === 'recreate'" class="p115-switch-grid mb-3">
                <v-switch v-model="config.monitor_life_move_media_keep_old_strm" label="媒体 -> 媒体 时保留旧STRM"
                  color="primary" density="compact" hide-details />
                <v-switch v-model="config.monitor_life_move_media_create_new_strm" label="媒体 -> 媒体 时生成新STRM"
                  color="primary" density="compact" hide-details />
              </div>

              <div v-if="config.monitor_life_move_media_mode === 'local_move'" class="p115-switch-grid mb-3">
                <v-switch v-model="config.monitor_life_move_media_local_move_related_files"
                  label="local_move 时迁移 STRM 关联文件" color="primary" density="compact" hide-details />
              </div>

              <div class="text-caption text-medium-emphasis mb-2">
                下表根据你当前配置实时生成，展示“源目录 -> 目标目录”的实际处理动作（源目录类型以数据库可识别路径为准）：
              </div>

              <div class="p115-table-scroll p115-surface-soft">
                <v-table density="compact" class="p115-matrix-table">
                  <thead>
                    <tr>
                      <th class="text-left">源目录</th>
                      <th class="text-left">目标目录</th>
                      <th class="text-left">当前处理动作（实时）</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in lifeMoveMatrixRows" :key="`${item.source}-${item.target}`">
                      <td>{{ item.sourceLabel }}</td>
                      <td>{{ item.targetLabel }}</td>
                      <td>{{ item.action }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </div>
            </div>
          </div>

          <!-- 媒体服务器刷新与下载刮削 -->
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start" class="mb-2">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.monitor_life_media_server_refresh_enabled" label="媒体服务器刷新" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model.number="config.monitor_life_media_server_refresh_delay" label="媒体库延迟刷新(秒)"
                  type="number" min="0" variant="outlined" density="compact" hide-details="auto" hint="0 表示不延迟"
                  persistent-hint />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.monitor_life_emby_mediainfo_enabled" label="Emby 媒体信息提取" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-select v-model="config.monitor_life_mediaservers" label="媒体服务器" :items="mediaservers" multiple chips
                  closable-chips variant="outlined" density="compact" hide-details="auto" />
              </v-col>
            </v-row>
            <v-row dense align="start" class="mt-2">
              <v-col cols="12" md="4" class="d-flex align-center">
                <v-switch v-model="config.monitor_life_auto_download_mediainfo_enabled" label="下载媒体数据文件"
                  color="warning" density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="4" class="d-flex align-center">
                <v-switch v-model="config.monitor_life_scrape_metadata_enabled" label="STRM自动刮削" color="primary"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field v-model="monitorLifeMinFileSizeFormattedRef" label="STRM最小文件大小"
                  hint="小于此值的文件将不生成STRM(单位K,M,G)" persistent-hint variant="outlined" density="compact"
                  hide-details="auto" placeholder="例如: 100M (可为空)" clearable />
              </v-col>
            </v-row>
          </div>

          <div v-if="config.monitor_life_emby_mediainfo_enabled && !config.native_emby_mediainfo_enabled"
            class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-circle-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc">
                此功能需配合<strong>神医助手PRO</strong>使用，请确保神医助手PRO版本为 <strong>v3.0.0.40</strong> 及以上。
              </div>
            </div>
          </div>

          <!-- 生活事件刮削排除目录 -->
          <div v-if="config.monitor_life_scrape_metadata_enabled" class="p115-surface-soft pa-3 mb-4">
            <div class="p115-group-label">刮削排除目录</div>
            <div class="d-flex flex-column">
              <div v-for="(item, index) in monitorLifeExcludePaths" :key="`life-exclude-${index}`"
                class="p115-path-row mb-2 d-flex align-center ga-2">
                <v-text-field v-model="item.path" label="刮削排除目录" density="compact" variant="outlined" readonly
                  hide-details class="flex-grow-1" />
                <v-btn icon size="x-small" color="error" variant="text" :disabled="!item.path" title="删除排除目录"
                  @click="removeExcludePathEntry(index, 'life_exclude')">
                  <v-icon icon="mdi-delete-outline" size="18" />
                </v-btn>
              </div>
              <v-btn size="small" prepend-icon="mdi-folder-plus-outline" variant="tonal" color="primary"
                class="mt-1 align-self-start"
                @click="openExcludeDirSelector('monitor_life_scrape_metadata_exclude_paths')">
                添加刮削排除目录
              </v-btn>
            </div>
            <div class="text-caption text-medium-emphasis mt-2">
              此处添加的本地目录，在115生活事件监控生成STRM后将不会自动触发刮削。
            </div>
          </div>

          <!-- 监控目录映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-swap-outline" size="15" />
              </span>
              <span class="p115-section-head__title">监控目录映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in monitorLifePaths" :key="`life-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="本地STRM目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder"
                      @click:append="openDirSelector(index, 'local', 'monitorLife')" />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="网盘媒体库目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder-network"
                      @click:append="openDirSelector(index, 'remote', 'monitorLife')" />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'monitorLife')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('monitorLife')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• <strong>本地STRM目录：</strong>本地STRM文件生成路径</div>
                    <div>• <strong>网盘媒体库目录：</strong>需要生成本地STRM文件的网盘媒体库路径</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 媒体服务器路径映射 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-server-network" size="15" />
              </span>
              <span class="p115-section-head__title">媒体服务器路径映射</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(pair, index) in monitorLifeMpPaths" :key="`life-mp-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="媒体库服务器映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="MP映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'monitorLifeMp')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('monitorLifeMp')">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__title">配置说明</div>
                  <div class="p115-callout__desc">
                    <div>• 媒体服务器映射路径和MP映射路径不一样时请配置此项，如果不配置则无法正常刷新或 Emby 提取媒体信息。</div>
                    <div>• 当映射路径一样时可省略此配置。</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 高级配置（清爽可折叠） -->
          <div class="p115-surface mb-3">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !lifeAdvancedOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="lifeAdvancedOpen"
              @click="lifeAdvancedOpen = !lifeAdvancedOpen"
              @keydown.enter.prevent="lifeAdvancedOpen = !lifeAdvancedOpen"
              @keydown.space.prevent="lifeAdvancedOpen = !lifeAdvancedOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm">
                  <v-icon icon="mdi-tune-variant" size="15" />
                </span>
                <span class="p115-section-head__title">高级配置</span>
              </div>
              <v-btn icon size="x-small" variant="text" :aria-label="lifeAdvancedOpen ? '收起高级配置' : '展开高级配置'"
                @click.stop="lifeAdvancedOpen = !lifeAdvancedOpen">
                <v-icon :icon="lifeAdvancedOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="lifeAdvancedOpen" class="p115-panel-body">
                <v-row dense>
                  <v-col cols="12" md="4">
                    <v-text-field v-model.number="config.monitor_life_transfer_stall_timeout_minutes"
                      label="整理无进展超时(分钟)" type="number" min="1" variant="outlined" density="compact" hide-details="auto"
                      hint="队列持续无变化达到时限后记录残留任务并恢复监控" persistent-hint />
                  </v-col>
                </v-row>
              </div>
            </v-expand-transition>
          </div>

          <!-- 事件处理逻辑与当前配置（清爽可折叠） -->
          <div class="p115-surface mb-3">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !lifeLogicOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="lifeLogicOpen"
              @click="lifeLogicOpen = !lifeLogicOpen"
              @keydown.enter.prevent="lifeLogicOpen = !lifeLogicOpen"
              @keydown.space.prevent="lifeLogicOpen = !lifeLogicOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-table-eye" size="15" />
                </span>
                <span class="p115-section-head__title">事件处理逻辑与当前配置</span>
              </div>
              <v-btn icon size="x-small" variant="text"
                :aria-label="lifeLogicOpen ? '收起事件处理逻辑' : '展开事件处理逻辑'"
                @click.stop="lifeLogicOpen = !lifeLogicOpen">
                <v-icon :icon="lifeLogicOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="lifeLogicOpen" class="p115-panel-body">
                <div class="p115-table-scroll p115-surface-soft">
                  <v-table density="compact" class="p115-life-table">
                    <thead>
                      <tr>
                        <th>类型</th>
                        <th>115 事件</th>
                        <th>所需模式</th>
                        <th>实际处理</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="item in lifeEventLogicRows" :key="item.types">
                        <td class="p115-type-cell p115-tabular">{{ item.types }}</td>
                        <td><strong>{{ item.events }}</strong></td>
                        <td>
                          <v-chip v-if="item.mode" size="x-small" variant="tonal" label
                            :color="isLifeModeEnabled(item.mode) ? 'success' : 'default'">
                            {{ item.modeLabel }} · {{ isLifeModeEnabled(item.mode) ? '已启用' : '未启用' }}
                          </v-chip>
                          <span v-else class="text-medium-emphasis">{{ item.modeLabel }}</span>
                        </td>
                        <td>{{ item.action }}</td>
                      </tr>
                    </tbody>
                  </v-table>
                </div>
                <div class="text-caption text-medium-emphasis mt-2">
                  所有拉取到的事件都会先保存到生活事件数据库；未接入的事件只留档，不操作文件数据库或本地文件。
                </div>
              </div>
            </v-expand-transition>
          </div>

          <!-- 路径判断、文件类型与安全边界（清爽可折叠） -->
          <div class="p115-surface mb-4">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !lifeRuleOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="lifeRuleOpen"
              @click="lifeRuleOpen = !lifeRuleOpen"
              @keydown.enter.prevent="lifeRuleOpen = !lifeRuleOpen"
              @keydown.space.prevent="lifeRuleOpen = !lifeRuleOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-routes" size="15" />
                </span>
                <span class="p115-section-head__title">路径判断、文件类型与安全边界</span>
              </div>
              <v-btn icon size="x-small" variant="text"
                :aria-label="lifeRuleOpen ? '收起路径判断说明' : '展开路径判断说明'"
                @click.stop="lifeRuleOpen = !lifeRuleOpen">
                <v-icon :icon="lifeRuleOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="lifeRuleOpen" class="p115-panel-body">
                <div class="p115-table-scroll p115-surface-soft">
                  <v-table density="compact" class="p115-life-table p115-rule-table">
                    <thead>
                      <tr>
                        <th>判断阶段</th>
                        <th>条件</th>
                        <th>结果</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="item in lifePathRuleRows" :key="`${item.stage}-${item.condition}`">
                        <td><strong>{{ item.stage }}</strong></td>
                        <td>{{ item.condition }}</td>
                        <td>{{ item.result }}</td>
                      </tr>
                    </tbody>
                  </v-table>
                </div>
                <div class="p115-callout p115-callout--warning mt-3">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                    <v-icon icon="mdi-alert-outline" size="15" />
                  </span>
                  <div class="p115-min-w-0">
                    <div class="p115-callout__desc">
                      文件 type 24 已支持 115 将“移动 + 重命名”合并上报；文件夹 type 20 仍只支持同父目录改名。
                      文件夹改名或移动不会逐个校验内部 STRM 内容，依赖路径型 URL 时需留意旧 file_path。
                    </div>
                  </div>
                </div>
              </div>
            </v-expand-transition>
          </div>

          <div class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__desc">
                注意：当 MoviePilot 主程序运行整理任务时 115生活事件 监控会自动暂停，整理运行完成后会继续监控。
              </div>
            </div>
          </div>

          <div class="p115-surface-soft p115-tool-strip">
            <div class="p115-min-w-0">
              <div class="text-body-2 font-weight-medium">115 生活事件故障检查</div>
              <div class="text-caption text-medium-emphasis">
                检查115生活事件进程状态，测试数据拉取功能，并提供详细的调试信息
              </div>
            </div>
            <v-btn color="info" variant="tonal" size="small" prepend-icon="mdi-bug-check"
              @click="checkLifeEventStatus">
              故障检查
            </v-btn>
          </div>
        </div>
      </v-window-item>

      <!-- 5. API STRM 生成 -->
      <v-window-item value="tab-api-strm">
        <div class="p115-tab-pane">
          <div class="p115-callout mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">
                API STRM 生成功能允许第三方工具通过 HTTP API（<code>/api/v1/plugin/P115StrmMaster/...</code>）批量生成 STRM 文件。
              </div>
            </div>
          </div>

          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="start">
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.api_strm_scrape_metadata_enabled" label="STRM自动刮削" color="primary"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3" class="d-flex align-center">
                <v-switch v-model="config.api_strm_media_server_refresh_enabled" label="媒体服务器刷新" color="warning"
                  density="compact" hide-details />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field v-model.number="config.api_strm_media_server_refresh_delay" label="媒体库延迟刷新(秒)"
                  type="number" min="0" variant="outlined" density="compact" hide-details="auto" hint="0 表示不延迟"
                  persistent-hint />
              </v-col>
              <v-col cols="12" md="3">
                <v-select v-model="config.api_strm_mediaservers" label="媒体服务器" :items="mediaservers" multiple chips
                  closable-chips variant="outlined" density="compact" hide-details="auto" />
              </v-col>
            </v-row>
          </div>

          <!-- 路径映射配置 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-swap-outline" size="15" />
              </span>
              <span class="p115-section-head__title">路径映射配置</span>
            </div>
            <div class="p115-panel-body">
              <div class="p115-callout mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    配置网盘路径到本地路径的映射关系。当 API 请求中未指定 local_path 时，系统会根据此配置自动匹配路径。
                  </div>
                </div>
              </div>

              <div class="d-flex flex-column">
                <div v-for="(pair, index) in apiStrmPaths" :key="`api-strm-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="本地STRM目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder"
                      @click:append="openDirSelector(index, 'local', 'apiStrm')" />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="网盘媒体库目录" variant="outlined" density="compact"
                      hide-details append-icon="mdi-folder-network"
                      @click:append="openDirSelector(index, 'remote', 'apiStrm')" />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'apiStrm')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('apiStrm')">
                  添加路径
                </v-btn>
              </div>
            </div>
          </div>

          <!-- MoviePilot-媒体库 目录转换 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-server-network" size="15" />
              </span>
              <span class="p115-section-head__title">MoviePilot-媒体库 目录转换</span>
            </div>
            <div class="p115-panel-body">
              <div class="p115-callout mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">
                    媒体服务器映射路径和MP映射路径不一样时请配置此项，如果不配置则无法正常刷新或Emby提取媒体信息
                  </div>
                </div>
              </div>

              <div class="d-flex flex-column">
                <div v-for="(pair, index) in apiStrmMPPaths" :key="`api-strm-mp-${index}`"
                  class="p115-path-row p115-path-pair mb-2">
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.local" label="媒体库服务器映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-icon class="p115-path-sep" size="16">mdi-pound</v-icon>
                  <div class="p115-path-field">
                    <v-text-field v-model="pair.remote" label="MP映射目录" variant="outlined" density="compact"
                      hide-details />
                  </div>
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径"
                    @click="removePath(index, 'apiStrm-mp')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPath('apiStrm-mp')">
                  添加路径
                </v-btn>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup>
import { computed, ref, inject } from 'vue';

const strmSubTab = ref('tab-transfer');
const strmSubTabs = [
  { value: 'tab-transfer', label: '监控MP整理', icon: 'mdi-file-move-outline' },
  { value: 'tab-sync', label: '全量同步', icon: 'mdi-sync' },
  { value: 'tab-increment-sync', label: '增量同步', icon: 'mdi-book-sync' },
  { value: 'tab-life', label: '监控115生活事件', icon: 'mdi-calendar-heart' },
  { value: 'tab-api-strm', label: 'API STRM生成', icon: 'mdi-api' },
];
const fullSyncAdvancedOpen = ref(false);
const incrementAdvancedOpen = ref(false);
const lifeAdvancedOpen = ref(false);
const lifeLogicOpen = ref(false);
const lifeRuleOpen = ref(false);

const config = inject('config');
const mediaservers = inject('mediaservers');
const transferPaths = inject('transferPaths');
/** CloudDrive2 已关闭但目录配置中仍有 CD2 前缀时为 true */
const hasCd2ConfigWhenDisabled = computed(() => {
  const c = config?.value ?? config;
  if (c?.transfer_monitor_clouddrive2_enabled) return false;
  const paths = transferPaths?.value ?? transferPaths ?? [];
  return (
    Array.isArray(paths) &&
    paths.some((p) => String(p?.cd2Prefix ?? '').trim() !== '')
  );
});
const transferMpPaths = inject('transferMpPaths');
const fullSyncPaths = inject('fullSyncPaths');
const incrementSyncPaths = inject('incrementSyncPaths');
const incrementSyncMPPaths = inject('incrementSyncMPPaths');
const monitorLifePaths = inject('monitorLifePaths');
const monitorLifeMpPaths = inject('monitorLifeMpPaths');
const apiStrmPaths = inject('apiStrmPaths');
const apiStrmMPPaths = inject('apiStrmMPPaths');
const transferExcludePaths = inject('transferExcludePaths');
const incrementSyncExcludePaths = inject('incrementSyncExcludePaths');
const monitorLifeExcludePaths = inject('monitorLifeExcludePaths');
const fullSyncMinFileSizeFormattedRef = inject('fullSyncMinFileSizeFormattedRef');
const incrementSyncMinFileSizeFormattedRef = inject('incrementSyncMinFileSizeFormattedRef');
const monitorLifeMinFileSizeFormattedRef = inject('monitorLifeMinFileSizeFormattedRef');
const addPath = inject('addPath');
const removePath = inject('removePath');
const openDirSelector = inject('openDirSelector');
const openExcludeDirSelector = inject('openExcludeDirSelector');
const removeExcludePathEntry = inject('removeExcludePathEntry');
const checkLifeEventStatus = inject('checkLifeEventStatus');

const lifeEventLogicRows = [
  {
    types: '1, 2',
    events: 'upload_image_file / upload_file',
    mode: 'creata',
    modeLabel: '新增事件',
    action: '解析新路径；待整理目录优先进入整理。媒体文件生成 STRM，可下载扩展名按下载开关和黑白名单下载；目录会递归处理。',
  },
  {
    types: '5, 6',
    events: 'move_image_file / move_file',
    mode: null,
    modeLabel: '移动策略',
    action: '根据旧、新路径所属的媒体、待整理或其它目录执行下方实时移动矩阵；没有独立事件模式开关。',
  },
  {
    types: '14',
    events: 'receive_files',
    mode: 'creata',
    modeLabel: '新增事件',
    action: '作为新路径处理；按文件类型生成 STRM、下载媒体数据文件，或在命中待整理目录时进入整理。',
  },
  {
    types: '17',
    events: 'new_folder',
    mode: null,
    modeLabel: '自动维护',
    action: '仅写入文件夹路径数据库，供后续事件解析父目录；待整理目录和未识别目录不写入。',
  },
  {
    types: '18, 23',
    events: 'copy_folder / copy_file',
    mode: 'creata',
    modeLabel: '新增事件',
    action: '作为新路径处理；复制文件夹会递归扫描，复制文件直接按媒体或可下载扩展名处理。',
  },
  {
    types: '20',
    events: 'folder_rename',
    mode: 'rename',
    modeLabel: '重命名事件',
    action: '先同步数据库和目录缓存；同父目录时重命名本地映射目录，跨父目录时仅同步路径记录。',
  },
  {
    types: '22',
    events: 'delete_file',
    mode: 'remove',
    modeLabel: '删除事件',
    action: '数据库能确认旧路径且 115 当前路径已不存在时，删除对应 STRM、非媒体文件或本地目录；可同步清理整理历史。',
  },
  {
    types: '24',
    events: 'rename_file',
    mode: 'rename',
    modeLabel: '重命名事件',
    action: '支持普通改名及“移动 + 改名”；迁移并更新 STRM，同步关联文件。非媒体事件只处理文件自身，缺失时按新路径恢复。',
  },
  {
    types: '其它',
    events: '浏览、标星、标签及未接入类型',
    mode: null,
    modeLabel: '不处理',
    action: '仅保存生活事件记录，不修改文件数据库，也不操作本地文件。',
  },
];

const lifePathRuleRows = [
  {
    stage: '路径优先级',
    condition: '新路径命中未识别目录',
    result: '跳过文件动作；重命名事件的数据库路径同步已在此前完成。',
  },
  {
    stage: '路径优先级',
    condition: '新路径命中待整理目录',
    result: '优先进入 MoviePilot 网盘整理，不直接按媒体库新增处理。',
  },
  {
    stage: '媒体目录',
    condition: '路径命中“本地 STRM 目录 # 网盘媒体库目录”映射',
    result: '将网盘相对路径映射到本地目录，再进行生成、迁移、重命名或删除。',
  },
  {
    stage: '媒体文件',
    condition: '扩展名属于可识别媒体后缀',
    result: '生成或迁移 STRM；生成前校验黑名单、最小文件大小和 pickcode。',
  },
  {
    stage: '非媒体文件',
    condition: '扩展名属于可下载媒体数据文件后缀',
    result: '还需开启“下载媒体数据文件”并通过黑白名单，才会下载；移动和重命名只处理文件自身。',
  },
  {
    stage: '删除保护',
    condition: '数据库没有旧路径、路径仍存在于 115、或位于待整理/未识别目录',
    result: '不删除本地文件，避免误删。',
  },
  {
    stage: '整理去重',
    condition: '事件由插件网盘整理流程触发',
    result: '通过创建和删除缓存抑制重复生成、重复删除；目标 STRM 由“网盘整理”模式决定是否补建。',
  },
];

const isLifeModeEnabled = (mode) => {
  const c = config?.value ?? config;
  return Array.isArray(c?.monitor_life_event_modes) && c.monitor_life_event_modes.includes(mode);
};

const lifeMoveMatrixRows = computed(() => {
  const c = config?.value ?? config;
  const mode = c.monitor_life_move_media_mode;
  const recreateKeep = Boolean(c.monitor_life_move_media_keep_old_strm);
  const recreateCreate = Boolean(c.monitor_life_move_media_create_new_strm);
  const outRemove = Boolean(c.monitor_life_move_out_media_remove_local_strm);
  const toTransferRemove = Boolean(c.monitor_life_move_media_to_transfer_remove_local_strm);
  const localMoveRelated = Boolean(c.monitor_life_move_media_local_move_related_files);

  const mediaToMediaAction =
    mode === 'local_move'
      ? `本地迁移旧 STRM（关联文件迁移=${localMoveRelated ? '开启' : '关闭'}）`
      : `按 recreate 执行：保留旧STRM=${recreateKeep ? '是' : '否'}，生成新STRM=${recreateCreate ? '是' : '否'}`;

  const map = {
    '媒体->媒体': mediaToMediaAction,
    '媒体->待整理': `可选删除旧本地STRM（当前=${toTransferRemove ? '是' : '否'}），然后走网盘整理`,
    '媒体->其它': `可选删除旧本地STRM（当前=${outRemove ? '是' : '否'}）`,
    '待整理->媒体': '按“迁入媒体目录”处理，生成新STRM',
    '待整理->待整理': '直接走网盘整理',
    '待整理->其它': '不处理（安全跳过）',
    '其它->媒体': '按“迁入媒体目录”处理，生成新STRM',
    '其它->待整理': '直接走网盘整理',
    '其它->其它': '不处理（安全跳过）',
  };

  const rows = [
    ['媒体', '媒体'],
    ['媒体', '待整理'],
    ['媒体', '其它'],
    ['待整理', '媒体'],
    ['待整理', '待整理'],
    ['待整理', '其它'],
    ['其它', '媒体'],
    ['其它', '待整理'],
    ['其它', '其它'],
  ];
  return rows.map(([source, target]) => ({
    source,
    target,
    sourceLabel: source,
    targetLabel: target,
    action: map[`${source}->${target}`],
  }));
});
</script>

<style scoped>
.p115-tab-pane {
  padding: 16px;
}

.p115-panel-body {
  padding: 14px 16px;
}

.p115-collapsible-head {
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.p115-collapsible-head:hover {
  background-color: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.03));
}

.p115-collapsible-head.is-collapsed {
  border-bottom-color: transparent;
}

.p115-path-pair {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.p115-path-field {
  flex: 1 1 200px;
  min-width: 140px;
}

.p115-path-sep {
  flex-shrink: 0;
  color: rgba(var(--v-theme-on-surface), 0.42);
}

.p115-cd2-field {
  flex: 0 1 168px;
  min-width: 140px;
}

.p115-tool-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 14px;
}

.p115-table-scroll {
  max-width: 100%;
  overflow-x: auto;
}

.p115-matrix-table {
  background: transparent;
}

.p115-life-table {
  min-width: 820px;
  background: transparent;
}

.p115-rule-table {
  min-width: 720px;
}

.p115-life-table :deep(th) {
  white-space: nowrap;
  color: rgba(var(--v-theme-on-surface), 0.72);
  font-size: 0.75rem;
}

.p115-life-table :deep(td) {
  min-width: 120px;
  padding-top: 10px !important;
  padding-bottom: 10px !important;
  vertical-align: top;
  line-height: 1.55;
}

.p115-life-table :deep(td:last-child) {
  min-width: 300px;
}

.p115-type-cell {
  min-width: 64px !important;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .p115-tab-pane {
    padding: 12px;
  }

  .p115-panel-body {
    padding: 12px;
  }

  .p115-cd2-field {
    flex: 1 1 100%;
  }
}
</style>
