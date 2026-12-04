<template>
  <div class="p115-section-wrap">
    <!-- 轻量二级子分类胶囊导航 -->
    <div class="p115-subnav" role="tablist" aria-label="网盘管理子分类">
      <button
        v-for="tab in panSubTabs"
        :key="tab.value"
        type="button"
        role="tab"
        class="p115-subnav__btn"
        :class="{ 'is-active': panSubTab === tab.value }"
        :aria-selected="panSubTab === tab.value"
        @click="panSubTab = tab.value"
      >
        <v-icon :icon="tab.icon" size="15" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <v-window v-model="panSubTab" :touch="false">
      <!-- 网盘整理 -->
      <v-window-item value="tab-pan-transfer">
        <div class="p115-tab-pane">
          <!-- 核心开关区 -->
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="center">
              <v-col cols="12" md="4">
                <v-switch v-model="config.pan_transfer_enabled" label="启用网盘整理" color="info" density="compact"
                  hide-details />
              </v-col>
              <v-col v-if="config.pan_transfer_clouddrive2_config" cols="12" md="8"
                class="d-flex align-center flex-wrap ga-3">
                <v-switch v-model="config.pan_transfer_clouddrive2_config.enabled"
                  label="交由 CloudDrive2 储存整理" color="info" density="compact" hide-details />
                <v-text-field v-if="config.pan_transfer_clouddrive2_config.enabled"
                  v-model="config.pan_transfer_clouddrive2_config.prefix" label="挂载前缀"
                  placeholder="必填，如 /115open" variant="outlined" density="compact" hide-details
                  class="flex-grow-1 p115-prefix-input" />
              </v-col>
            </v-row>
          </div>

          <!-- 待整理和未识别目录 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-move" size="15" />
              </span>
              <span class="p115-section-head__title">待整理和未识别目录</span>
            </div>
            <div class="p115-panel-body">
              <div class="p115-group-label">网盘待整理目录</div>
              <div class="d-flex flex-column mb-4">
                <div v-for="(path, index) in panTransferPaths" :key="`pan-${index}`"
                  class="p115-path-row mb-2 d-flex align-center ga-2">
                  <v-text-field v-model="path.path" label="网盘待整理目录" variant="outlined" density="compact"
                    hide-details append-icon="mdi-folder-network" class="flex-grow-1"
                    @click:append="openDirSelector(index, 'remote', 'panTransfer')" />
                  <v-btn icon size="x-small" variant="tonal" color="primary" :disabled="!path.path" title="手动整理此目录"
                    @click="manualTransfer(index)">
                    <v-icon icon="mdi-play" size="18" />
                  </v-btn>
                  <v-btn icon size="x-small" variant="text" color="error" title="删除此路径"
                    @click="removePanTransferPath(index)">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addPanTransferPath">
                  添加路径
                </v-btn>
              </div>

              <div class="p115-group-label">网盘整理未识别目录</div>
              <v-text-field v-model="config.pan_transfer_unrecognized_path" label="网盘整理未识别目录" variant="outlined"
                density="compact" hide-details="auto" append-icon="mdi-folder-network"
                @click:append="openDirSelector('unrecognized', 'remote', 'panTransferUnrecognized')" />

              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">提示：此目录用于存放整理过程中未能识别的媒体文件。</div>
                </div>
              </div>

              <div class="p115-callout p115-callout--warning mt-2">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                  <v-icon icon="mdi-alert-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">注意：未识别目录不能设置在任何媒体库目录或待整理目录的内部。</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 分享转存目录 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-share-variant" size="15" />
              </span>
              <span class="p115-section-head__title">分享转存目录</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(path, index) in shareReceivePaths" :key="`share-${index}`"
                  class="p115-path-row mb-2 d-flex align-center ga-2">
                  <v-text-field v-model="path.path" label="分享转存目录" variant="outlined" density="compact" hide-details
                    append-icon="mdi-folder-network" class="flex-grow-1"
                    @click:append="openDirSelector(index, 'remote', 'shareReceive')" />
                  <v-btn icon size="x-small" variant="text" color="error" title="删除此路径"
                    @click="removeShareReceivePath(index)">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addShareReceivePath">
                  添加路径
                </v-btn>
              </div>
              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">提示：此目录用于存放通过分享链接转存的资源。</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 离线下载目录 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--success">
                <v-icon icon="mdi-download" size="15" />
              </span>
              <span class="p115-section-head__title">离线下载目录</span>
            </div>
            <div class="p115-panel-body">
              <div class="d-flex flex-column">
                <div v-for="(path, index) in offlineDownloadPaths" :key="`offline-${index}`"
                  class="p115-path-row mb-2 d-flex align-center ga-2">
                  <v-text-field v-model="path.path" label="离线下载目录" variant="outlined" density="compact" hide-details
                    append-icon="mdi-folder-network" class="flex-grow-1"
                    @click:append="openDirSelector(index, 'remote', 'offlineDownload')" />
                  <v-btn icon size="x-small" variant="text" color="error" title="删除此路径"
                    @click="removeOfflineDownloadPath(index)">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
                <v-btn size="small" prepend-icon="mdi-plus" variant="tonal" color="primary"
                  class="mt-1 align-self-start" @click="addOfflineDownloadPath">
                  添加路径
                </v-btn>
              </div>
              <div class="p115-callout mt-3">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">提示：此目录用于存放通过离线下载功能下载的资源。</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 配置说明与注意事项 -->
          <div class="p115-callout mb-3">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">配置说明</div>
              <div class="p115-callout__desc">
                <div>使用本功能需要先进入 设定-目录 进行配置：</div>
                <div>1. 添加目录配置卡，按需配置媒体类型和媒体类别，资源存储选择115网盘，资源目录输入网盘待整理文件夹</div>
                <div>2. 自动整理模式选择手动整理，媒体库存储依旧选择115网盘，并配置好媒体库路径，整理方式选择移动，按需配置分类、重命名、通知</div>
                <div>3. 配置完成目录设置后只需要在上方 网盘待整理目录 填入 网盘待整理文件夹 即可</div>
              </div>
            </div>
          </div>

          <div class="p115-callout p115-callout--warning mb-4">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
              <v-icon icon="mdi-alert-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">注意事项</div>
              <div class="p115-callout__desc">
                <div>• 配置目录时不能选择刮削元数据，否则可能导致风控！</div>
                <div>• 115 网盘分享转存与离线下载后的自动入库都依赖于网盘整理</div>
                <div>• 当未能识别媒体信息时，会自动将资源移动到网盘整理未识别目录，后续可手动重命名整理</div>
                <div>• 115生活事件监控默认会忽略网盘整理触发的移动事件，所以推荐使用MP整理事件监控生成STRM</div>
              </div>
            </div>
          </div>

          <!-- 故障检查操作条 -->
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

      <!-- 目录上传 -->
      <v-window-item value="tab-directory-upload">
        <div class="p115-tab-pane">
          <div class="p115-surface-soft pa-3 mb-4">
            <v-row dense align="center">
              <v-col cols="12" md="4">
                <v-switch v-model="config.directory_upload_enabled" label="启用目录上传" color="info" density="compact"
                  hide-details />
              </v-col>
              <v-col cols="12" md="8">
                <v-select v-model="config.directory_upload_mode" label="监控模式" :items="[
                  { title: '兼容模式', value: 'compatibility' },
                  { title: '性能模式', value: 'fast' }
                ]" variant="outlined" density="compact" hide-details />
              </v-col>
            </v-row>
            <v-row v-if="config.directory_upload_clouddrive2_config" dense align="center" class="mt-2">
              <v-col cols="12" md="4">
                <v-switch v-model="config.directory_upload_clouddrive2_config.enabled"
                  label="交由 CloudDrive2 上传" color="info" density="compact" hide-details />
              </v-col>
              <v-col v-if="config.directory_upload_clouddrive2_config.enabled" cols="12" md="8">
                <v-text-field v-model="config.directory_upload_clouddrive2_config.prefix" label="挂载前缀"
                  placeholder="必填，如 /115open" density="compact" variant="outlined" hide-details />
              </v-col>
            </v-row>
          </div>

          <v-row dense class="mb-4">
            <v-col cols="12" md="4">
              <v-text-field v-model="config.directory_upload_uploadext" label="上传文件扩展名"
                hint="指定哪些扩展名的文件会被上传到115网盘，多个用逗号分隔；留空或填 * 表示不限制后缀" persistent-hint density="compact"
                variant="outlined" hide-details="auto" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model="config.directory_upload_copyext" label="复制文件扩展名"
                hint="指定哪些扩展名的文件会被复制到本地目标目录，多个用逗号分隔" persistent-hint density="compact" variant="outlined"
                hide-details="auto" />
            </v-col>
            <v-col cols="12" md="4">
              <v-switch v-model="config.directory_upload_skip_bdmv_stream" label="跳过蓝光原盘 STREAM 目录"
                hint="关闭后将允许上传 BDMV/STREAM 下的 m2ts 等文件" persistent-hint color="info" density="compact"
                hide-details="auto" />
            </v-col>
          </v-row>

          <!-- 路径配置 -->
          <div class="p115-surface mb-4">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-folder-sync-outline" size="15" />
              </span>
              <span class="p115-section-head__title">路径配置</span>
            </div>
            <div class="p115-panel-body">
              <div v-for="(pair, index) in directoryUploadPaths" :key="`upload-${index}`"
                class="p115-path-row mb-3">
                <v-row dense>
                  <!-- 本地监控目录 -->
                  <v-col cols="12" md="6">
                    <v-text-field v-model="pair.src" label="本地监控目录" density="compact" variant="outlined"
                      hide-details append-icon="mdi-folder-search-outline"
                      @click:append="openDirSelector(index, 'local', 'directoryUpload', 'src')">
                      <template #prepend-inner>
                        <v-icon color="info" size="small">mdi-folder-table</v-icon>
                      </template>
                    </v-text-field>
                  </v-col>
                  <!-- 网盘上传目录 -->
                  <v-col cols="12" md="6">
                    <v-text-field v-model="pair.dest_remote" label="网盘上传目标目录" density="compact" variant="outlined"
                      hide-details append-icon="mdi-folder-network-outline"
                      @click:append="openDirSelector(index, 'remote', 'directoryUpload', 'dest_remote')">
                      <template #prepend-inner>
                        <v-icon color="success" size="small">mdi-cloud-upload</v-icon>
                      </template>
                    </v-text-field>
                  </v-col>
                </v-row>
                <v-row dense class="mt-2">
                  <!-- 非上传文件目标目录 -->
                  <v-col cols="12" md="6">
                    <v-text-field v-model="pair.dest_local" label="本地复制目标目录 (可选)" density="compact"
                      variant="outlined" hide-details append-icon="mdi-folder-plus-outline"
                      @click:append="openDirSelector(index, 'local', 'directoryUpload', 'dest_local')">
                      <template #prepend-inner>
                        <v-icon color="warning" size="small">mdi-content-copy</v-icon>
                      </template>
                    </v-text-field>
                  </v-col>
                  <!-- STRM 输出目录 -->
                  <v-col cols="12" md="6">
                    <v-text-field v-model="pair.dest_strm" label="STRM 输出目录 (可选)" density="compact"
                      variant="outlined" append-icon="mdi-file-document-outline" hide-details="auto"
                      @click:append="openDirSelector(index, 'local', 'directoryUpload', 'dest_strm')">
                      <template #prepend-inner>
                        <v-icon color="primary" size="small">mdi-file-star</v-icon>
                      </template>
                    </v-text-field>
                  </v-col>
                </v-row>
                <div class="d-flex align-center justify-space-between mt-2">
                  <v-switch v-model="pair.delete" label="处理后删除源文件" color="error" density="compact" hide-details />
                  <v-btn icon size="x-small" color="error" variant="text" title="删除此路径配置"
                    @click="removePath(index, 'directoryUpload')">
                    <v-icon icon="mdi-delete-outline" size="18" />
                  </v-btn>
                </div>
              </div>

              <v-btn size="small" prepend-icon="mdi-plus-box-multiple-outline" variant="tonal" color="primary"
                @click="addPath('directoryUpload')">
                添加监控路径组
              </v-btn>
            </div>
          </div>

          <div class="p115-callout">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">功能说明</div>
              <div class="p115-callout__desc">
                <div>• 监控指定的"本地监控目录"</div>
                <div>• 当目录中出现新文件时：</div>
                <div class="ml-4">- 如果文件扩展名匹配"上传文件扩展名"，则将其上传到对应的"网盘上传目标目录"；若配置了"STRM 输出目录"，上传成功后会立即在该目录生成对应 .strm 文件</div>
                <div class="ml-4">- 如果文件扩展名匹配"复制文件扩展名"，则将其复制到对应的"本地复制目标目录"</div>
                <div>• 处理完成后，如果"删除源文件"开关打开，则会删除原始文件</div>
                <div>• 扩展名不匹配的文件将被忽略</div>
                <div>• "STRM 输出目录"：上传成功后立即在此目录生成对应 .strm 文件，目录结构同监控目录相对路径</div>
                <div class="mt-2"><strong>注意：</strong></div>
                <div>- 请确保MoviePilot对本地目录有读写权限，对网盘目录有写入权限。</div>
                <div>- "本地复制目标目录"和"STRM 输出目录"是可选的，如果不填，则仅执行上传操作（如果匹配）。</div>
                <div>- 监控模式："性能模式"使用系统原生文件系统事件，适用于物理路径，性能高且更稳定；"兼容模式"使用轮询方式，适用于网络共享目录（如SMB/NFS），性能较低但兼容性好。</div>
              </div>
            </div>
          </div>
        </div>
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue';

