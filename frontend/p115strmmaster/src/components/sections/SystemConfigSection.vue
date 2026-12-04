<template>
  <div class="p115-section-wrap">
    <!-- 轻量二级子分类胶囊导航 -->
    <div class="p115-subnav" role="tablist" aria-label="系统配置子分类">
      <button
        v-for="tab in systemSubTabs"
        :key="tab.value"
        type="button"
        role="tab"
        class="p115-subnav__btn"
        :class="{ 'is-active': systemSubTab === tab.value }"
        :aria-selected="systemSubTab === tab.value"
        @click="systemSubTab = tab.value"
      >
        <v-icon :icon="tab.icon" size="15" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <v-window v-model="systemSubTab" :touch="false">
      <!-- 缓存配置 -->
      <v-window-item value="tab-cache-config">
        <div class="p115-tab-pane">
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-cached" size="15" />
              </span>
              <span class="p115-section-head__title">缓存管理</span>
            </div>
            <div class="p115-panel-body">
              <div class="p115-callout mb-4">
                <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                  <v-icon icon="mdi-information-outline" size="15" />
                </span>
                <div class="p115-min-w-0">
                  <div class="p115-callout__desc">缓存清理功能可以帮助您清理插件运行过程中产生的缓存数据，解决部分因缓存导致的问题。</div>
                </div>
              </div>

              <v-row dense>
                <v-col cols="12" md="6">
                  <div class="p115-surface-soft p115-cache-card">
                    <div class="p115-cache-card__head">
                      <span class="p115-icon-badge p115-icon-badge--sm">
                        <v-icon icon="mdi-folder-cog" size="15" />
                      </span>
                      <span class="p115-cache-card__title">文件路径 ID 缓存</span>
                    </div>
                    <p class="p115-cache-card__desc">
                      清理文件路径ID缓存，包括目录ID到路径的映射缓存。
                    </p>
                    <v-btn color="primary" variant="tonal" size="small" :loading="clearIdPathCacheLoading"
                      prepend-icon="mdi-folder-cog" block @click="clearIdPathCache">
                      清理文件路径ID缓存
                    </v-btn>
                  </div>
                </v-col>

                <v-col cols="12" md="6">
                  <div class="p115-surface-soft p115-cache-card">
                    <div class="p115-cache-card__head">
                      <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                        <v-icon icon="mdi-skip-next" size="15" />
                      </span>
                      <span class="p115-cache-card__title">增量同步跳过路径缓存</span>
                    </div>
                    <p class="p115-cache-card__desc">
                      清理增量同步跳过路径缓存，重置增量同步的跳过路径记录，用于重新处理之前跳过的文件。
                    </p>
                    <v-btn color="warning" variant="tonal" size="small" :loading="clearIncrementSkipCacheLoading"
                      prepend-icon="mdi-skip-next" block @click="clearIncrementSkipCache">
                      清理增量同步跳过路径缓存
                    </v-btn>
                  </div>
                </v-col>

                <v-col cols="12" md="6">
                  <div class="p115-surface-soft p115-cache-card">
                    <div class="p115-cache-card__head">
                      <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                        <v-icon icon="mdi-link-off" size="15" />
                      </span>
                      <span class="p115-cache-card__title">302 跳转缓存</span>
                    </div>
                    <p class="p115-cache-card__desc">
                      清理302跳转链接缓存，强制重新获取最新下载跳转地址。
                    </p>
                    <v-btn color="info" variant="tonal" size="small" :loading="clearR302CacheLoading"
                      prepend-icon="mdi-link-off" block @click="clearR302Cache">
                      清理302跳转缓存
                    </v-btn>
                  </div>
                </v-col>

                <v-col cols="12" md="6">
                  <div class="p115-surface-soft p115-cache-card">
                    <div class="p115-cache-card__head">
                      <span class="p115-icon-badge p115-icon-badge--sm">
                        <v-icon icon="mdi-cached" size="15" />
                      </span>
                      <span class="p115-cache-card__title">P115Client 缓存</span>
                    </div>
                    <p class="p115-cache-card__desc">
                      清理 P115Client 共享的账号节点缓存，后续访问时重新获取目录信息。
                    </p>
                    <v-btn color="primary" variant="tonal" size="small" :loading="clearP115ClientCacheLoading"
                      prepend-icon="mdi-cached" block @click="clearP115ClientCache">
                      清理 P115Client 缓存
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 数据增强 -->
      <v-window-item value="tab-data-enhancement">
        <div class="p115-tab-pane">
          <v-row dense class="mb-2">
            <v-col cols="12" md="6">
              <v-switch v-model="config.upload_module_enhancement" label="上传模块增强" color="info" density="compact"
                hide-details="auto" />
            </v-col>
            <v-col cols="12" md="6">
              <v-switch v-model="config.transfer_module_enhancement" label="整理模块增强" color="info" density="compact"
                :disabled="isTransferModuleEnhancementLocked" hint="此功能已废弃" persistent-hint />
            </v-col>
          </v-row>

          <v-row dense class="mb-2">
            <v-col cols="12" md="6">
              <v-switch v-model="config.pan_transfer_takeover" label="接管网盘整理" color="info" density="compact"
                hint="接管 115 → 115 整理任务进行批量处理，需要存储模块为 115网盘Plus" persistent-hint />
            </v-col>
            <v-col v-if="config.pan_transfer_takeover" cols="12" md="6">
              <v-switch v-model="config.pan_transfer_linked_subtitle_audio" label="字幕与音轨关联整理" color="info"
                density="compact" hint="开：同目录字幕/音轨随主视频一批处理；关：与 MP 一致，字幕/音轨为独立任务" persistent-hint />
            </v-col>
          </v-row>

          <v-row dense class="mb-2">
            <v-col cols="12" md="5">
              <v-switch v-model="config.rename_dict_supplement_enabled" label="媒体元数据补充" color="info" density="compact"
                hint="整理重命名时用 ffprobe 或中心化信息补全模板中未填的分辨率、编码等字段" persistent-hint />
            </v-col>
            <v-col cols="12" md="7">
              <v-select v-model="config.rename_dict_supplement_overwrite_mode" label="媒体元数据写入策略" :items="[
                { title: '仅补全缺失或空值', value: 'fill_missing' },
                { title: '始终用探测结果覆盖上述键', value: 'always' },
              ]" variant="outlined" density="compact" color="info" hide-details="auto"
                :disabled="!config.rename_dict_supplement_enabled"
                hint="针对 videoFormat、videoCodec、videoBit、audioCodec、fps、effect 等：仅补全＝缺或空才写入；始终覆盖＝以 ffprobe/中心化结果为准覆盖"
                persistent-hint />
            </v-col>
          </v-row>

          <v-row dense class="mb-3">
            <v-col cols="12" md="5">
              <v-switch v-model="config.upload_offline_info" label="上传离线下载链接" color="info" density="compact"
                hide-details="auto" />
            </v-col>
            <v-col cols="12" md="7">
              <v-select v-model="config.storage_module" label="存储模块选择" :items="[
                { title: '115网盘', value: 'u115' },
                { title: '115网盘Plus', value: '115网盘Plus' }
              ]" variant="outlined" density="compact" hide-details="auto"
                :hint="config.pan_transfer_takeover ? '接管网盘整理功能必须使用 115网盘Plus' : '选择使用的存储模块'"
                persistent-hint />
            </v-col>
          </v-row>

          <div v-if="config.pan_transfer_takeover" class="mb-4">
            <div v-if="config.storage_module !== '115网盘Plus'" class="p115-callout p115-callout--warning">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                <v-icon icon="mdi-alert-outline" size="15" />
              </span>
              <div class="p115-min-w-0">
                <div class="p115-callout__title">提示</div>
                <div class="p115-callout__desc">
                  接管网盘整理功能已启用，但当前存储模块为 <strong>{{ config.storage_module === 'u115' ? '115网盘' :
                    config.storage_module }}</strong>。
                  请将存储模块切换为 <strong>115网盘Plus</strong>，否则接管功能将无法生效。
                </div>
              </div>
            </div>
            <div v-else class="p115-callout">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-information-outline" size="15" />
              </span>
              <div class="p115-min-w-0">
                <div class="p115-callout__title">功能说明</div>
                <div class="p115-callout__desc">
                  <div>• <strong>接管网盘整理：</strong>启用后将接管 MoviePilot 的 115 → 115 整理任务，使用批量处理提升整理效率</div>
                  <div>• <strong>与整理模块接口增强的区别：</strong>此功能是接管整理流程，而整理模块接口增强是对存储接口的优化</div>
                  <div>• <strong>字幕与音轨关联整理：</strong>可在上方单独开关；关闭后与 MoviePilot 一致按独立字幕/音轨任务处理</div>
                  <div>• 当前存储模块为 <strong>115网盘Plus</strong>，功能可以正常使用</div>
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex align-center flex-wrap ga-3 mb-4">
            <v-btn size="small" variant="tonal" color="default" prepend-icon="mdi-identifier" @click="getMachineId">
              显示设备ID
            </v-btn>
            <v-text-field v-if="machineId" v-model="machineId" label="Machine ID" readonly density="compact"
              variant="outlined" hide-details class="flex-grow-1 p115-min-w-0" />
          </div>

          <!-- 上传模块增强配置（清爽可折叠卡片） -->
          <div class="p115-surface mb-4">
            <div
              class="p115-section-head p115-collapsible-head"
              :class="{ 'is-collapsed': !uploadEnhanceOpen }"
              role="button"
              tabindex="0"
              :aria-expanded="uploadEnhanceOpen"
              @click="uploadEnhanceOpen = !uploadEnhanceOpen"
              @keydown.enter.prevent="uploadEnhanceOpen = !uploadEnhanceOpen"
              @keydown.space.prevent="uploadEnhanceOpen = !uploadEnhanceOpen"
            >
              <div class="d-flex align-center ga-2 p115-min-w-0">
                <span class="p115-icon-badge p115-icon-badge--sm">
                  <v-icon icon="mdi-tune-variant" size="15" />
                </span>
                <span class="p115-section-head__title">上传模块增强配置</span>
              </div>
              <v-btn icon size="x-small" variant="text"
                :aria-label="uploadEnhanceOpen ? '收起上传模块增强配置' : '展开上传模块增强配置'"
                @click.stop="uploadEnhanceOpen = !uploadEnhanceOpen">
                <v-icon :icon="uploadEnhanceOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
              </v-btn>
            </div>
            <v-expand-transition>
              <div v-show="uploadEnhanceOpen" class="p115-panel-body">
                <div class="p115-switch-grid mb-4">
                  <v-switch v-model="config.upload_module_skip_slow_upload" label="秒传失败直接退出" color="info"
                    density="compact" hide-details />
                  <v-switch v-model="config.upload_module_notify" label="秒传等待发送通知" color="info" density="compact"
                    hide-details />
                  <v-switch v-model="config.upload_open_result_notify" label="上传结果通知" color="info" density="compact"
                    hide-details />
                </div>

                <v-row dense class="mb-2">
                  <v-col cols="12" md="4" class="d-flex align-center">
                    <v-switch v-model="config.upload_module_recheck_secupload" label="分片上传期间复判秒传" color="info"
                      density="compact" hide-details />
                  </v-col>
                  <v-col v-if="config.upload_module_recheck_secupload" cols="12" md="8">
                    <v-text-field v-model.number="config.upload_module_recheck_secupload_interval"
                      label="分片上传期间复判秒传的间隔（单位秒）" type="number" variant="outlined" density="compact"
                      hide-details="auto" hint="分片上传过程中每隔该时长复判一次秒传，命中后中止剩余分片并转秒传；最小 60 秒" persistent-hint />
                  </v-col>
                </v-row>

                <v-row dense class="mb-2">
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.upload_module_wait_time" label="秒传休眠等待时间（单位秒）" type="number"
                      hint="秒传休眠等待时间（单位秒）" persistent-hint variant="outlined" density="compact" hide-details="auto" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model.number="config.upload_module_wait_timeout" label="秒传最长等待时间（单位秒）"
                      type="number" hint="秒传最长等待时间（单位秒）" persistent-hint variant="outlined" density="compact"
                      hide-details="auto" />
                  </v-col>
                </v-row>

                <v-row dense class="mb-2">
                  <v-col cols="12" md="6">
                    <v-text-field v-model="skipUploadWaitSizeFormattedRef" label="跳过等待秒传的文件大小阈值"
                      hint="文件小于此值将跳过等待秒传（单位支持K，M，G）" persistent-hint variant="outlined" density="compact"
                      hide-details="auto" placeholder="例如: 5M, 1.5G (可为空)" clearable />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model="forceUploadWaitSizeFormattedRef" label="强制等待秒传的文件大小阈值"
                      hint="文件大于此值将强制等待秒传（单位支持K，M，G）" persistent-hint variant="outlined" density="compact"
                      hide-details="auto" placeholder="例如: 5M, 1.5G (可为空)" clearable />
                  </v-col>
                </v-row>

                <v-row v-if="config.upload_module_skip_slow_upload" dense class="mb-2">
                  <v-col cols="12" md="6">
                    <v-text-field v-model="skipSlowUploadSizeFormattedRef" label="秒传失败后跳过上传的文件大小阈值"
                      hint="秒传失败后，大于等于此值的文件将跳过上传，小于此值的文件将继续上传（单位支持K，M，G）" persistent-hint variant="outlined"
                      density="compact" hide-details="auto" placeholder="例如: 100M, 1G (可为空)" clearable />
                  </v-col>
                </v-row>

                <div class="p115-callout mt-3">
                  <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                    <v-icon icon="mdi-information-outline" size="15" />
                  </span>
                  <div class="p115-min-w-0">
                    <div class="p115-callout__title">秒传失败直接退出</div>
                    <div class="p115-callout__desc">
                      <div>此功能开启后，对于无法秒传或者秒传等待超时的文件将直接跳过上传步骤，整理返回失败。</div>
                      <div class="mt-1">如果设置了"秒传失败后跳过上传的文件大小阈值"，则只有大于等于该阈值的文件才会跳过上传，小于该阈值的文件将继续执行上传。</div>
                    </div>
                  </div>
                </div>
              </div>
            </v-expand-transition>
          </div>

          <div class="p115-callout">
            <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
              <v-icon icon="mdi-information-outline" size="15" />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">115上传增强有效范围</div>
              <div class="p115-callout__desc">此功能开启后，将对整个MoviePilot系统内所有调用115网盘上传的功能生效。</div>
            </div>
          </div>
        </div>
      </v-window-item>

      <!-- 高级配置 -->
      <v-window-item value="tab-advanced-configuration">
        <div class="p115-tab-pane p115-stack">
          <!-- 界面与通用高级选项 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-view-dashboard-edit-outline" size="15" />
              </span>
              <span class="p115-section-head__title">界面与常规高级选项</span>
            </div>
            <div class="p115-panel-body">
              <v-row dense>
                <v-col cols="12">
                  <v-select v-model="config.sidebar_nav_keys" :items="sidebarNavKeyItems" item-title="title"
                    item-value="value" label="侧栏显示的页面" multiple chips closable-chips color="primary"
                    variant="outlined" density="compact" hide-details="auto"
                    hint="可多选，顺序即侧栏顺序；全部取消则侧栏不显示对应入口，保存后刷新页面生效" persistent-hint />
                </v-col>
                <v-col cols="12" md="6" class="mt-2">
                  <v-switch v-model="config.native_emby_mediainfo_enabled" label="原生 Emby 媒体信息提取" color="primary"
                    density="compact" hint="开启后各处的「Emby 媒体信息提取」将仅通过 Emby API 触发，不依赖神医助手PRO" persistent-hint />
                </v-col>
                <v-col cols="12" md="6" class="mt-2">
                  <v-switch v-model="config.strm_url_encode" label="STRM URL 文件名称编码" color="info" density="compact"
                    :hint="config.strm_url_template_enabled ? '已启用自定义模板时优先使用模板，模板渲染失败时将使用此设置作为后备方案。在模板中可使用 urlencode 过滤器进行编码。' : '启用后，STRM文件中的URL会对文件名进行编码处理'"
                    persistent-hint />
                </v-col>
              </v-row>
            </div>
          </div>

          <!-- STRM URL 自定义模板 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-link-variant" size="15" />
              </span>
              <span class="p115-section-head__title">STRM URL 自定义模板 (Jinja2)</span>
            </div>
            <div class="p115-panel-body">
              <v-switch v-model="config.strm_url_template_enabled" label="启用 STRM URL 自定义模板 (Jinja2)" color="primary"
                density="compact" hint="启用后可以使用 Jinja2 模板语法自定义 STRM 文件的 URL 格式" persistent-hint />

              <v-expand-transition>
                <div v-if="config.strm_url_template_enabled" class="mt-3">
                  <div class="p115-callout mb-3">
                    <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                      <v-icon icon="mdi-information-outline" size="15" />
                    </span>
                    <div class="p115-min-w-0">
                      <div class="p115-callout__title">STRM URL 生成优先级</div>
                      <div class="p115-callout__desc">
                        <div>1. <strong>URL 自定义模板</strong>（如果启用）：优先使用 Jinja2 模板渲染</div>
                        <div>2. <strong>默认格式</strong>：使用基础设置中的「STRM文件URL格式」和「STRM URL 文件名称编码」</div>
                      </div>
                    </div>
                  </div>

                  <v-row dense>
                    <v-col cols="12" class="mb-2">
                      <v-textarea v-model="config.strm_url_template" label="STRM URL 基础模板 (Jinja2)"
                        hint="支持 Jinja2 语法，可用变量和过滤器见下方说明" persistent-hint rows="4" variant="outlined"
                        density="compact" hide-details="auto"
                        placeholder="{{ base_url }}?pickcode={{ pickcode }}{% if file_name %}&file_name={{ file_name | urlencode }}{% endif %}"
                        clearable />
                    </v-col>
                    <v-col cols="12">
                      <v-textarea v-model="config.strm_url_template_custom" label="STRM URL 扩展名特定模板 (Jinja2)"
                        hint="为特定文件扩展名指定 URL 模板，优先级高于基础模板。格式：ext1,ext2 => template（每行一个）" persistent-hint rows="5"
                        variant="outlined" density="compact" hide-details="auto"
                        placeholder="例如：&#10;mkv,mp4 => {{ base_url }}?pickcode={{ pickcode }}&file_name={{ file_name | urlencode }}&file_path={{ file_path | path_encode }}&#10;iso => {{ base_url }}?pickcode={{ pickcode }}&file_name={{ file_name | urlencode }}"
                        clearable />
                    </v-col>
                  </v-row>

                  <div class="p115-surface-soft p115-doc-box mt-3" v-pre>
                    <div class="mb-3">
                      <div class="p115-group-label">
                        <v-icon icon="mdi-information-outline" size="15" color="info" />
                        <span>可用变量</span>
                      </div>
                      <div class="p115-doc-list">
                        <div><code>base_url</code> - 基础 URL</div>
                        <div><code>pickcode</code> - 115 文件 pickcode</div>
                        <div><code>file_id</code> - 文件 ID</div>
                        <div><code>file_name</code> - 文件名称</div>
                        <div><code>file_path</code> - 文件网盘路径</div>
                      </div>
                    </div>

                    <div class="p115-doc-divider" />

                    <div class="mb-3">
                      <div class="p115-group-label">
                        <v-icon icon="mdi-filter-outline" size="15" color="info" />
                        <span>可用过滤器</span>
                      </div>
                      <div class="p115-doc-list">
                        <div><code>urlencode</code> - URL 编码（如：<code>{{ file_name | urlencode }}</code>）</div>
                        <div><code>path_encode</code> - 路径编码，保留斜杠（如：<code>{{ file_path | path_encode }}</code>）</div>
                        <div><code>upper</code> - 转大写</div>
                        <div><code>lower</code> - 转小写</div>
                        <div><code>default</code> - 默认值（如：<code>{{ file_name | default('unknown') }}</code>）</div>
                      </div>
                    </div>

                    <div class="p115-doc-divider" />

                    <div>
                      <div class="p115-group-label">
                        <v-icon icon="mdi-code-tags" size="15" color="info" />
                        <span>模板示例</span>
                      </div>
                      <div class="text-caption text-medium-emphasis mb-1">115 302 直链模板:</div>
                      <code class="p115-code-block p115-mono">{{ base_url }}?pickcode={{ pickcode }}{% if file_name %}&file_name={{ file_name | urlencode }}{% endif %}</code>
                    </div>
                  </div>
                </div>
              </v-expand-transition>
            </div>
          </div>

          <!-- STRM 文件名自定义模板 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                <v-icon icon="mdi-file-edit-outline" size="15" />
              </span>
              <span class="p115-section-head__title">STRM 文件名自定义模板 (Jinja2)</span>
            </div>
            <div class="p115-panel-body">
              <v-switch v-model="config.strm_filename_template_enabled" label="启用 STRM 文件名自定义模板 (Jinja2)"
                color="primary" density="compact" hint="启用后可以使用 Jinja2 模板语法自定义 STRM 文件的文件名格式" persistent-hint />

              <v-expand-transition>
                <div v-if="config.strm_filename_template_enabled" class="mt-3">
                  <v-row dense>
                    <v-col cols="12" class="mb-2">
                      <v-textarea v-model="config.strm_filename_template" label="STRM 文件名基础模板 (Jinja2)"
                        hint="支持 Jinja2 语法，可用变量和过滤器见下方说明" persistent-hint rows="3" variant="outlined"
                        density="compact" hide-details="auto" placeholder="{{ file_stem }}.strm" clearable />
                    </v-col>
                    <v-col cols="12">
                      <v-textarea v-model="config.strm_filename_template_custom" label="STRM 文件名扩展名特定模板 (Jinja2)"
                        hint="为特定文件扩展名指定文件名模板，优先级高于基础模板。格式：ext1,ext2 => template（每行一个）" persistent-hint rows="4"
                        variant="outlined" density="compact" hide-details="auto"
                        placeholder="例如：&#10;iso => {{ file_stem }}.iso.strm&#10;mkv,mp4 => {{ file_stem | upper }}.strm"
                        clearable />
                    </v-col>
                  </v-row>

                  <div class="p115-surface-soft p115-doc-box mt-3" v-pre>
                    <div class="mb-3">
                      <div class="p115-group-label">
                        <v-icon icon="mdi-information-outline" size="15" color="info" />
                        <span>可用变量</span>
                      </div>
                      <div class="p115-doc-list">
                        <div><code>file_name</code> - 完整文件名（包含扩展名）</div>
                        <div><code>file_stem</code> - 文件名（不含扩展名）</div>
                        <div><code>file_suffix</code> - 文件扩展名（包含点号，如 .mkv）</div>
                      </div>
                    </div>

                    <div class="p115-doc-divider" />

                    <div class="mb-3">
                      <div class="p115-group-label">
                        <v-icon icon="mdi-filter-outline" size="15" color="info" />
                        <span>可用过滤器</span>
                      </div>
                      <div class="p115-doc-list">
                        <div><code>upper</code> - 转大写（如：<code>{{ file_stem | upper }}</code>）</div>
                        <div><code>lower</code> - 转小写（如：<code>{{ file_stem | lower }}</code>）</div>
                        <div><code>sanitize</code> - 清理文件名中的非法字符（如：<code>{{ file_name | sanitize }}</code>）</div>
                        <div><code>default</code> - 默认值（如：<code>{{ file_stem | default('unknown') }}</code>）</div>
                      </div>
                    </div>

                    <div class="p115-doc-divider" />

                    <div class="mb-3">
                      <div class="p115-group-label">
                        <v-icon icon="mdi-code-tags" size="15" color="info" />
                        <span>模板示例</span>
                      </div>
                      <div class="mb-2">
                        <div class="text-caption text-medium-emphasis mb-1">默认格式:</div>
                        <code class="p115-code-block p115-mono">{{ file_stem }}.strm</code>
                      </div>
                      <div class="mb-2">
                        <div class="text-caption text-medium-emphasis mb-1">ISO 格式:</div>
                        <code class="p115-code-block p115-mono">{{ file_stem }}.iso.strm</code>
                      </div>
                      <div>
                        <div class="text-caption text-medium-emphasis mb-1">大写文件名:</div>
                        <code class="p115-code-block p115-mono">{{ file_stem | upper }}.strm</code>
                      </div>
                    </div>

                    <div class="p115-doc-divider" />

                    <div>
                      <div class="p115-group-label">
                        <v-icon icon="mdi-alert-circle-outline" size="15" color="warning" />
                        <span>注意事项</span>
                      </div>
                      <div class="p115-doc-list">
                        <div>• 模板渲染后的文件名会自动清理非法字符（&lt;&gt;:&quot;/\\|?*）</div>
                        <div>• 建议模板以 .strm 结尾，确保生成的文件具有正确的扩展名</div>
                        <div>• 如果模板未指定扩展名，系统会自动添加 .strm</div>
                      </div>
                    </div>
                  </div>
                </div>
              </v-expand-transition>
            </div>
          </div>

          <!-- 关键词过滤 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm">
                <v-icon icon="mdi-filter-variant" size="15" />
              </span>
              <span class="p115-section-head__title">关键词过滤规则</span>
            </div>
            <div class="p115-panel-body">
              <v-row dense>
                <v-col cols="12" class="mb-2">
                  <v-combobox v-model="config.strm_generate_blacklist" label="STRM文件关键词过滤黑名单"
                    hint="输入关键词后按回车确认，可添加多个。包含这些词的视频文件将不会生成STRM文件。" persistent-hint multiple chips closable-chips
                    variant="outlined" density="compact" hide-details="auto" />
                </v-col>
                <v-col cols="12" class="mb-2">
                  <v-combobox v-model="config.mediainfo_download_whitelist" label="媒体信息文件下载关键词过滤白名单"
                    hint="输入关键词后按回车确认，可添加多个。不包含这些词的媒体信息文件将不会下载。" persistent-hint multiple chips closable-chips
                    variant="outlined" density="compact" hide-details="auto" />
                </v-col>
                <v-col cols="12">
                  <v-combobox v-model="config.mediainfo_download_blacklist" label="媒体信息文件下载关键词过滤黑名单"
                    hint="输入关键词后按回车确认，可添加多个。包含这些词的媒体信息文件将不会下载。" persistent-hint multiple chips closable-chips
                    variant="outlined" density="compact" hide-details="auto" />
                </v-col>
              </v-row>
            </div>
          </div>

          <!-- 请求超时控制 -->
          <div class="p115-surface">
            <div class="p115-section-head">
              <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                <v-icon icon="mdi-timer-outline" size="15" />
              </span>
              <span class="p115-section-head__title">请求超时控制</span>
            </div>
            <div class="p115-panel-body">
              <v-switch v-model="config.timeout_enabled" label="启用请求超时控制" color="primary" density="compact"
                hint="启用后将为所有 115 网盘 API 请求添加超时控制，防止网络卡死" persistent-hint />

              <v-expand-transition>
                <div v-if="config.timeout_enabled" class="mt-3">
                  <div class="p115-callout mb-3">
                    <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--info">
                      <v-icon icon="mdi-information-outline" size="15" />
                    </span>
                    <div class="p115-min-w-0">
                      <div class="p115-callout__title">超时类型说明</div>
                      <div class="p115-callout__desc">
                        <div>• <strong>连接超时</strong>：建立 TCP 连接的最大等待时间</div>
                        <div>• <strong>连接池超时</strong>：从连接池获取连接的最大等待时间</div>
                        <div>• <strong>读取超时</strong>：等待服务器响应数据的最大时间</div>
                        <div>• <strong>写入超时</strong>：发送请求数据的最大时间</div>
                      </div>
                    </div>
                  </div>

                  <div class="p115-surface-soft mb-3">
                    <div class="p115-section-head">
                      <span class="p115-icon-badge p115-icon-badge--sm">
                        <v-icon icon="mdi-lightning-bolt" size="15" />
                      </span>
                      <span class="p115-section-head__title">普通操作超时</span>
                    </div>
                    <div class="p115-panel-body">
                      <v-row dense>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_default_connect" label="连接超时(秒)" type="number"
                            hint="默认30秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_default_pool" label="连接池超时(秒)" type="number"
                            hint="默认15秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_default_read" label="读取超时(秒)" type="number"
                            hint="默认60秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_default_write" label="写入超时(秒)" type="number"
                            hint="默认60秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                      </v-row>
                      <div class="text-caption text-medium-emphasis mt-2">
                        适用于列表、详情、重命名、删除等快速操作。0 表示不限制。
                      </div>
                    </div>
                  </div>

                  <div class="p115-surface-soft">
                    <div class="p115-section-head">
                      <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
                        <v-icon icon="mdi-turtle" size="15" />
                      </span>
                      <span class="p115-section-head__title">慢操作超时</span>
                    </div>
                    <div class="p115-panel-body">
                      <v-row dense>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_slow_connect" label="连接超时(秒)" type="number"
                            hint="默认30秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_slow_pool" label="连接池超时(秒)" type="number"
                            hint="默认15秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_slow_read" label="读取超时(秒)" type="number"
                            hint="默认300秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                        <v-col cols="6" md="3">
                          <v-text-field v-model.number="config.timeout_slow_write" label="写入超时(秒)" type="number"
                            hint="默认300秒" persistent-hint density="compact" variant="outlined" hide-details="auto"
                            min="0" step="1" />
                        </v-col>
                      </v-row>
                      <div class="text-caption text-medium-emphasis mt-2">
                        适用于下载链接获取、上传初始化、生活事件拉取等慢操作。0 表示不限制。
                      </div>
                    </div>
                  </div>
                </div>
              </v-expand-transition>
            </div>
          </div>
        </div>
      </v-window-item>
    </v-window>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue';

