<template>
  <div class="p115-root p115-page" :class="{ 'p115-page--embedded': embedded }">
    <div :class="embedded ? 'p115-page-embedded-shell' : 'p115-dialog-card p115-page-standalone'">
      <!-- 独立弹窗模式顶栏 -->
      <div v-if="!embedded" class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-cloud-braces" size="16" />
          </span>
          <span class="p115-dialog-head__title">115 STRM 全能助手</span>
        </div>
        <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="emit('close')">
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <!-- 主体区域 -->
      <div :class="embedded ? '' : 'p115-page-scroll'">
        <v-alert
          v-if="error"
          type="error"
          density="compact"
          class="mb-3"
          variant="tonal"
          closable
          @click:close="error = null"
        >
          {{ error }}
        </v-alert>
        <v-alert
          v-if="actionMessage"
          :type="actionMessageType"
          density="compact"
          class="mb-3"
          variant="tonal"
          closable
          @click:close="actionMessage = null"
        >
          {{ actionMessage }}
        </v-alert>

        <v-skeleton-loader v-if="loading && !initialDataLoaded" type="article, actions" class="bg-transparent" />

        <div v-if="initialDataLoaded">
          <!-- 快捷操作栏 -->
          <v-card flat class="p115-surface mb-3">
            <div class="pa-3 d-flex flex-wrap align-center gap-2">
              <v-btn
                color="primary"
                variant="flat"
                size="small"
                prepend-icon="mdi-sync"
                :disabled="!status.enabled || !status.has_client || actionLoading"
                :loading="syncLoading"
                @click="fullSyncConfirmDialog = true"
              >
                全量同步
              </v-btn>
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-database-sync"
                :disabled="!status.enabled || !status.has_client || actionLoading"
                :loading="syncDbLoading"
                @click="fullSyncDbConfirmDialog = true"
              >
                同步数据库
              </v-btn>
              <v-btn
                color="default"
                variant="tonal"
                size="small"
                prepend-icon="mdi-cloud-download-outline"
                :disabled="!status.enabled || !status.has_client || actionLoading"
                @click="openOfflineDownloadDialog"
              >
                离线下载
              </v-btn>
              <v-btn
                color="default"
                variant="tonal"
                size="small"
                prepend-icon="mdi-bug-check-outline"
                :disabled="!status.enabled || !status.has_client"
                @click="checkLifeEventStatus"
              >
                生活事件检测
              </v-btn>
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-qrcode-scan"
                @click="openQrCodeDialog"
              >
                115 扫码登录
              </v-btn>
              <v-spacer class="d-none d-sm-block" />
              <v-btn
                color="default"
                variant="text"
                size="small"
                prepend-icon="mdi-refresh"
                :disabled="refreshing"
                :loading="refreshing"
                @click="refreshStatus"
              >
                刷新
              </v-btn>
            </div>
          </v-card>

          <!-- 状态与功能区 -->
          <v-row>
            <!-- 左列：系统状态 / 115 账户 / 功能配置 / 同步删除历史 -->
            <v-col cols="12" md="6">
              <!-- 系统状态 -->
              <v-card flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-information-outline" size="15" />
                  </span>
                  <span class="p115-section-head__title">系统状态</span>
                </div>
                <v-card-text class="pa-0">
                  <v-list bg-color="transparent" class="bg-transparent pa-0">
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon :color="status.enabled ? 'success' : 'grey'" icon="mdi-power" size="small" />
                      </template>
                      <v-list-item-title class="text-body-2">插件状态</v-list-item-title>
                      <template v-slot:append>
                        <v-chip :color="status.enabled ? 'success' : 'grey'" size="x-small" variant="tonal">
                          {{ status.enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="status.has_client && configState.cookies ? 'success' : 'error'"
                          icon="mdi-account-check-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">115 客户端状态</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="status.has_client && configState.cookies ? 'success' : 'error'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ status.has_client && configState.cookies ? '已连接' : '未连接' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="status.running ? 'warning' : 'success'"
                          icon="mdi-play-circle-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">任务状态</v-list-item-title>
                      <template v-slot:append>
                        <v-chip :color="status.running ? 'warning' : 'success'" size="x-small" variant="tonal">
                          {{ status.running ? '运行中' : '空闲' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>

              <!-- 115 账户与空间 -->
              <v-card flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-account-box-outline" size="15" />
                  </span>
                  <span class="p115-section-head__title">115 账户与空间</span>
                  <v-spacer />
                  <v-btn
                    size="x-small"
                    variant="text"
                    color="primary"
                    prepend-icon="mdi-qrcode-scan"
                    @click="openQrCodeDialog"
                  >
                    扫码登录
                  </v-btn>
                </div>
                <v-card-text class="pa-0">
                  <v-skeleton-loader
                    v-if="userInfo.loading || storageInfo.loading"
                    type="list-item-avatar-three-line, list-item-three-line"
                    class="bg-transparent"
                  />
                  <div v-else>
                    <div v-if="userInfo.error || storageInfo.error" class="pa-3">
                      <div class="p115-callout p115-callout--warning">
                        <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                          <v-icon icon="mdi-alert-outline" size="15" />
                        </span>
                        <div class="p115-min-w-0">
                          <div class="p115-callout__desc mt-0">{{ userInfo.error || storageInfo.error }}</div>
                        </div>
                      </div>
                    </div>
                    <v-list v-else bg-color="transparent" class="bg-transparent pa-0">
                      <v-list-item class="px-4 py-1">
                        <template v-slot:prepend>
                          <v-avatar size="34" class="mr-2">
                            <v-img v-if="userInfo.avatar" :src="userInfo.avatar" :alt="userInfo.name" />
                            <v-icon v-else icon="mdi-account-circle" />
                          </v-avatar>
                        </template>
                        <v-list-item-title class="text-body-1 font-weight-medium">
                          {{ userInfo.name || '未知用户' }}
                        </v-list-item-title>
                      </v-list-item>
                      <v-divider class="my-0" />
                      <v-list-item class="px-4 py-1">
                        <template v-slot:prepend>
                          <v-icon
                            :color="userInfo.is_vip ? 'amber-darken-2' : 'grey'"
                            icon="mdi-shield-crown-outline"
                            size="small"
                          />
                        </template>
                        <v-list-item-title class="text-body-2">VIP 状态</v-list-item-title>
                        <template v-slot:append>
                          <v-chip
                            :color="userInfo.is_vip ? 'success' : 'grey'"
                            size="x-small"
                            variant="tonal"
                            class="p115-tabular"
                          >
                            {{ userInfo.is_vip ? (userInfo.is_forever_vip ? '永久 VIP' : `VIP (至 ${userInfo.vip_expire_date || 'N/A'})`) : '非 VIP' }}
                          </v-chip>
                        </template>
                      </v-list-item>
                      <v-divider class="my-0" />
                      <v-list-item class="px-4 py-2">
                        <div class="d-flex align-center justify-space-between mb-1">
                          <span class="text-body-2">存储空间</span>
                          <span
                            v-if="storageInfo.used && storageInfo.total"
                            class="text-caption font-weight-medium text-primary p115-tabular"
                          >
                            {{ calculateStoragePercentage(storageInfo.used, storageInfo.total).toFixed(1) }}%
                          </span>
                        </div>
                        <v-list-item-subtitle
                          v-if="storageInfo.used && storageInfo.total"
                          class="text-caption p115-tabular"
                        >
                          已用 {{ storageInfo.used }} / 总共 {{ storageInfo.total }}（剩余 {{ storageInfo.remaining }}）
                        </v-list-item-subtitle>
                        <v-progress-linear
                          v-if="storageInfo.used && storageInfo.total"
                          :model-value="calculateStoragePercentage(storageInfo.used, storageInfo.total)"
                          color="primary"
                          height="6"
                          rounded
                          class="mt-2"
                        />
                        <v-list-item-subtitle v-else class="text-caption text-medium-emphasis">
                          存储信息不可用
                        </v-list-item-subtitle>
                      </v-list-item>
                    </v-list>
                  </div>
                </v-card-text>
              </v-card>

              <!-- 功能配置状态 -->
              <v-card flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-puzzle-outline" size="15" />
                  </span>
                  <span class="p115-section-head__title">功能配置</span>
                </div>
                <v-card-text class="pa-0">
                  <v-list bg-color="transparent" class="bg-transparent pa-0">
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.transfer_monitor_enabled ? 'success' : 'grey'"
                          icon="mdi-file-move-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">监控 MP 整理</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.transfer_monitor_enabled ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.transfer_monitor_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.timing_full_sync_strm ? 'success' : 'grey'"
                          icon="mdi-sync"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">定期全量同步</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.timing_full_sync_strm ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.timing_full_sync_strm ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.increment_sync_strm_enabled ? 'success' : 'grey'"
                          icon="mdi-book-sync-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">定期增量同步</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.increment_sync_strm_enabled ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.increment_sync_strm_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.monitor_life_enabled ? 'success' : 'grey'"
                          icon="mdi-calendar-heart-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">监控 115 生活事件</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.monitor_life_enabled ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.monitor_life_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.pan_transfer_enabled ? 'success' : 'grey'"
                          icon="mdi-transfer"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">网盘整理</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.pan_transfer_enabled ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.pan_transfer_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.clear_recyclebin_enabled || configState.clear_receive_path_enabled ? 'success' : 'grey'"
                          icon="mdi-broom"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">定期清理</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.clear_recyclebin_enabled || configState.clear_receive_path_enabled ? 'success' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.clear_recyclebin_enabled || configState.clear_receive_path_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                    <v-divider class="my-0" />
                    <v-list-item class="px-4 py-0" style="min-height: 38px;">
                      <template v-slot:prepend>
                        <v-icon
                          :color="configState.sync_del_enabled ? 'warning' : 'grey'"
                          icon="mdi-delete-sweep-outline"
                          size="small"
                        />
                      </template>
                      <v-list-item-title class="text-body-2">同步删除</v-list-item-title>
                      <template v-slot:append>
                        <v-chip
                          :color="configState.sync_del_enabled ? 'warning' : 'grey'"
                          size="x-small"
                          variant="tonal"
                        >
                          {{ configState.sync_del_enabled ? '已启用' : '已禁用' }}
                        </v-chip>
                      </template>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>

              <!-- 同步删除历史记录 -->
              <v-card v-if="configState.sync_del_enabled" flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                    <v-icon icon="mdi-history" size="15" />
                  </span>
                  <span class="p115-section-head__title">同步删除记录</span>
                  <v-spacer />
                  <v-btn
                    v-if="syncDelHistoryTotal > 5"
                    size="x-small"
                    variant="text"
                    prepend-icon="mdi-open-in-new"
                    class="p115-tabular"
                    @click="syncDelHistoryDialog.show = true"
                  >
                    查看全部 ({{ syncDelHistoryTotal }})
                  </v-btn>
                  <v-btn
                    icon
                    size="x-small"
                    variant="text"
                    :loading="syncDelHistoryLoading"
                    aria-label="刷新同步删除记录"
                    @click="loadSyncDelHistory"
                  >
                    <v-icon size="17">mdi-refresh</v-icon>
                  </v-btn>
                </div>
                <v-card-text class="pa-0">
                  <v-skeleton-loader
                    v-if="syncDelHistoryLoading"
                    type="list-item-avatar-three-line@3"
                    class="bg-transparent"
                  />
                  <div v-else-if="syncDelHistory.length === 0" class="text-center py-6">
                    <v-icon icon="mdi-information-outline" size="large" color="grey" class="mb-1" />
                    <div class="text-caption text-medium-emphasis">暂无删除记录</div>
                  </div>
                  <v-list v-else bg-color="transparent" class="bg-transparent pa-0">
                    <template v-for="(item, index) in displayedSyncDelHistory" :key="item.unique || index">
                      <v-list-item class="px-4 py-2">
                        <template v-slot:prepend>
                          <v-avatar size="44" rounded class="mr-3">
                            <v-img v-if="item.image" :src="item.image" :alt="item.title" cover />
                            <v-icon v-else icon="mdi-movie-outline" />
                          </v-avatar>
                        </template>
                        <v-list-item-title class="text-body-2 font-weight-medium">{{ item.title }}</v-list-item-title>
                        <v-list-item-subtitle class="text-caption">
                          <div class="d-flex flex-wrap align-center gap-1 mt-1 p115-tabular">
                            <v-chip size="x-small" variant="tonal" color="primary">{{ item.type }}</v-chip>
                            <span v-if="item.year" class="text-medium-emphasis">· {{ item.year }}</span>
                            <span v-if="item.season" class="text-medium-emphasis">· S{{ String(item.season).padStart(2, '0') }}</span>
                            <span v-if="item.episode" class="text-medium-emphasis">· E{{ String(item.episode).padStart(2, '0') }}</span>
                          </div>
                          <div class="text-medium-emphasis mt-1 p115-tabular">{{ item.del_time }}</div>
                        </v-list-item-subtitle>
                        <template v-slot:append>
                          <v-btn
                            icon
                            size="x-small"
                            variant="text"
                            color="error"
                            :loading="deletingHistoryId === item.unique"
                            aria-label="删除记录"
                            @click="confirmDeleteHistory(item)"
                          >
                            <v-icon size="17">mdi-delete-outline</v-icon>
                          </v-btn>
                        </template>
                      </v-list-item>
                      <v-divider v-if="index < displayedSyncDelHistory.length - 1" class="my-0" />
                    </template>
                  </v-list>
                </v-card-text>
              </v-card>
            </v-col>

            <!-- 右列：配置提醒 / 路径配置 / STRM 同步执行记录 -->
            <v-col cols="12" md="6">
              <!-- 配置异常提醒 -->
              <div v-if="!status.has_client || !configState.cookies" class="p115-callout p115-callout--error mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
                  <v-icon icon="mdi-alert-circle-outline" size="16" />
                </span>
                <div class="p115-min-w-0 flex-grow-1">
                  <div class="p115-callout__title">未配置 115 Cookie 或 Cookie 无效</div>
                  <div class="p115-callout__desc">
                    可直接点击下方按钮扫码登录，或前往配置页面粘贴 115 Cookie。
                  </div>
                  <div class="d-flex flex-wrap gap-2 mt-2">
                    <v-btn
                      color="primary"
                      variant="flat"
                      size="small"
                      prepend-icon="mdi-qrcode-scan"
                      @click="openQrCodeDialog"
                    >
                      扫码登录
                    </v-btn>
                    <v-btn
                      color="default"
                      variant="tonal"
                      size="small"
                      prepend-icon="mdi-cog-outline"
                      @click="emit('switch')"
                    >
                      前往配置
                    </v-btn>
                  </div>
                </div>
              </div>

              <div v-else-if="!isProperlyConfigured" class="p115-callout p115-callout--warning mb-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-alert-outline" size="16" />
                </span>
                <div class="p115-min-w-0 flex-grow-1">
                  <div class="p115-callout__title">路径配置不完整</div>
                  <div class="p115-callout__desc">您已配置 115 Cookie，但部分同步功能路径尚未配置。</div>
                  <div class="mt-2">
                    <v-btn
                      color="primary"
                      variant="tonal"
                      size="small"
                      prepend-icon="mdi-cog-outline"
                      @click="emit('switch')"
                    >
                      前往配置
                    </v-btn>
                  </div>
                </div>
              </div>

              <!-- 路径配置 -->
              <v-card flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-folder-search-outline" size="15" />
                  </span>
                  <span class="p115-section-head__title">路径配置</span>
                </div>
                <v-card-text class="pa-0">
                  <div v-if="!hasAnyEnabledPathSection" class="text-center py-6 text-caption text-medium-emphasis">
                    暂未启用任何路径同步或整理功能
                  </div>
                  <v-list v-else bg-color="transparent" class="bg-transparent pa-0">
                    <!-- 监控 MP 整理路径 -->
                    <v-list-item v-if="configState.transfer_monitor_enabled" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">监控 MP 整理路径</div>
                        <template v-if="getPathsCount(configState.transfer_monitor_paths) > 0">
                          <template
                            v-for="(path, index) in getParsedPaths(configState.transfer_monitor_paths)"
                            :key="`transfer-${index}`"
                          >
                            <div class="p115-path-row mb-2">
                              <v-row dense align="center">
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="primary" class="mr-2 flex-shrink-0">mdi-folder-home-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.local">
                                    <span class="text-caption text-medium-emphasis d-block">本地目录</span>
                                    <span class="text-caption p115-mono">{{ path.local || '-' }}</span>
                                  </div>
                                </v-col>
                                <v-col cols="12" sm="2" class="text-center">
                                  <v-icon color="primary" size="small">mdi-arrow-left-right</v-icon>
                                </v-col>
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-cloud-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.remote">
                                    <span class="text-caption text-medium-emphasis d-block">网盘目录</span>
                                    <span class="text-caption p115-mono">{{ path.remote || '-' }}</span>
                                  </div>
                                </v-col>
                              </v-row>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置路径</div>
                      </div>
                    </v-list-item>

                    <!-- 全量同步路径 -->
                    <v-list-item v-if="configState.timing_full_sync_strm" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">全量同步路径</div>
                        <template v-if="getPathsCount(configState.full_sync_strm_paths) > 0">
                          <template
                            v-for="(path, index) in getParsedPaths(configState.full_sync_strm_paths)"
                            :key="`fullsync-${index}`"
                          >
                            <div class="p115-path-row mb-2">
                              <v-row dense align="center">
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="primary" class="mr-2 flex-shrink-0">mdi-folder-home-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.local">
                                    <span class="text-caption text-medium-emphasis d-block">本地目录</span>
                                    <span class="text-caption p115-mono">{{ path.local || '-' }}</span>
                                  </div>
                                </v-col>
                                <v-col cols="12" sm="2" class="text-center">
                                  <v-icon color="primary" size="small">mdi-arrow-left-right</v-icon>
                                </v-col>
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-cloud-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.remote">
                                    <span class="text-caption text-medium-emphasis d-block">网盘目录</span>
                                    <span class="text-caption p115-mono">{{ path.remote || '-' }}</span>
                                  </div>
                                </v-col>
                              </v-row>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置路径</div>
                      </div>
                    </v-list-item>

                    <!-- 增量同步路径 -->
                    <v-list-item v-if="configState.increment_sync_strm_enabled" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">增量同步路径</div>
                        <template v-if="getPathsCount(configState.increment_sync_strm_paths) > 0">
                          <template
                            v-for="(path, index) in getParsedPaths(configState.increment_sync_strm_paths)"
                            :key="`incsync-${index}`"
                          >
                            <div class="p115-path-row mb-2">
                              <v-row dense align="center">
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="primary" class="mr-2 flex-shrink-0">mdi-folder-home-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.local">
                                    <span class="text-caption text-medium-emphasis d-block">本地目录</span>
                                    <span class="text-caption p115-mono">{{ path.local || '-' }}</span>
                                  </div>
                                </v-col>
                                <v-col cols="12" sm="2" class="text-center">
                                  <v-icon color="primary" size="small">mdi-arrow-left-right</v-icon>
                                </v-col>
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-cloud-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.remote">
                                    <span class="text-caption text-medium-emphasis d-block">网盘目录</span>
                                    <span class="text-caption p115-mono">{{ path.remote || '-' }}</span>
                                  </div>
                                </v-col>
                              </v-row>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置路径</div>
                      </div>
                    </v-list-item>

                    <!-- 监控 115 生活事件路径 -->
                    <v-list-item v-if="configState.monitor_life_enabled" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">监控 115 生活事件路径</div>
                        <template v-if="getPathsCount(configState.monitor_life_paths) > 0">
                          <template
                            v-for="(path, index) in getParsedPaths(configState.monitor_life_paths)"
                            :key="`life-${index}`"
                          >
                            <div class="p115-path-row mb-2">
                              <v-row dense align="center">
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="primary" class="mr-2 flex-shrink-0">mdi-folder-home-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.local">
                                    <span class="text-caption text-medium-emphasis d-block">本地目录</span>
                                    <span class="text-caption p115-mono">{{ path.local || '-' }}</span>
                                  </div>
                                </v-col>
                                <v-col cols="12" sm="2" class="text-center">
                                  <v-icon color="primary" size="small">mdi-arrow-left-right</v-icon>
                                </v-col>
                                <v-col cols="12" sm="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-cloud-outline</v-icon>
                                  <div class="text-truncate w-100" :title="path.remote">
                                    <span class="text-caption text-medium-emphasis d-block">网盘目录</span>
                                    <span class="text-caption p115-mono">{{ path.remote || '-' }}</span>
                                  </div>
                                </v-col>
                              </v-row>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置路径</div>
                      </div>
                    </v-list-item>

                    <!-- 网盘整理目录（支持一键手动整理） -->
                    <v-list-item v-if="configState.pan_transfer_enabled" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">网盘整理目录</div>
                        <template v-if="getPanTransferPathsCount(configState.pan_transfer_paths) > 0">
                          <template
                            v-for="(pathItem, index) in getParsedPanTransferPaths(configState.pan_transfer_paths)"
                            :key="`pan-${index}`"
                          >
                            <div class="p115-path-row mb-2 d-flex align-center justify-space-between gap-2">
                              <div class="d-flex align-center p115-min-w-0 flex-grow-1">
                                <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-folder-arrow-down-outline</v-icon>
                                <div class="text-truncate w-100" :title="pathItem.path">
                                  <span class="text-caption text-medium-emphasis d-block">待整理网盘目录</span>
                                  <span class="text-caption p115-mono">{{ pathItem.path }}</span>
                                </div>
                              </div>
                              <v-btn
                                size="x-small"
                                color="primary"
                                variant="tonal"
                                prepend-icon="mdi-play"
                                class="flex-shrink-0"
                                :disabled="!status.enabled || !status.has_client"
                                @click="openManualTransferDialog(pathItem.path)"
                              >
                                手动整理
                              </v-btn>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置网盘整理目录</div>
                      </div>
                    </v-list-item>

                    <!-- 目录上传路径 -->
                    <v-list-item v-if="configState.directory_upload_enabled" class="px-4 py-2">
                      <div>
                        <div class="text-body-2 font-weight-medium mb-2">目录上传路径</div>
                        <template v-if="configState.directory_upload_path && configState.directory_upload_path.length > 0">
                          <template
                            v-for="(pathGroup, groupIndex) in configState.directory_upload_path"
                            :key="`upload-group-${groupIndex}`"
                          >
                            <div class="p115-path-row mb-2">
                              <v-row dense align="center">
                                <v-col cols="12" md="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="primary" class="mr-2 flex-shrink-0">mdi-folder-table-outline</v-icon>
                                  <div class="text-truncate w-100" :title="pathGroup.src">
                                    <span class="text-caption text-medium-emphasis d-block">本地监控</span>
                                    <span class="text-caption p115-mono">{{ pathGroup.src || '-' }}</span>
                                  </div>
                                </v-col>
                                <v-col cols="12" md="2" class="text-center">
                                  <v-icon color="primary" size="small">mdi-arrow-right</v-icon>
                                </v-col>
                                <v-col cols="12" md="5" class="d-flex align-center p115-min-w-0">
                                  <v-icon size="small" color="success" class="mr-2 flex-shrink-0">mdi-cloud-upload-outline</v-icon>
                                  <div class="text-truncate w-100" :title="pathGroup.dest_remote">
                                    <span class="text-caption text-medium-emphasis d-block">网盘上传</span>
                                    <span class="text-caption p115-mono">{{ pathGroup.dest_remote || '-' }}</span>
                                  </div>
                                </v-col>
                              </v-row>
                              <div
                                v-if="pathGroup.dest_local || typeof pathGroup.delete === 'boolean'"
                                class="mt-2 pt-2 p115-path-subdivider"
                              >
                                <v-row dense align="center">
                                  <v-col cols="12" :md="typeof pathGroup.delete === 'boolean' ? 7 : 12">
                                    <div v-if="pathGroup.dest_local" class="d-flex align-center p115-min-w-0">
                                      <v-icon size="small" color="warning" class="mr-2 flex-shrink-0">mdi-content-copy</v-icon>
                                      <div class="text-truncate w-100" :title="pathGroup.dest_local">
                                        <span class="text-caption text-medium-emphasis d-block">本地复制</span>
                                        <span class="text-caption p115-mono">{{ pathGroup.dest_local }}</span>
                                      </div>
                                    </div>
                                  </v-col>
                                  <v-col
                                    v-if="typeof pathGroup.delete === 'boolean'"
                                    cols="12"
                                    :md="pathGroup.dest_local ? 5 : 12"
                                    class="d-flex align-center"
                                    :class="{ 'justify-md-end': pathGroup.dest_local }"
                                  >
                                    <v-icon
                                      size="small"
                                      :color="pathGroup.delete ? 'error' : 'grey'"
                                      class="mr-1 flex-shrink-0"
                                    >
                                      {{ pathGroup.delete ? 'mdi-delete-outline' : 'mdi-delete-off-outline' }}
                                    </v-icon>
                                    <span
                                      class="text-caption"
                                      :class="pathGroup.delete ? 'text-error' : 'text-medium-emphasis'"
                                    >
                                      {{ pathGroup.delete ? '删除源' : '不删源' }}
                                    </span>
                                  </v-col>
                                </v-row>
                              </div>
                            </div>
                          </template>
                        </template>
                        <div v-else class="text-caption text-error mt-1">未配置路径</div>
                      </div>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>

              <!-- STRM 同步执行记录 -->
              <v-card flat class="p115-surface mb-3">
                <div class="p115-section-head">
                  <span class="p115-icon-badge p115-icon-badge--sm">
                    <v-icon icon="mdi-history" size="15" />
                  </span>
                  <span class="p115-section-head__title">STRM 同步执行记录</span>
                  <v-chip
                    v-if="strmHistoryTotal > 0"
                    size="x-small"
                    color="primary"
                    variant="tonal"
                    class="p115-tabular"
                  >
                    {{ strmHistoryTotal }} 条
                  </v-chip>
                  <v-spacer />
                  <v-btn
                    v-if="strmHistoryTotal > 5"
                    size="x-small"
                    variant="text"
                    prepend-icon="mdi-open-in-new"
                    @click="strmHistoryDialog.show = true"
                  >
                    查看全部
                  </v-btn>
                  <v-btn
                    icon
                    size="x-small"
                    variant="text"
                    :loading="strmHistoryLoading"
                    aria-label="刷新 STRM 同步执行记录"
                    @click="loadStrmHistory"
                  >
                    <v-icon size="17">mdi-refresh</v-icon>
                  </v-btn>
                </div>
                <v-card-text class="pa-3">
                  <v-skeleton-loader
                    v-if="strmHistoryLoading && !strmHistoryLoaded"
                    type="list-item-two-line@3"
                    class="bg-transparent"
                  />
                  <div v-else-if="strmHistoryItems.length === 0" class="text-center py-6">
                    <v-icon icon="mdi-playlist-remove" size="large" color="grey" class="mb-1" />
                    <div class="text-caption text-medium-emphasis">暂无 STRM 执行记录</div>
                  </div>
                  <div v-else class="d-flex flex-column gap-2">
                    <div
                      v-for="(row, idx) in displayedStrmHistory"
                      :key="row.unique || idx"
                      class="p115-record-item"
                      :class="{ 'p115-record-item--fail': !row.success }"
                    >
                      <div class="d-flex align-center justify-space-between gap-2 mb-1">
                        <div class="d-flex align-center flex-wrap gap-1 p115-min-w-0">
                          <v-chip size="x-small" color="primary" variant="flat">{{ kindLabel(row.kind) }}</v-chip>
                          <v-chip size="x-small" :color="row.success ? 'success' : 'error'" variant="tonal">
                            {{ row.success ? '成功' : '失败' }}
                          </v-chip>
                          <span class="text-caption text-medium-emphasis p115-tabular">{{ row.finished_at }}</span>
                        </div>
                        <v-btn
                          icon
                          size="x-small"
                          variant="text"
                          color="error"
                          :loading="deletingStrmId === row.unique"
                          :disabled="!row.unique"
                          aria-label="删除记录"
                          @click="deleteStrmRecord(row.unique)"
                        >
                          <v-icon size="16">mdi-delete-outline</v-icon>
                        </v-btn>
                      </div>
                      <div class="text-caption text-medium-emphasis mb-1 p115-tabular">
                        耗时 <strong>{{ formatNum(row.elapsed_sec) }}</strong> 秒 · 扫描
                        <strong>{{ row.total_iterated }}</strong> 项
                        <template v-if="row.kind === 'increment'">
                          · API <strong>{{ row.api_requests }}</strong> 次
                        </template>
                      </div>
                      <div class="d-flex flex-wrap gap-1">
                        <v-chip
                          v-for="s in parseStatsEntries(row.stats, row.kind)"
                          :key="s.key"
                          size="x-small"
                          :color="statChipColor(s)"
                          variant="tonal"
                          class="p115-tabular"
                        >
                          {{ s.label }} {{ formatStatValue(s.value) }}
                        </v-chip>
                      </div>
                      <div v-if="!row.success && row.error" class="text-caption text-error mt-1 text-break">
                        {{ row.error }}
                      </div>
                    </div>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </div>
      </div>

      <!-- 独立弹窗模式底部操作栏（embedded 模式隐藏以避免重复） -->
      <div v-if="!embedded" class="p115-action-bar">
        <v-btn
          color="default"
          variant="text"
          size="small"
          prepend-icon="mdi-refresh"
          :disabled="refreshing"
          :loading="refreshing"
          @click="refreshStatus"
        >
          刷新状态
        </v-btn>

        <div class="d-flex align-center flex-wrap gap-2">
          <!-- 更多操作菜单 -->
          <v-menu offset-y>
            <template v-slot:activator="{ props: menuProps }">
              <v-btn v-bind="menuProps" variant="text" size="small" append-icon="mdi-dots-vertical">
                更多
              </v-btn>
            </template>
            <v-list density="compact" bg-color="transparent">
              <v-list-item
                :disabled="!status.enabled || !status.has_client || actionLoading"
                @click="fullSyncConfirmDialog = true"
              >
                <template v-slot:prepend>
                  <v-icon color="warning">mdi-sync</v-icon>
                </template>
                <v-list-item-title>全量同步</v-list-item-title>
              </v-list-item>
              <v-list-item
                :disabled="!status.enabled || !status.has_client || actionLoading"
                @click="fullSyncDbConfirmDialog = true"
              >
                <template v-slot:prepend>
                  <v-icon color="primary">mdi-database-sync</v-icon>
                </template>
                <v-list-item-title>全量同步数据库</v-list-item-title>
              </v-list-item>
              <v-list-item :disabled="!status.enabled || !status.has_client" @click="checkLifeEventStatus">
                <template v-slot:prepend>
                  <v-icon color="info">mdi-bug-check-outline</v-icon>
                </template>
                <v-list-item-title>生活事件检测</v-list-item-title>
              </v-list-item>
              <v-list-item @click="openQrCodeDialog">
                <template v-slot:prepend>
                  <v-icon color="success">mdi-qrcode-scan</v-icon>
                </template>
                <v-list-item-title>115 扫码登录</v-list-item-title>
              </v-list-item>
              <v-list-item
                :disabled="!status.enabled || !status.has_client || actionLoading"
                @click="openOfflineDownloadDialog"
              >
                <template v-slot:prepend>
                  <v-icon color="primary">mdi-cloud-download-outline</v-icon>
                </template>
                <v-list-item-title>离线下载</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>

          <v-btn color="primary" variant="tonal" size="small" prepend-icon="mdi-cog-outline" @click="emit('switch')">
            配置
          </v-btn>
          <v-btn variant="text" size="small" @click="emit('close')">
            关闭
          </v-btn>
        </div>
      </div>
    </div>
  </div>

  <!-- 115 离线下载对话框 -->
  <v-dialog v-model="offlineDownloadDialog.show" max-width="800" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-cloud-download-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">115 离线下载</span>
        </div>
        <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="closeOfflineDownloadDialog">
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="p115-offline-tabbar">
        <div class="p115-segmented p115-segmented--full" role="tablist" aria-label="离线下载视图切换">
          <button
            type="button"
            role="tab"
            class="p115-segmented__btn"
            :class="{ 'is-active': offlineDownloadDialog.activeTab === 'add' }"
            :aria-selected="offlineDownloadDialog.activeTab === 'add'"
            @click="offlineDownloadDialog.activeTab = 'add'"
          >
            <v-icon icon="mdi-plus" size="15" />
            <span>添加任务</span>
          </button>
          <button
            type="button"
            role="tab"
            class="p115-segmented__btn"
            :class="{ 'is-active': offlineDownloadDialog.activeTab === 'tasks' }"
            :aria-selected="offlineDownloadDialog.activeTab === 'tasks'"
            @click="offlineDownloadDialog.activeTab = 'tasks'"
          >
            <v-icon icon="mdi-format-list-bulleted" size="15" />
            <span>任务列表</span>
          </button>
        </div>
      </div>

      <v-window v-model="offlineDownloadDialog.activeTab" :touch="false">
        <v-window-item value="add">
          <div class="p115-dialog-body">
            <div v-if="offlineDownloadDialog.addError" class="p115-callout p115-callout--error mb-3">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
                <v-icon icon="mdi-alert-circle-outline" size="15" />
              </span>
              <div class="p115-min-w-0">
                <div class="p115-callout__desc mt-0 text-break">{{ offlineDownloadDialog.addError }}</div>
              </div>
            </div>

            <v-textarea
              v-model="offlineDownloadDialog.links"
              label="下载链接"
              hint="每行一个链接，支持 http(s)/ftp/magnet/ed2k"
              persistent-hint
              variant="outlined"
              rows="5"
              clearable
            />

            <v-combobox
              v-model="offlineDownloadDialog.destPath"
              :items="offlineDownloadDialog.availablePathStrings"
              label="网盘保存路径 (可选)"
              hint="可选，默认为网盘待整理目录。可从历史路径或配置路径中选择，也可手动输入"
              persistent-hint
              variant="outlined"
              density="compact"
              class="mt-3"
              clearable
            >
              <template v-slot:prepend-inner>
                <v-icon icon="mdi-cloud-outline" size="small" />
              </template>
              <template v-slot:append-inner>
                <v-btn
                  icon="mdi-folder-search-outline"
                  variant="text"
                  size="x-small"
                  class="mr-n2"
                  aria-label="浏览网盘目录"
                  @click.stop="openOfflineDestDirSelector"
                />
              </template>
              <template v-slot:item="{ props: itemProps, item }">
                <v-list-item v-bind="itemProps" :title="getPathLabel(item.raw)" />
              </template>
            </v-combobox>
          </div>
        </v-window-item>

        <v-window-item value="tasks">
          <div class="p115-dialog-body pa-0">
            <div style="overflow-x: auto;" @touchstart.stop @touchmove.stop @touchend.stop>
              <div v-if="offlineDownloadDialog.error" class="pa-3 pb-0">
                <div class="p115-callout p115-callout--error">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
                    <v-icon icon="mdi-alert-circle-outline" size="15" />
                  </span>
                  <div class="p115-min-w-0">
                    <div class="p115-callout__desc mt-0 text-break">{{ offlineDownloadDialog.error }}</div>
                  </div>
                </div>
              </div>

              <v-data-table-server
                :headers="offlineDownloadDialog.headers"
                :items="offlineDownloadDialog.tasks"
                :items-length="offlineDownloadDialog.totalTasks"
                :loading="offlineDownloadDialog.loading"
                :items-per-page="offlineDownloadDialog.itemsPerPage"
                density="compact"
                class="ma-2 bg-transparent"
                no-data-text="没有离线下载任务"
                loading-text="正在加载任务..."
                items-per-page-text="每页条目数"
                style="min-width: 640px;"
                @update:options="fetchOfflineTasks"
              >
                <template v-slot:item.progress="{ item }">
                  <div class="d-flex align-center">
                    <v-progress-linear
                      :model-value="item.percent"
                      :color="getTaskStatusColor(item.status)"
                      :stream="item.status === 0 || item.status === 3"
                      :striped="item.status === 0 || item.status === 3"
                      height="6"
                      rounded
                      class="flex-grow-1 mr-3"
                    />
                    <div
                      class="text-no-wrap text-caption font-weight-medium p115-tabular"
                      style="min-width: 40px; text-align: right;"
                    >
                      {{ item.percent }}%
                    </div>
                  </div>
                </template>
                <template v-slot:item.status_text="{ item }">
                  <v-chip :color="getTaskStatusColor(item.status)" size="x-small" variant="tonal">
                    {{ item.status_text }}
                  </v-chip>
                </template>
              </v-data-table-server>
            </div>
          </div>
        </v-window-item>
      </v-window>

      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" @click="closeOfflineDownloadDialog">
          关闭
        </v-btn>
        <v-btn
          v-if="offlineDownloadDialog.activeTab === 'add'"
          color="primary"
          variant="flat"
          size="small"
          prepend-icon="mdi-plus"
          :loading="offlineDownloadDialog.adding"
          :disabled="!offlineDownloadDialog.links || offlineDownloadDialog.adding"
          @click="addOfflineTask"
        >
          添加任务
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 115 扫码登录对话框 -->
  <QrCodeDialog :qr-dialog="qrDialog" :client-types="clientTypes" @refresh="refreshQrCode" @close="closeQrDialog" />

  <!-- 手动整理确认对话框 -->
  <ManualTransferDialog
    :manual-transfer-dialog="manualTransferDialog"
    @confirm="confirmManualTransfer"
    @close="closeManualTransferDialog"
  />

  <!-- 生活事件故障检查对话框 -->
  <LifeEventCheckDialog
    :life-event-check-dialog="lifeEventCheckDialog"
    @check="checkLifeEventStatus"
    @close="closeLifeEventCheckDialog"
    @copy-debug="copyDebugInfo"
  />

  <!-- 目录选择器对话框 -->
  <DirSelectorDialog
    :dir-dialog="dirDialog"
    :disable-root="true"
    @load-dir="loadDirContent"
    @navigate-up="navigateToParentDir"
    @select-dir="selectDir"
    @confirm="confirmDirSelection"
    @close="closeDirDialog"
  />

  <!-- 全量同步确认对话框 -->
  <FullSyncConfirmDialog
    v-model="fullSyncConfirmDialog"
    :loading="syncLoading"
    :has-media-server-refresh="configState.full_sync_media_server_refresh_enabled"
    @confirm="handleConfirmFullSync"
  />

  <!-- 全量同步数据库确认对话框 -->
  <v-dialog v-model="fullSyncDbConfirmDialog" max-width="460" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
            <v-icon icon="mdi-database-sync" size="16" />
          </span>
          <span class="p115-dialog-head__title">确认全量同步数据库</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="syncDbLoading"
          aria-label="关闭"
          @click="fullSyncDbConfirmDialog = false"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>
      <div class="p115-dialog-body">
        <div class="text-body-2">您确定要立即执行全量同步数据库吗？该操作会覆盖原有数据库数据。</div>
      </div>
      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" :disabled="syncDbLoading" @click="fullSyncDbConfirmDialog = false">
          取消
        </v-btn>
        <v-btn color="warning" variant="flat" size="small" :loading="syncDbLoading" @click="handleConfirmFullSyncDb">
          确认执行
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 全部 STRM 同步执行记录对话框 -->
  <v-dialog v-model="strmHistoryDialog.show" max-width="900" scrollable>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-history" size="16" />
          </span>
          <span class="p115-dialog-head__title p115-tabular">
            STRM 同步执行记录（共 {{ strmHistoryTotal }} 条）
          </span>
        </div>
        <div class="d-flex align-center gap-1 flex-shrink-0">
          <v-btn
            v-if="strmHistoryTotal > 0"
            size="x-small"
            variant="text"
            color="error"
            prepend-icon="mdi-delete-sweep-outline"
            :loading="deletingAllStrm"
            @click="deleteAllStrmConfirmDialog = true"
          >
            清空全部
          </v-btn>
          <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="strmHistoryDialog.show = false">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
      </div>

      <v-card-text class="p115-dialog-body">
        <div v-if="strmHistoryItems.length === 0" class="text-center py-8 text-caption text-medium-emphasis">
          暂无执行记录
        </div>
        <div v-else class="d-flex flex-column gap-2">
          <div
            v-for="(row, idx) in strmHistoryItems"
            :key="row.unique || idx"
            class="p115-record-item"
            :class="{ 'p115-record-item--fail': !row.success }"
          >
            <div class="d-flex align-center justify-space-between gap-2 mb-1">
              <div class="d-flex align-center flex-wrap gap-2">
                <v-chip size="x-small" color="primary" variant="flat">{{ kindLabel(row.kind) }}</v-chip>
                <v-chip size="x-small" :color="row.success ? 'success' : 'error'" variant="tonal">
                  {{ row.success ? '成功' : '失败' }}
                </v-chip>
                <span class="text-caption text-medium-emphasis p115-tabular">{{ row.finished_at }}</span>
              </div>
              <v-btn
                icon
                size="x-small"
                variant="text"
                color="error"
                :loading="deletingStrmId === row.unique"
                :disabled="!row.unique"
                aria-label="删除记录"
                @click="deleteStrmRecord(row.unique)"
              >
                <v-icon size="16">mdi-delete-outline</v-icon>
              </v-btn>
            </div>
            <div class="text-caption text-medium-emphasis mb-1 p115-tabular">
              耗时 <strong>{{ formatNum(row.elapsed_sec) }}</strong> 秒 · 扫描
              <strong>{{ row.total_iterated }}</strong> 项
            </div>
            <div class="d-flex flex-wrap gap-1">
              <v-chip
                v-for="s in parseStatsEntries(row.stats, row.kind)"
                :key="s.key"
                size="x-small"
                :color="statChipColor(s)"
                variant="tonal"
                class="p115-tabular"
              >
                {{ s.label }} {{ formatStatValue(s.value) }}
              </v-chip>
            </div>
            <div v-if="!row.success && row.error" class="text-caption text-error mt-1 text-break">
              {{ row.error }}
            </div>
          </div>
        </div>
      </v-card-text>

      <div class="p115-dialog-foot p115-foot-between">
        <span class="text-caption text-medium-emphasis p115-tabular">共 {{ strmHistoryTotal }} 条</span>
        <v-pagination
          v-if="strmHistoryTotal > strmHistoryLimit"
          v-model="strmHistoryPage"
          :length="Math.ceil(strmHistoryTotal / strmHistoryLimit)"
          :total-visible="7"
          density="compact"
          @update:model-value="loadStrmHistory"
        />
        <v-btn v-else variant="text" size="small" @click="strmHistoryDialog.show = false">
          关闭
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 确认清空全部 STRM 执行记录 -->
  <v-dialog v-model="deleteAllStrmConfirmDialog" max-width="440" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">确认清空记录</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="deletingAllStrm"
          aria-label="关闭"
          @click="deleteAllStrmConfirmDialog = false"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>
      <div class="p115-dialog-body">
        <div class="text-body-2 p115-tabular">
          确定清空全部 <strong>{{ strmHistoryTotal }}</strong> 条 STRM 同步执行记录吗？此操作不可恢复。
        </div>
      </div>
      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" :disabled="deletingAllStrm" @click="deleteAllStrmConfirmDialog = false">
          取消
        </v-btn>
        <v-btn color="error" variant="flat" size="small" :loading="deletingAllStrm" @click="handleConfirmDeleteAllStrm">
          确认清空
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 确认删除单条同步删除历史记录对话框 -->
  <v-dialog v-model="deleteHistoryConfirmDialog.show" max-width="460" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">确认删除记录</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="deletingHistoryId === deleteHistoryConfirmDialog.item?.unique"
          aria-label="关闭"
          @click="deleteHistoryConfirmDialog.show = false"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>
      <div class="p115-dialog-body">
        <div class="text-body-2">确定要删除这条历史记录吗？</div>
        <div v-if="deleteHistoryConfirmDialog.item" class="p115-surface-soft pa-3 mt-3">
          <div class="text-body-2 font-weight-medium">{{ deleteHistoryConfirmDialog.item.title }}</div>
          <div
            v-if="deleteHistoryConfirmDialog.item.path"
            class="text-caption text-medium-emphasis mt-1 text-break p115-mono"
          >
            {{ deleteHistoryConfirmDialog.item.path }}
          </div>
          <div class="text-caption text-medium-emphasis mt-1 p115-tabular">
            {{ deleteHistoryConfirmDialog.item.del_time }}
          </div>
        </div>
      </div>
      <div class="p115-dialog-foot">
        <v-btn
          variant="text"
          size="small"
          :disabled="deletingHistoryId === deleteHistoryConfirmDialog.item?.unique"
          @click="deleteHistoryConfirmDialog.show = false"
        >
          取消
        </v-btn>
        <v-btn
          color="error"
          variant="flat"
          size="small"
          :loading="deletingHistoryId === deleteHistoryConfirmDialog.item?.unique"
          @click="handleConfirmDeleteHistory"
        >
          确认删除
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 确认删除所有同步删除历史对话框 -->
  <v-dialog v-model="deleteAllHistoryConfirmDialog" max-width="460" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">确认删除全部记录</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="deletingAllHistory"
          aria-label="关闭"
          @click="deleteAllHistoryConfirmDialog = false"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>
      <div class="p115-dialog-body">
        <div class="text-body-2 mb-3 p115-tabular">
          确定要删除全部 <strong>{{ syncDelHistoryTotal }}</strong> 条历史记录吗？
        </div>
        <div class="p115-callout p115-callout--error">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__desc mt-0">此操作不可恢复，请谨慎操作！</div>
          </div>
        </div>
      </div>
      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" :disabled="deletingAllHistory" @click="deleteAllHistoryConfirmDialog = false">
          取消
        </v-btn>
        <v-btn color="error" variant="flat" size="small" :loading="deletingAllHistory" @click="handleConfirmDeleteAllHistory">
          确认删除
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <!-- 同步删除历史记录完整弹窗 -->
  <v-dialog v-model="syncDelHistoryDialog.show" max-width="900" scrollable>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
            <v-icon icon="mdi-history" size="16" />
          </span>
          <span class="p115-dialog-head__title p115-tabular">
            同步删除历史记录（共 {{ syncDelHistoryTotal }} 条）
          </span>
        </div>
        <div class="d-flex align-center gap-1 flex-shrink-0">
          <v-btn
            v-if="syncDelHistoryTotal > 0"
            size="x-small"
            variant="text"
            color="error"
            prepend-icon="mdi-delete-sweep-outline"
            :loading="deletingAllHistory"
            @click="confirmDeleteAllHistory"
          >
            一键全部删除
          </v-btn>
          <v-btn
            icon
            size="x-small"
            variant="text"
            :loading="syncDelHistoryLoading"
            aria-label="刷新"
            @click="loadSyncDelHistory"
          >
            <v-icon size="17">mdi-refresh</v-icon>
          </v-btn>
          <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="syncDelHistoryDialog.show = false">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
      </div>

      <v-card-text class="pa-0">
        <v-skeleton-loader v-if="syncDelHistoryLoading" type="list-item-avatar-three-line@5" class="bg-transparent" />
        <div v-else-if="syncDelHistory.length === 0" class="text-center py-8">
          <v-icon icon="mdi-information-outline" size="large" color="grey" class="mb-2" />
          <div class="text-caption text-medium-emphasis">暂无删除历史</div>
        </div>
        <v-list v-else bg-color="transparent" class="bg-transparent pa-0">
          <template v-for="(item, index) in syncDelHistory" :key="item.unique || index">
            <v-list-item class="px-4 py-2">
              <template v-slot:prepend>
                <v-avatar size="52" rounded class="mr-3">
                  <v-img v-if="item.image" :src="item.image" :alt="item.title" cover />
                  <v-icon v-else icon="mdi-movie-outline" />
                </v-avatar>
              </template>
              <v-list-item-title class="text-body-1 font-weight-medium">{{ item.title }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">
                <div class="d-flex flex-wrap align-center gap-1 mt-1 p115-tabular">
                  <v-chip size="x-small" variant="tonal" color="primary">{{ item.type }}</v-chip>
                  <span v-if="item.year" class="text-medium-emphasis">· {{ item.year }}</span>
                  <span v-if="item.season" class="text-medium-emphasis">· S{{ String(item.season).padStart(2, '0') }}</span>
                  <span v-if="item.episode" class="text-medium-emphasis">· E{{ String(item.episode).padStart(2, '0') }}</span>
                </div>
                <div v-if="item.path" class="text-medium-emphasis mt-1 text-break p115-mono">{{ item.path }}</div>
                <div class="text-medium-emphasis mt-1 p115-tabular">{{ item.del_time }}</div>
              </v-list-item-subtitle>
              <template v-slot:append>
                <v-btn
                  icon
                  size="x-small"
                  variant="text"
                  color="error"
                  :loading="deletingHistoryId === item.unique"
                  aria-label="删除记录"
                  @click="confirmDeleteHistory(item)"
                >
                  <v-icon size="17">mdi-delete-outline</v-icon>
                </v-btn>
              </template>
            </v-list-item>
            <v-divider v-if="index < syncDelHistory.length - 1" class="my-0" />
          </template>
        </v-list>
      </v-card-text>

      <div class="p115-dialog-foot p115-foot-between">
        <div v-if="syncDelHistoryTotal > 0" class="text-caption text-medium-emphasis p115-tabular">
          显示第 {{ (syncDelHistoryPage - 1) * syncDelHistoryLimit + 1 }} -
          {{ Math.min(syncDelHistoryPage * syncDelHistoryLimit, syncDelHistoryTotal) }} 条，共 {{ syncDelHistoryTotal }} 条
        </div>
        <span v-else class="text-caption text-medium-emphasis">共 0 条</span>
        <v-pagination
          v-if="syncDelHistoryTotal > syncDelHistoryLimit"
          v-model="syncDelHistoryPage"
          :length="Math.ceil(syncDelHistoryTotal / syncDelHistoryLimit)"
          :total-visible="7"
          density="compact"
          @update:model-value="loadSyncDelHistory"
        />
        <v-btn v-else variant="text" size="small" @click="syncDelHistoryDialog.show = false">
          关闭
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../styles/neo-theme.css';
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { P115_STRM_HELPER_PLUGIN_ID } from '../utils/pluginId.js';
import {
  kindLabel,
  parseStatsEntries,
  statChipColor,
  formatStatValue,
  formatNum,
} from '../utils/strmHistoryDisplay.js';
import { useQrCode } from './composables/useQrCode.js';
import FullSyncConfirmDialog from './dialogs/FullSyncConfirmDialog.vue';
import DirSelectorDialog from './dialogs/DirSelectorDialog.vue';
import QrCodeDialog from './dialogs/QrCodeDialog.vue';
import ManualTransferDialog from './dialogs/ManualTransferDialog.vue';
import LifeEventCheckDialog from './dialogs/LifeEventCheckDialog.vue';

const props = defineProps({
  api: {
    type: [Object, Function],
    required: true,
  },
  initialConfig: {
    type: Object,
    default: () => ({}),
  },
  embedded: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'switch', 'update:config', 'action']);

const pluginId = P115_STRM_HELPER_PLUGIN_ID;

// 局部配置副本，避免直接修改只读 prop
const configState = reactive({ ...(props.initialConfig || {}) });

watch(
  () => props.initialConfig,
  (val) => {
    if (val && typeof val === 'object') {
      Object.assign(configState, val);
    }
  },
  { deep: true },
);

// 状态变量
const loading = ref(true);
const refreshing = ref(false);
const syncLoading = ref(false);
const syncDbLoading = ref(false);
const initialDataLoaded = ref(false);
const error = ref(null);
const actionMessage = ref(null);
const actionMessageType = ref('info');
const actionLoading = ref(false);
const fullSyncConfirmDialog = ref(false);
const fullSyncDbConfirmDialog = ref(false);
const deleteAllHistoryConfirmDialog = ref(false);
const deleteHistoryConfirmDialog = reactive({
  show: false,
  item: null,
});

// STRM 同步执行记录
const strmHistoryItems = ref([]);
const strmHistoryTotal = ref(0);
const strmHistoryPage = ref(1);
const strmHistoryLimit = ref(20);
const strmHistoryLoading = ref(false);
const strmHistoryLoaded = ref(false);
const deletingStrmId = ref(null);
const deletingAllStrm = ref(false);
const deleteAllStrmConfirmDialog = ref(false);
const strmHistoryDialog = reactive({ show: false });

const displayedStrmHistory = computed(() => strmHistoryItems.value.slice(0, 5));

// 同步删除历史
const syncDelHistory = ref([]);
const syncDelHistoryLoading = ref(false);
const deletingHistoryId = ref(null);
const deletingAllHistory = ref(false);
const syncDelHistoryTotal = ref(0);
const syncDelHistoryPage = ref(1);
const syncDelHistoryLimit = ref(20);
let syncDelHistoryRefreshTimer = null;

const displayedSyncDelHistory = computed(() => syncDelHistory.value.slice(0, 5));
const syncDelHistoryDialog = reactive({ show: false });

const status = reactive({
  enabled: false,
  has_client: false,
  running: false,
});

const userInfo = reactive({
  name: null,
  is_vip: null,
  is_forever_vip: null,
  vip_expire_date: null,
  avatar: null,
  error: null,
  loading: true,
});

const storageInfo = reactive({
  total: null,
  used: null,
  remaining: null,
  error: null,
  loading: true,
});

// 115 扫码登录集成：扫码拿到新 Cookie 后自动保存并刷新状态
const qrMessageProxy = reactive({ text: '', type: 'info' });
const qrCookieContainer = reactive({ cookies: '' });
const { qrDialog, clientTypes, openQrCodeDialog, refreshQrCode, closeQrDialog } = useQrCode(
  props.api,
  qrCookieContainer,
  qrMessageProxy,
  pluginId,
);

watch(
  () => qrCookieContainer.cookies,
  async (newCookie) => {
    if (!newCookie || !newCookie.trim()) return;
    try {
      const latestConfig = await props.api.get(`plugin/${pluginId}/get_config`);
      const payload = { ...(latestConfig || configState), cookies: newCookie };
      delete payload.mediaservers;
      const res = await props.api.post(`plugin/${pluginId}/save_config`, payload);
      if (res && res.code === 0) {
        configState.cookies = newCookie;
        actionMessage.value = '115 扫码登录成功，Cookie 已自动保存';
        actionMessageType.value = 'success';
        await refreshStatus();
      } else {
        throw new Error(res?.msg || '保存 Cookie 失败');
      }
    } catch (err) {
      actionMessage.value = `扫码成功但自动保存失败，请前往配置页保存：${err.message || err}`;
      actionMessageType.value = 'warning';
    } finally {
      qrCookieContainer.cookies = '';
    }
  },
);

// 手动整理对话框
const manualTransferDialog = reactive({
  show: false,
  loading: false,
  path: '',
  result: null,
});

const openManualTransferDialog = (path) => {
  if (!path || !path.trim()) return;
  manualTransferDialog.path = path.trim();
  manualTransferDialog.loading = false;
  manualTransferDialog.result = null;
  manualTransferDialog.show = true;
};

const confirmManualTransfer = async () => {
  if (!manualTransferDialog.path) return;
  manualTransferDialog.loading = true;
  manualTransferDialog.result = null;
  try {
    const result = await props.api.post(`plugin/${pluginId}/manual_transfer`, {
      path: manualTransferDialog.path,
    });
    if (result && result.code === 0) {
      manualTransferDialog.result = {
        type: 'success',
        title: '整理任务已启动',
        message: result.msg || '整理任务已在后台启动，可在日志中查看进度。',
      };
    } else {
      manualTransferDialog.result = {
        type: 'error',
        title: '启动失败',
        message: result?.msg || '启动整理任务失败，请检查配置。',
      };
    }
  } catch (err) {
    manualTransferDialog.result = {
      type: 'error',
      title: '启动失败',
      message: `启动整理任务时发生错误：${err.message || err}`,
    };
  } finally {
    manualTransferDialog.loading = false;
  }
};

const closeManualTransferDialog = () => {
  manualTransferDialog.show = false;
  manualTransferDialog.path = '';
  manualTransferDialog.loading = false;
  manualTransferDialog.result = null;
};

// 生活事件故障检查对话框
const lifeEventCheckDialog = reactive({
  show: false,
  loading: false,
  error: null,
  result: null,
  startTime: '',
});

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
      `plugin/${pluginId}/check_life_event_status`,
      Object.keys(body).length ? body : undefined,
    );
    if (response && response.code === 0) {
      lifeEventCheckDialog.result = response;
    } else {
      lifeEventCheckDialog.error = response?.msg || '检查失败';
    }
  } catch (err) {
    lifeEventCheckDialog.error = err.message || '检查时发生错误';
  } finally {
    lifeEventCheckDialog.loading = false;
  }
};

const closeLifeEventCheckDialog = () => {
  lifeEventCheckDialog.show = false;
  lifeEventCheckDialog.error = null;
  lifeEventCheckDialog.result = null;
};

const copyDebugInfo = async () => {
  if (lifeEventCheckDialog.result?.data?.debug_info) {
    try {
      await navigator.clipboard.writeText(lifeEventCheckDialog.result.data.debug_info);
      actionMessage.value = '调试信息已复制到剪贴板';
      actionMessageType.value = 'success';
    } catch {
      actionMessage.value = '复制失败，请手动选择文本复制';
      actionMessageType.value = 'error';
    }
  }
};

// 离线下载路径缓存
const OFFLINE_PATH_CACHE_KEY = 'p115strmmaster_offline_paths_cache';
const MAX_CACHED_PATHS = 20;

const getCachedPaths = () => {
  try {
    const cached = localStorage.getItem(OFFLINE_PATH_CACHE_KEY);
    if (cached) {
      const paths = JSON.parse(cached);
      return Array.isArray(paths) ? paths.filter((p) => p && typeof p === 'string') : [];
    }
  } catch (e) {
    console.error('读取路径缓存失败:', e);
  }
  return [];
};

const addPathToCache = (path) => {
  if (!path || !path.trim()) return;
  const trimmedPath = path.trim();
  let cached = getCachedPaths().filter((p) => p !== trimmedPath);
  cached.unshift(trimmedPath);
  cached = cached.slice(0, MAX_CACHED_PATHS);
  try {
    localStorage.setItem(OFFLINE_PATH_CACHE_KEY, JSON.stringify(cached));
  } catch (e) {
    console.error('保存路径缓存失败:', e);
  }
};

const offlineDownloadDialog = reactive({
  show: false,
  activeTab: 'add',
  loading: false,
  adding: false,
  error: null,
  addError: null,
  tasks: [],
  totalTasks: 0,
  itemsPerPage: 10,
  headers: [
    { title: '文件名', key: 'name', align: 'start', sortable: false, minWidth: '200px' },
    { title: '大小', key: 'size_text', align: 'end', sortable: false, cellProps: { class: 'text-no-wrap' }, minWidth: '80px' },
    { title: '状态', key: 'status_text', align: 'center', sortable: false, minWidth: '80px' },
    { title: '进度', key: 'progress', align: 'start', sortable: false, minWidth: '120px' },
  ],
  links: '',
  destPath: '',
  availablePaths: [],
  availablePathStrings: [],
});

const dirDialog = reactive({
  show: false,
  isLocal: false,
  loading: false,
  error: null,
  currentPath: '/',
  items: [],
  selectedPath: '',
  callback: null,
});

const calculateStoragePercentage = (used, total) => {
  if (!used || !total) return 0;
  const parseSize = (sizeStr) => {
    if (!sizeStr || typeof sizeStr !== 'string') return 0;
    const value = parseFloat(sizeStr);
    if (Number.isNaN(value)) return 0;
    if (sizeStr.toUpperCase().includes('TB')) return value * 1024 * 1024;
    if (sizeStr.toUpperCase().includes('GB')) return value * 1024;
    return value;
  };
  const usedValue = parseSize(used);
  const totalValue = parseSize(total);
  if (totalValue === 0) return 0;
  return Math.min(Math.max((usedValue / totalValue) * 100, 0), 100);
};

const hasAnyEnabledPathSection = computed(() =>
  Boolean(
    configState.transfer_monitor_enabled ||
    configState.timing_full_sync_strm ||
    configState.increment_sync_strm_enabled ||
    configState.monitor_life_enabled ||
    configState.pan_transfer_enabled ||
    configState.directory_upload_enabled,
  ),
);

const isProperlyConfigured = computed(() => {
  const hasBasicConfig = configState.enabled && configState.cookies && configState.moviepilot_address;
  if (!hasBasicConfig) return false;
  const hasTransferPaths = getPathsCount(configState.transfer_monitor_paths) > 0 && configState.transfer_monitor_enabled;
  const hasFullSyncPaths = getPathsCount(configState.full_sync_strm_paths) > 0 && configState.timing_full_sync_strm;
  const hasIncrementSyncPaths = getPathsCount(configState.increment_sync_strm_paths) > 0 && configState.increment_sync_strm_enabled;
  const hasLifePaths = getPathsCount(configState.monitor_life_paths) > 0 && configState.monitor_life_enabled;
  return hasTransferPaths || hasFullSyncPaths || hasIncrementSyncPaths || hasLifePaths;
});

const getPathsCount = (pathString) => {
  if (!pathString) return 0;
  try {
    return pathString.split('\n').filter((line) => line.trim() && line.includes('#')).length;
  } catch {
    return 0;
  }
};

const getPanTransferPathsCount = (pathString) => {
  if (!pathString) return 0;
  try {
    return pathString.split('\n').filter((line) => line.trim()).length;
  } catch {
    return 0;
  }
};

const getParsedPaths = (pathString) => {
  if (!pathString) return [];
  try {
    return pathString
      .split('\n')
      .filter((line) => line.trim() && line.includes('#'))
      .map((path) => {
        const parts = path.split('#');
        return { local: parts[0] || '', remote: parts[1] || '' };
      });
  } catch {
    return [];
  }
};

const getParsedPanTransferPaths = (pathString) => {
  if (!pathString) return [];
  try {
    return pathString
      .split('\n')
      .filter((line) => line.trim())
      .map((path) => ({ path }));
  } catch {
    return [];
  }
};

const getStatus = async () => {
  loading.value = true;
  error.value = null;
  try {
    const result = await props.api.get(`plugin/${pluginId}/get_status`);
    if (result && result.code === 0 && result.data) {
      status.enabled = Boolean(result.data.enabled);
      status.has_client = Boolean(result.data.has_client);
      status.running = Boolean(result.data.running);
      try {
        const configData = await props.api.get(`plugin/${pluginId}/get_config`);
        if (configData) {
          Object.assign(configState, configData);
        }
      } catch (configErr) {
        console.error('获取配置失败:', configErr);
      }
      initialDataLoaded.value = true;
    } else {
      status.enabled = Boolean(configState.enabled);
      status.has_client = Boolean(configState.cookies && String(configState.cookies).trim() !== '');
      status.running = false;
      initialDataLoaded.value = true;
      try {
        const configData = await props.api.get(`plugin/${pluginId}/get_config`);
        if (configData) {
          Object.assign(configState, configData);
        }
      } catch (configErr) {
        console.error('获取配置失败:', configErr);
      }
    }
  } catch (err) {
    error.value = `获取状态失败: ${err.message || '未知错误'}`;
    console.error('获取状态失败:', err);
    initialDataLoaded.value = true;
  } finally {
    loading.value = false;
  }
};

async function fetchUserStorageStatus() {
  userInfo.loading = true;
  userInfo.error = null;
  storageInfo.loading = true;
  storageInfo.error = null;
  try {
    const response = await props.api.get(`plugin/${pluginId}/user_storage_status`);
    if (response && response.success) {
      if (response.user_info) {
        Object.assign(userInfo, response.user_info);
      } else {
        userInfo.error = '未能获取有效的用户信息。';
      }
      if (response.storage_info) {
        Object.assign(storageInfo, response.storage_info);
      } else {
        storageInfo.error = '未能获取有效的存储空间信息。';
      }
    } else {
      const errMsg = response?.error_message || '获取用户和存储信息失败。';
      userInfo.error = errMsg;
      storageInfo.error = errMsg;
      if (errMsg.includes('Cookie') || errMsg.includes('未配置')) {
        status.has_client = false;
      }
    }
  } catch (err) {
    console.error('获取用户/存储状态失败:', err);
    const msg = `请求用户/存储状态时出错: ${err.message || '未知网络错误'}`;
    userInfo.error = msg;
    storageInfo.error = msg;
  } finally {
    userInfo.loading = false;
    storageInfo.loading = false;
  }
}

const loadStrmHistory = async () => {
  strmHistoryLoading.value = true;
  try {
    const qs = new URLSearchParams({
      page: String(strmHistoryPage.value),
      limit: String(strmHistoryLimit.value),
    });
    const result = await props.api.get(`plugin/${pluginId}/get_strm_sync_history?${qs.toString()}`);
    if (result && result.code === 0 && result.data) {
      strmHistoryItems.value = Array.isArray(result.data.items) ? result.data.items : [];
      strmHistoryTotal.value = result.data.total || 0;
    } else {
      strmHistoryItems.value = [];
      strmHistoryTotal.value = 0;
    }
  } catch (err) {
    console.error('加载 STRM 同步记录失败:', err);
  } finally {
    strmHistoryLoading.value = false;
    strmHistoryLoaded.value = true;
  }
};

const deleteStrmRecord = async (unique) => {
  if (!unique) return;
  deletingStrmId.value = unique;
  try {
    const res = await props.api.post(`plugin/${pluginId}/delete_strm_sync_history`, { key: unique });
    if (res && res.code === 0) {
      if (strmHistoryItems.value.length === 1 && strmHistoryPage.value > 1) {
        strmHistoryPage.value--;
      }
      await loadStrmHistory();
    } else {
      actionMessage.value = res?.msg || '删除记录失败';
      actionMessageType.value = 'error';
    }
  } catch (err) {
    actionMessage.value = `删除记录失败: ${err.message || err}`;
    actionMessageType.value = 'error';
  } finally {
    deletingStrmId.value = null;
  }
};

const handleConfirmDeleteAllStrm = async () => {
  deleteAllStrmConfirmDialog.value = false;
  deletingAllStrm.value = true;
  try {
    const res = await props.api.post(`plugin/${pluginId}/delete_all_strm_sync_history`);
    if (res && res.code === 0) {
      actionMessage.value = res.msg || '已清空 STRM 执行记录';
      actionMessageType.value = 'success';
      strmHistoryPage.value = 1;
      await loadStrmHistory();
    } else {
      actionMessage.value = res?.msg || '清空失败';
      actionMessageType.value = 'error';
    }
  } catch (err) {
    actionMessage.value = `清空失败: ${err.message || err}`;
    actionMessageType.value = 'error';
  } finally {
    deletingAllStrm.value = false;
  }
};

const refreshStatus = async () => {
  refreshing.value = true;
  await getStatus();
  if (status.has_client && configState.cookies) {
    await fetchUserStorageStatus();
  } else {
    userInfo.loading = false;
    storageInfo.loading = false;
    if (!configState.cookies) {
      userInfo.error = '请先配置 115 Cookie。';
      storageInfo.error = '请先配置 115 Cookie。';
    } else if (!status.has_client) {
      userInfo.error = '115 客户端未连接或 Cookie 无效。';
      storageInfo.error = '115 客户端未连接或 Cookie 无效。';
    }
  }
  await loadStrmHistory();
  if (configState.sync_del_enabled) {
    await loadSyncDelHistory();
  }
  refreshing.value = false;
  actionMessage.value = '状态已刷新';
  actionMessageType.value = 'success';
  setTimeout(() => { actionMessage.value = null; }, 3000);
};

const handleConfirmFullSync = async () => {
  fullSyncConfirmDialog.value = false;
  await triggerFullSync();
};

const handleConfirmFullSyncDb = async () => {
  fullSyncDbConfirmDialog.value = false;
  await triggerFullSyncDb();
};

const triggerFullSync = async () => {
  syncLoading.value = true;
  actionLoading.value = true;
  error.value = null;
  actionMessage.value = null;
  try {
    if (!status.enabled) throw new Error('插件未启用，请先在配置页面启用插件');
    if (!status.has_client) throw new Error('未配置 115 Cookie 或 Cookie 无效，请先扫码登录或配置 Cookie');
    if (getPathsCount(configState.full_sync_strm_paths) === 0) throw new Error('未配置全量同步路径，请先在配置页面设置同步路径');
    const result = await props.api.post(`plugin/${pluginId}/full_sync`);
    if (result && result.code === 0) {
      actionMessage.value = result.msg || '全量同步任务已启动';
      actionMessageType.value = 'success';
      await getStatus();
    } else {
      throw new Error(result?.msg || '启动全量同步失败');
    }
  } catch (err) {
    error.value = `启动全量同步失败: ${err.message || '未知错误'}`;
  } finally {
    syncLoading.value = false;
    actionLoading.value = false;
  }
};

const triggerFullSyncDb = async () => {
  syncDbLoading.value = true;
  actionLoading.value = true;
  error.value = null;
  actionMessage.value = null;
  try {
    if (!status.enabled) throw new Error('插件未启用，请先在配置页面启用插件');
    if (!status.has_client) throw new Error('未配置 115 Cookie 或 Cookie 无效');
    const result = await props.api.post(`plugin/${pluginId}/full_sync_db`);
    if (result && result.code === 0) {
      actionMessage.value = result.msg || '全量同步数据库任务已启动';
      actionMessageType.value = 'success';
      await getStatus();
    } else {
      throw new Error(result?.msg || '启动全量同步数据库失败');
    }
  } catch (err) {
    error.value = `启动全量同步数据库失败: ${err.message || '未知错误'}`;
  } finally {
    syncDbLoading.value = false;
    actionLoading.value = false;
  }
};

// 目录选择（离线下载网盘目标路径）
const loadDirContent = async () => {
  dirDialog.loading = true;
  dirDialog.error = null;
  dirDialog.items = [];
  try {
    if (!configState.cookies || String(configState.cookies).trim() === '') {
      throw new Error('请先设置 115 Cookie 才能浏览网盘目录');
    }
    const result = await props.api.get(
      `plugin/${pluginId}/browse_dir?path=${encodeURIComponent(dirDialog.currentPath)}&is_local=false`,
    );
    if (result && result.code === 0 && result.data) {
      dirDialog.items = result.data.items.filter((item) => item.is_dir);
      dirDialog.currentPath = result.data.path || dirDialog.currentPath;
    } else {
      throw new Error(result?.msg || '获取网盘目录内容失败');
    }
  } catch (err) {
    dirDialog.error = err.message || '获取目录内容失败';
  } finally {
    dirDialog.loading = false;
  }
};

const selectDir = (item) => {
  if (!item || !item.is_dir) return;
  if (item.path) {
    dirDialog.currentPath = item.path;
    loadDirContent();
  }
};

const navigateToParentDir = () => {
  const path = dirDialog.currentPath;
  if (path === '/') return;
  let current = path.replace(/\\/g, '/');
  if (current.length > 1 && current.endsWith('/')) current = current.slice(0, -1);
  const parent = current.substring(0, current.lastIndexOf('/'));
  dirDialog.currentPath = parent === '' ? '/' : parent;
  loadDirContent();
};

const confirmDirSelection = () => {
  if (!dirDialog.currentPath) return;
  let processedPath = dirDialog.currentPath;
  if (processedPath !== '/' && processedPath.endsWith('/')) {
    processedPath = processedPath.slice(0, -1);
  }
  if (typeof dirDialog.callback === 'function') {
    dirDialog.callback(processedPath);
  }
  closeDirDialog();
};

const closeDirDialog = () => {
  dirDialog.show = false;
  dirDialog.items = [];
  dirDialog.error = null;
};

// 离线下载相关
const buildAvailablePaths = () => {
  const paths = [];
  const pathSet = new Set();

  getCachedPaths().forEach((path) => {
    if (path && !pathSet.has(path)) {
      paths.push({ label: `历史: ${path}`, path, type: 'cached' });
      pathSet.add(path);
    }
  });

  if (Array.isArray(configState.offline_download_paths)) {
    configState.offline_download_paths.forEach((path) => {
      if (path && typeof path === 'string' && path.trim() && !pathSet.has(path.trim())) {
        paths.push({ label: `预设: ${path.trim()}`, path: path.trim(), type: 'config' });
        pathSet.add(path.trim());
      }
    });
  }

  offlineDownloadDialog.availablePaths = paths;
  offlineDownloadDialog.availablePathStrings = paths.map((p) => p.path);
};

const getPathLabel = (path) => {
  if (!path) return '';
  const found = offlineDownloadDialog.availablePaths.find((p) => p.path === path);
  return found ? found.label : path;
};

const openOfflineDownloadDialog = () => {
  offlineDownloadDialog.show = true;
  offlineDownloadDialog.activeTab = 'add';
  offlineDownloadDialog.error = null;
  offlineDownloadDialog.addError = null;
  buildAvailablePaths();
};

const closeOfflineDownloadDialog = () => {
  offlineDownloadDialog.show = false;
  offlineDownloadDialog.tasks = [];
  offlineDownloadDialog.totalTasks = 0;
  offlineDownloadDialog.links = '';
  offlineDownloadDialog.destPath = '';
};

const fetchOfflineTasks = async ({ page, itemsPerPage }) => {
  offlineDownloadDialog.loading = true;
  offlineDownloadDialog.error = null;
  try {
    const result = await props.api.post(`plugin/${pluginId}/offline_tasks`, {
      page,
      limit: itemsPerPage,
    });
    if (result && result.code === 0 && result.data) {
      offlineDownloadDialog.tasks = result.data.tasks || [];
      offlineDownloadDialog.totalTasks = result.data.total || 0;
    } else {
      throw new Error(result?.msg || '获取离线任务列表失败');
    }
  } catch (err) {
    offlineDownloadDialog.error = `获取任务失败: ${err.message || '未知错误'}`;
    offlineDownloadDialog.tasks = [];
    offlineDownloadDialog.totalTasks = 0;
  } finally {
    offlineDownloadDialog.loading = false;
  }
};

const addOfflineTask = async () => {
  if (!offlineDownloadDialog.links.trim()) {
    offlineDownloadDialog.addError = '下载链接不能为空。';
    return;
  }
  offlineDownloadDialog.adding = true;
  offlineDownloadDialog.addError = null;
  try {
    const links = offlineDownloadDialog.links.split('\n').map((l) => l.trim()).filter(Boolean);
    const result = await props.api.post(`plugin/${pluginId}/add_offline_task`, {
      links,
      path: offlineDownloadDialog.destPath || null,
    });
    if (result && result.code === 0) {
      actionMessage.value = result.msg || '离线任务添加成功';
      actionMessageType.value = 'success';
      if (offlineDownloadDialog.destPath && offlineDownloadDialog.destPath.trim()) {
        addPathToCache(offlineDownloadDialog.destPath);
        buildAvailablePaths();
      }
      offlineDownloadDialog.links = '';
      offlineDownloadDialog.destPath = '';
      offlineDownloadDialog.activeTab = 'tasks';
      fetchOfflineTasks({ page: 1, itemsPerPage: offlineDownloadDialog.itemsPerPage });
    } else {
      throw new Error(result?.msg || '添加离线任务失败');
    }
  } catch (err) {
    offlineDownloadDialog.addError = `添加任务失败: ${err.message || '未知错误'}`;
  } finally {
    offlineDownloadDialog.adding = false;
  }
};

const openOfflineDestDirSelector = () => {
  dirDialog.show = true;
  dirDialog.isLocal = false;
  dirDialog.loading = false;
  dirDialog.error = null;
  dirDialog.items = [];
  dirDialog.currentPath = offlineDownloadDialog.destPath || '/';
  dirDialog.callback = (path) => {
    offlineDownloadDialog.destPath = path;
  };
  loadDirContent();
};

const getTaskStatusColor = (s) => {
  switch (s) {
    case 0: return 'info';
    case 1: return 'error';
    case 2: return 'success';
    case 3: return 'warning';
    default: return 'grey';
  }
};

// 同步删除历史
const loadSyncDelHistory = async () => {
  if (!configState.sync_del_enabled) {
    syncDelHistory.value = [];
    return;
  }
  syncDelHistoryLoading.value = true;
  try {
    const response = await props.api.get(
      `plugin/${pluginId}/get_sync_del_history?page=${syncDelHistoryPage.value}&limit=${syncDelHistoryLimit.value}`,
    );
    if (response && response.code === 0 && response.data) {
      if (response.data.items && Array.isArray(response.data.items)) {
        syncDelHistory.value = response.data.items;
        syncDelHistoryTotal.value = response.data.total || 0;
      } else if (Array.isArray(response.data)) {
        syncDelHistory.value = response.data.sort((a, b) => new Date(b.del_time || 0) - new Date(a.del_time || 0));
        syncDelHistoryTotal.value = response.data.length;
      } else {
        syncDelHistory.value = [];
        syncDelHistoryTotal.value = 0;
      }
    } else {
      syncDelHistory.value = [];
      syncDelHistoryTotal.value = 0;
    }
  } catch (err) {
    console.error('加载同步删除历史失败:', err);
    syncDelHistory.value = [];
    syncDelHistoryTotal.value = 0;
  } finally {
    syncDelHistoryLoading.value = false;
  }
};

const confirmDeleteHistory = (item) => {
  if (!item || !item.unique) return;
  deleteHistoryConfirmDialog.item = item;
  deleteHistoryConfirmDialog.show = true;
};

const handleConfirmDeleteHistory = async () => {
  const unique = deleteHistoryConfirmDialog.item?.unique;
  if (!unique) return;
  deleteHistoryConfirmDialog.show = false;
  deletingHistoryId.value = unique;
  try {
    const response = await props.api.post(`plugin/${pluginId}/delete_sync_del_history`, { key: unique });
    if (response && response.code === 0) {
      actionMessage.value = response.msg || '删除成功';
      actionMessageType.value = 'success';
      if (syncDelHistory.value.length === 1 && syncDelHistoryPage.value > 1) {
        syncDelHistoryPage.value--;
      }
      await loadSyncDelHistory();
    } else {
      actionMessage.value = response?.msg || '删除失败';
      actionMessageType.value = 'error';
    }
  } catch (err) {
    actionMessage.value = `删除失败: ${err.message || '未知错误'}`;
    actionMessageType.value = 'error';
  } finally {
    deletingHistoryId.value = null;
  }
};

const confirmDeleteAllHistory = () => {
  if (syncDelHistoryTotal.value === 0) return;
  deleteAllHistoryConfirmDialog.value = true;
};

const handleConfirmDeleteAllHistory = async () => {
  deleteAllHistoryConfirmDialog.value = false;
  deletingAllHistory.value = true;
  try {
    const response = await props.api.post(`plugin/${pluginId}/delete_all_sync_del_history`);
    if (response && response.code === 0) {
      actionMessage.value = response.msg || '全部删除成功';
      actionMessageType.value = 'success';
      syncDelHistoryPage.value = 1;
      await loadSyncDelHistory();
    } else {
      actionMessage.value = response?.msg || '删除失败';
      actionMessageType.value = 'error';
    }
  } catch (err) {
    actionMessage.value = `删除失败: ${err.message || '未知错误'}`;
    actionMessageType.value = 'error';
  } finally {
    deletingAllHistory.value = false;
  }
};

watch(
  () => syncDelHistoryDialog.show,
  (isOpen) => {
    if (isOpen) {
      syncDelHistoryPage.value = 1;
      loadSyncDelHistory();
    }
  },
);

watch(
  () => strmHistoryDialog.show,
  (isOpen) => {
    if (isOpen) {
      strmHistoryPage.value = 1;
      loadStrmHistory();
    }
  },
);

onMounted(async () => {
  await getStatus();
  if (status.has_client && configState.cookies) {
    await fetchUserStorageStatus();
  } else {
    userInfo.loading = false;
    storageInfo.loading = false;
    if (!configState.cookies) {
      userInfo.error = '请先配置 115 Cookie。';
      storageInfo.error = '请先配置 115 Cookie。';
    } else if (!status.has_client) {
      userInfo.error = '115 客户端未连接或 Cookie 无效。';
      storageInfo.error = '115 客户端未连接或 Cookie 无效。';
    }
  }
  await loadStrmHistory();
  if (configState.sync_del_enabled) {
    await loadSyncDelHistory();
    syncDelHistoryRefreshTimer = setInterval(() => {
      if (configState.sync_del_enabled) {
        loadSyncDelHistory();
      }
    }, 30000);
  }
});

onBeforeUnmount(() => {
  if (syncDelHistoryRefreshTimer) {
    clearInterval(syncDelHistoryRefreshTimer);
    syncDelHistoryRefreshTimer = null;
  }
});

defineExpose({ refreshStatus });
</script>

<style scoped>
.p115-page {
  padding: 12px;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.p115-page--embedded {
  padding: 0;
  height: auto;
  overflow: visible;
}

.p115-page-embedded-shell {
  width: 100%;
  min-width: 0;
}

.p115-page-standalone {
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  min-height: 0;
  width: 100%;
}

.p115-page-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px;
  -webkit-overflow-scrolling: touch;
}

.p115-path-subdivider {
  border-top: 1px dashed var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.12));
}

.p115-offline-tabbar {
  padding: 12px 20px 0;
}

.p115-foot-between {
  justify-content: space-between;
}

@media (max-width: 768px) {
  .p115-page:not(.p115-page--embedded) {
    padding: 8px;
  }

  .p115-page-standalone {
    max-height: none;
    height: 100%;
    flex: 1;
    min-height: 0;
  }
}
</style>