const panSubTab = ref('tab-pan-transfer');
const panSubTabs = [
  { value: 'tab-pan-transfer', label: '网盘整理', icon: 'mdi-transfer' },
  { value: 'tab-directory-upload', label: '目录上传', icon: 'mdi-upload' },
];

const config = inject('config');
const panTransferPaths = inject('panTransferPaths');
const shareReceivePaths = inject('shareReceivePaths');
const offlineDownloadPaths = inject('offlineDownloadPaths');
const directoryUploadPaths = inject('directoryUploadPaths');
const addPath = inject('addPath');
const removePath = inject('removePath');
const addPanTransferPath = inject('addPanTransferPath');
const removePanTransferPath = inject('removePanTransferPath');
const addShareReceivePath = inject('addShareReceivePath');
const removeShareReceivePath = inject('removeShareReceivePath');
const addOfflineDownloadPath = inject('addOfflineDownloadPath');
const removeOfflineDownloadPath = inject('removeOfflineDownloadPath');
const openDirSelector = inject('openDirSelector');
const manualTransfer = inject('manualTransfer');
const checkLifeEventStatus = inject('checkLifeEventStatus');
</script>

<style scoped>
.p115-tab-pane {
  padding: 16px;
}

.p115-panel-body {
  padding: 14px 16px;
}

.p115-prefix-input {
  max-width: 280px;
}

.p115-tool-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 14px;
}

@media (max-width: 640px) {
  .p115-tab-pane {
    padding: 12px;
  }

  .p115-panel-body {
    padding: 12px;
  }

  .p115-prefix-input {
    max-width: 100%;
    width: 100%;
  }
}
</style>