const systemSubTab = ref('tab-cache-config');
const uploadEnhanceOpen = ref(false);
const systemSubTabs = [
  { value: 'tab-cache-config', label: '缓存配置', icon: 'mdi-cached' },
  { value: 'tab-data-enhancement', label: '数据增强', icon: 'mdi-database-eye-outline' },
  { value: 'tab-advanced-configuration', label: '高级配置', icon: 'mdi-tune' },
];

/** 与后端 sidebar_nav.SIDEBAR_NAV_ITEMS 的 nav_key 一致，新增页面时在此补充 */
const sidebarNavKeyItems = [
  { title: '115 STRM', value: 'start' },
];

const config = inject('config');
const isTransferModuleEnhancementLocked = inject('isTransferModuleEnhancementLocked');
const clearIdPathCacheLoading = inject('clearIdPathCacheLoading');
const clearP115ClientCacheLoading = inject('clearP115ClientCacheLoading');
const clearIncrementSkipCacheLoading = inject('clearIncrementSkipCacheLoading');
const clearR302CacheLoading = inject('clearR302CacheLoading');
const skipUploadWaitSizeFormattedRef = inject('skipUploadWaitSizeFormattedRef');
const forceUploadWaitSizeFormattedRef = inject('forceUploadWaitSizeFormattedRef');
const skipSlowUploadSizeFormattedRef = inject('skipSlowUploadSizeFormattedRef');
const machineId = inject('machineId');
const clearIdPathCache = inject('clearIdPathCache');
const clearP115ClientCache = inject('clearP115ClientCache');
const clearIncrementSkipCache = inject('clearIncrementSkipCache');
const clearR302Cache = inject('clearR302Cache');
const getMachineId = inject('getMachineId');
</script>

<style scoped>
.p115-tab-pane {
  padding: 16px;
}

.p115-panel-body {
  padding: 14px 16px;
}

.p115-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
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

.p115-cache-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 14px;
}

.p115-cache-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.p115-cache-card__title {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.p115-cache-card__desc {
  flex: 1 1 auto;
  margin: 0 0 14px;
  font-size: 0.8rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.64);
}

.p115-doc-box {
  padding: 14px 16px;
}

.p115-doc-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-left: 20px;
  font-size: 0.78rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.78);
}

.p115-doc-divider {
  height: 1px;
  margin: 12px 0;
  background: var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.p115-code-block {
  display: block;
  padding: 10px 12px;
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.1));
  border-radius: var(--app-control-radius, 8px);
  background: rgba(var(--v-theme-on-surface), 0.04);
  font-size: 0.78rem;
  line-height: 1.45;
  white-space: pre-wrap;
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
