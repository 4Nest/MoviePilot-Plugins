<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import MvDirPickerDialog from './MvDirPickerDialog.vue'
import type { DriveInstance, PathMappingItem } from '../types'

interface PluginConfigForm {
  enabled: boolean
  mv_url: string
  mv_api_key: string
  timeout: number
  notify: boolean
  default_storage: string
  default_emby_slug: string
  debounce_seconds: number
  path_mappings: PathMappingItem[]
  upload_retry: {
    enabled: boolean
    cron: string
    max_retries: number
    cooldown_minutes: number
    force_retry: boolean
    clear_attempts_before_retry: boolean
    attempts_dir: string
    skip_keywords_regex: string
    pause_on_cloud_guard: boolean
    notify_on_retry: boolean
    notify_on_manual_required: boolean
  }
  history_bridge: {
    enabled: boolean
    query_mv_fallback: boolean
  }
  transfer_hooks: {
    enabled: boolean
    trigger_monitor_sync: boolean
    trigger_strm_generate: boolean
    strm_overwrite: boolean
    trigger_scrape: boolean
  }
  delete_hooks: {
    enabled: boolean
    trigger_cleanup_scan: boolean
    trigger_orphan_scan: boolean
  }
  emby_hooks: {
    enabled: boolean
    run_mediainfo: boolean
    run_thumbnail: boolean
    run_intro_skip: boolean
  }
  share_transfer: {
    enabled: boolean
    listen_user_message: boolean
    default_target_path: string
    trigger_strm_after: boolean
  }
}

const props = defineProps({
  initialConfig: { type: Object, default: () => ({}) },
  api: { type: Object, default: () => ({}) },
  pluginId: { type: String, default: 'MediaVaultBridge' },
  embedded: { type: Boolean, default: false },
  drives: { type: Array as () => DriveInstance[], default: () => [] },
})
const emit = defineEmits(['save', 'close', 'switch', 'layout'])

onMounted(() => {
  if (!props.embedded) {
    emit('layout', { maxWidth: '64rem' })
  }
})

function defaultConfig(): PluginConfigForm {
  return {
    enabled: false,
    mv_url: 'http://192.168.2.110:7811',
    mv_api_key: '',
    timeout: 20,
    notify: true,
    default_storage: '115-default',
    default_emby_slug: 'emby-default',
    debounce_seconds: 30,
    path_mappings: [
      {
        mp_prefix: '/media/link',
        mv_cloud_prefix: '/media',
        mv_strm_prefix: '/media/strm',
        storage: '115-default',
        enabled: true,
      },
    ],
    upload_retry: {
      enabled: true,
      cron: '*/15 * * * *',
      max_retries: 3,
      cooldown_minutes: 15,
      force_retry: false,
      clear_attempts_before_retry: true,
      attempts_dir: '/opt/config/offline115-attempts',
      skip_keywords_regex: '源文件不存在|no such file|not found|风控|空间不足|capacity|quota|permission denied',
      pause_on_cloud_guard: true,
      notify_on_retry: true,
      notify_on_manual_required: true,
    },
    history_bridge: {
      enabled: true,
      query_mv_fallback: true,
    },
    transfer_hooks: {
      enabled: true,
      trigger_monitor_sync: false,
      trigger_strm_generate: false,
      strm_overwrite: false,
      trigger_scrape: false,
    },
    delete_hooks: {
      enabled: true,
      trigger_cleanup_scan: true,
      trigger_orphan_scan: false,
    },
    emby_hooks: {
      enabled: false,
      run_mediainfo: true,
      run_thumbnail: false,
      run_intro_skip: false,
    },
    share_transfer: {
      enabled: true,
      listen_user_message: true,
      default_target_path: '',
      trigger_strm_after: false,
    },
  }
}

function mergeInitial(raw: any): PluginConfigForm {
  const base = defaultConfig()
  if (!raw || typeof raw !== 'object') return base
  return {
    ...base,
    ...raw,
    path_mappings: Array.isArray(raw.path_mappings)
      ? raw.path_mappings.map((m: any) => ({
          mp_prefix: String(m?.mp_prefix || ''),
          mv_cloud_prefix: String(m?.mv_cloud_prefix || ''),
          mv_strm_prefix: String(m?.mv_strm_prefix || ''),
          storage: String(m?.storage || '115-default'),
          enabled: m?.enabled !== false,
        }))
      : base.path_mappings,
    upload_retry: { ...base.upload_retry, ...(raw.upload_retry || {}) },
    history_bridge: { ...base.history_bridge, ...(raw.history_bridge || {}) },
    transfer_hooks: { ...base.transfer_hooks, ...(raw.transfer_hooks || {}) },
    delete_hooks: { ...base.delete_hooks, ...(raw.delete_hooks || {}) },
    emby_hooks: { ...base.emby_hooks, ...(raw.emby_hooks || {}) },
    share_transfer: { ...base.share_transfer, ...(raw.share_transfer || {}) },
  }
}

const form = ref<PluginConfigForm>(mergeInitial(props.initialConfig))
const activeTab = ref<'base' | 'retry' | 'hooks' | 'emby_share'>('base')
const testing = ref(false)
const importingMappings = ref(false)
const testResult = reactive<{ ok: boolean | null; msg: string }>({ ok: null, msg: '' })
const importMsg = reactive<{ ok: boolean | null; msg: string }>({ ok: null, msg: '' })

// 可视化目录选择器状态
const picker = reactive<{
  open: boolean
  mode: 'cloud' | 'local'
  path: string
  storage: string
  title: string
  onPicked: ((payload: { path: string; storage?: string }) => void) | null
}>({
  open: false,
  mode: 'cloud',
  path: '/',
  storage: '115-default',
  title: '',
  onPicked: null,
})

function openPicker(
  mode: 'cloud' | 'local',
  initialPath: string,
  storage: string,
  title: string,
  onPicked: (payload: { path: string; storage?: string }) => void,
) {
  picker.mode = mode
  picker.path = initialPath || '/'
  picker.storage = storage || form.value.default_storage || '115-default'
  picker.title = title
  picker.onPicked = onPicked
  picker.open = true
}

function handlePicked(payload: { path: string; storage?: string }) {
  picker.onPicked?.(payload)
}

watch(
  () => props.initialConfig,
  next => {
    form.value = mergeInitial(next)
  },
  { deep: true },
)

function addMapping() {
  form.value.path_mappings.push({
    mp_prefix: '',
    mv_cloud_prefix: '',
    mv_strm_prefix: '',
    storage: form.value.default_storage || '115-default',
    enabled: true,
  })
}

function removeMapping(idx: number) {
  form.value.path_mappings.splice(idx, 1)
}

async function importMappingsFromMv() {
  if (!props.api?.get) return
  importingMappings.value = true
  importMsg.ok = null
  importMsg.msg = ''
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/monitor/import-mappings`)
    if (res?.success && Array.isArray(res.data)) {
      const existingKeys = new Set(
        form.value.path_mappings.map(m => `${m.mp_prefix}|${m.mv_cloud_prefix}|${m.mv_strm_prefix}`),
      )
      let added = 0
      for (const item of res.data) {
        const key = `${item.mp_prefix || ''}|${item.mv_cloud_prefix || ''}|${item.mv_strm_prefix || ''}`
        if (!existingKeys.has(key)) {
          existingKeys.add(key)
          form.value.path_mappings.push({
            mp_prefix: String(item.mp_prefix || ''),
            mv_cloud_prefix: String(item.mv_cloud_prefix || ''),
            mv_strm_prefix: String(item.mv_strm_prefix || ''),
            storage: String(item.storage || form.value.default_storage || '115-default'),
            enabled: true,
          })
          added += 1
        }
      }
      importMsg.ok = true
      importMsg.msg = added > 0 ? `已导入 ${added} 条 MediaVault 监控规则` : '当前规则已与 MediaVault 保持同步'
    } else {
      importMsg.ok = false
      importMsg.msg = res?.message || '导入失败，请先保存有效连接信息'
    }
  } catch (err: any) {
    importMsg.ok = false
    importMsg.msg = err?.message || '导入映射规则异常'
  } finally {
    importingMappings.value = false
  }
}

async function testConnection() {
  if (!props.api?.post) return
  testing.value = true
  testResult.ok = null
  testResult.msg = ''
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/test`, {
      mv_url: form.value.mv_url,
      mv_api_key: form.value.mv_api_key,
      timeout: form.value.timeout,
    })
    testResult.ok = Boolean(res?.success)
    testResult.msg = res?.message || (testResult.ok ? '连接成功' : '连接失败')
  } catch (err: any) {
    testResult.ok = false
    testResult.msg = err?.message || '连接测试失败'
  } finally {
    testing.value = false
  }
}

function submit() {
  emit('save', JSON.parse(JSON.stringify(form.value)))
}
</script>

<template>
  <div class="mv-cfg" :class="{ 'mv-cfg--standalone': !embedded }">
    <div v-if="!embedded" class="mv-cfg__standalone-header">
      <div class="d-flex align-center ga-2">
        <span class="mv-cfg__icon-badge">
          <VIcon icon="mdi-cog-outline" size="16" />
        </span>
        <span class="font-weight-semibold">MediaVault 联动管家配置</span>
      </div>
      <VBtn icon="mdi-close" size="small" variant="text" @click="emit('close')" />
    </div>

    <div class="mv-cfg__inner">
      <div class="mv-cfg__tabs" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'base'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'base' }"
          @click="activeTab = 'base'"
        >
          <VIcon icon="mdi-server" size="15" />
          连接与路径
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'retry'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'retry' }"
          @click="activeTab = 'retry'"
        >
          <VIcon icon="mdi-restart" size="15" />
          115 重试与风控
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'hooks'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'hooks' }"
          @click="activeTab = 'hooks'"
        >
          <VIcon icon="mdi-auto-fix" size="15" />
          联动与整理历史
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'emby_share'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'emby_share' }"
          @click="activeTab = 'emby_share'"
        >
          <VIcon icon="mdi-share-variant" size="15" />
          Emby 与分享
        </button>
      </div>

      <!-- Tab 1: 连接与路径 -->
      <div v-if="activeTab === 'base'" class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-switch-grid">
            <VSwitch
              v-model="form.enabled"
              label="启用 MediaVault 联动管家"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.notify"
              label="发送联动与异常通知"
              color="primary"
              hide-details
              density="compact"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="6">
              <VTextField
                v-model="form.mv_url"
                label="MediaVault 服务地址"
                placeholder="http://192.168.2.110:7811"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="12" md="6">
              <VTextField
                v-model="form.mv_api_key"
                label="API Key (X-API-Key)"
                type="password"
                placeholder="在 MediaVault 系统设置中生成的 API Key"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField
                v-model="form.default_storage"
                label="默认 115 存储标识"
                placeholder="115-default"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField
                v-model="form.default_emby_slug"
                label="默认 Emby 实例标识"
                placeholder="emby-default"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="6" md="2">
              <VTextField
                v-model.number="form.debounce_seconds"
                label="防抖(秒)"
                type="number"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="6" md="2">
              <VTextField
                v-model.number="form.timeout"
                label="超时(秒)"
                type="number"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
          </VRow>

          <div class="mv-cfg__test-bar">
            <VBtn
              size="small"
              variant="tonal"
              color="primary"
              prepend-icon="mdi-shield-check"
              :loading="testing"
              @click="testConnection"
            >
              测试连接
            </VBtn>
            <span
              v-if="testResult.msg"
              class="mv-cfg__test-msg"
              :class="testResult.ok ? 'text-success' : 'text-error'"
            >
              {{ testResult.msg }}
            </span>
          </div>
        </div>

        <div class="mv-cfg__section">
          <div class="mv-cfg__section-head">
            <div>
              <div class="mv-cfg__section-title">路径映射规则（MP 路径 → MediaVault 云盘 / STRM）</div>
              <div class="mv-cfg__section-desc">
                用于入库联动、删片扫描及 MoviePilot 原生「整理历史」反查 `[STRM]` 与 `[云盘]` 路径。
              </div>
            </div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="mdi-import"
                :loading="importingMappings"
                @click="importMappingsFromMv"
              >
                从 MediaVault 导入
              </VBtn>
              <VBtn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="addMapping">
                新增映射
              </VBtn>
            </div>
          </div>

          <div
            v-if="importMsg.msg"
            class="text-caption mb-2"
            :class="importMsg.ok ? 'text-success' : 'text-error'"
          >
            {{ importMsg.msg }}
          </div>

          <div v-for="(item, idx) in form.path_mappings" :key="idx" class="mv-cfg__map-row">
            <VRow dense align="center">
              <VCol cols="12" md="3">
                <VTextField
                  v-model="item.mp_prefix"
                  label="MP 路径前缀"
                  placeholder="/media/link"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </VCol>
              <VCol cols="12" md="3">
                <VTextField
                  v-model="item.mv_cloud_prefix"
                  label="MV 云盘前缀"
                  placeholder="/media"
                  variant="outlined"
                  density="compact"
                  hide-details
                >
                  <template #append-inner>
                    <VBtn
                      icon="mdi-cloud-outline"
                      size="x-small"
                      variant="text"
                      title="浏览 115 网盘目录"
                      @click.stop="
                        openPicker('cloud', item.mv_cloud_prefix || '/', item.storage, '选择 115 云盘前缀', res => {
                          item.mv_cloud_prefix = res.path
                          if (res.storage) item.storage = res.storage
                        })
                      "
                    />
                  </template>
                </VTextField>
              </VCol>
              <VCol cols="12" md="3">
                <VTextField
                  v-model="item.mv_strm_prefix"
                  label="MV STRM 前缀"
                  placeholder="/media/strm"
                  variant="outlined"
                  density="compact"
                  hide-details
                >
                  <template #append-inner>
                    <VBtn
                      icon="mdi-folder-outline"
                      size="x-small"
                      variant="text"
                      title="浏览 MediaVault 本地目录"
                      @click.stop="
                        openPicker('local', item.mv_strm_prefix || '/', item.storage, '选择 STRM 目录前缀', res => {
                          item.mv_strm_prefix = res.path
                        })
                      "
                    />
                  </template>
                </VTextField>
              </VCol>
              <VCol cols="8" md="2">
                <VTextField
                  v-model="item.storage"
                  label="存储"
                  placeholder="115-default"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </VCol>
              <VCol cols="4" md="1" class="d-flex justify-end">
                <VBtn icon="mdi-delete-outline" size="small" variant="text" color="error" @click="removeMapping(idx)" />
              </VCol>
            </VRow>
          </div>
        </div>
      </div>

      <!-- Tab 2: 115 重试与风控 -->
      <div v-else-if="activeTab === 'retry'" class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">115 上传失败自动巡检与 CloudGuard 风控联动</div>
          <div class="mv-cfg__section-desc">
            定时巡检失败事件并按冷却策略自动重试；开启风控联动后，若 MediaVault CloudGuard 触发熔断将自动暂停重试并推送告警。
          </div>

          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.upload_retry.enabled"
              label="启用定时巡检自动重试"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.pause_on_cloud_guard"
              label="CloudGuard 风控熔断时暂停重试"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.clear_attempts_before_retry"
              label="命中锁提示自动清理 attempts JSON"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.force_retry"
              label="常规重试附加 force=true"
              color="warning"
              hide-details
              density="compact"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="4">
              <VTextField
                v-model="form.upload_retry.cron"
                label="巡检 Cron 表达式"
                placeholder="*/15 * * * *"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="6" md="4">
              <VTextField
                v-model.number="form.upload_retry.max_retries"
                label="单任务最大自动重试次数"
                type="number"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="6" md="4">
              <VTextField
                v-model.number="form.upload_retry.cooldown_minutes"
                label="同任务重试冷却(分钟)"
                type="number"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="12" class="mt-2">
              <VTextField
                v-model="form.upload_retry.attempts_dir"
                label="MediaVault 115 尝试锁目录"
                placeholder="/opt/config/offline115-attempts"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
            <VCol cols="12" class="mt-2">
              <VTextarea
                v-model="form.upload_retry.skip_keywords_regex"
                label="跳过自动重试的错误信息正则（命中则标为需人工核对）"
                rows="2"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VCol>
          </VRow>

          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.upload_retry.notify_on_retry"
              label="自动重试成功时发送通知"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.notify_on_manual_required"
              label="需人工核对失败项首次告警"
              color="primary"
              hide-details
              density="compact"
            />
          </div>
        </div>
      </div>

      <!-- Tab 3: 联动与整理历史 -->
      <div v-else-if="activeTab === 'hooks'" class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">MoviePilot 原生「整理历史」路径联动</div>
          <div class="mv-cfg__section-desc">
            在 MoviePilot 整理历史列表直接显示每条记录对应的 `[STRM]` 与 `[云盘]` 路径胶囊并支持一键复制。
          </div>
          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.history_bridge.enabled"
              label="启用整理历史 STRM / 云盘路径展示"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.history_bridge.query_mv_fallback"
              label="规则未命中时按 MediaVault 索引短缓存反查"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.history_bridge.enabled"
            />
          </div>
        </div>

        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">媒体入库事件联动（TransferComplete 防抖聚合）</div>
          <div class="mv-cfg__section-desc">
            若 MediaVault 目录监控已开启实时模式（realtime），无需勾选“触发目录监控增量同步”；开启时插件也会自动跳过实时监控规则，仅按命中的非实时规则索引精确同步，避免与写入稳定期冲突导致重复整理。
          </div>
          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.transfer_hooks.enabled"
              label="启用入库联动"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.transfer_hooks.trigger_monitor_sync"
              label="触发目录监控增量同步"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.transfer_hooks.trigger_strm_generate"
              label="按映射目录触发增量 STRM"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.transfer_hooks.strm_overwrite"
              label="覆盖已有 STRM"
              color="warning"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.transfer_hooks.trigger_scrape"
              label="触发目录刮削"
              color="primary"
              hide-details
              density="compact"
            />
          </div>
        </div>

        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">删片 / 洗版清理联动（HistoryDeleted）</div>
          <div class="mv-cfg__section-desc">默认仅触发安全扫描，扫描结果可在「STRM 体检与清理」页核对后再决定是否清理。</div>
          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.delete_hooks.enabled"
              label="启用删片联动"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.delete_hooks.trigger_cleanup_scan"
              label="触发失效 STRM 清理扫描"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.delete_hooks.trigger_orphan_scan"
              label="触发网盘孤立索引扫描"
              color="primary"
              hide-details
              density="compact"
            />
          </div>
        </div>
      </div>

      <!-- Tab 4: Emby 与分享 -->
      <div v-else class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">Emby 增强后处理（入库聚合后自动触发）</div>
          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.emby_hooks.enabled"
              label="启用 Emby 后处理联动"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.emby_hooks.run_mediainfo"
              label="提取缺失 MediaInfo"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.emby_hooks.run_thumbnail"
              label="生成缺失缩略图"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.emby_hooks.run_intro_skip"
              label="检测缺失片头片尾"
              color="primary"
              hide-details
              density="compact"
            />
          </div>
        </div>

        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">115 分享链直连转存</div>
          <div class="mv-switch-grid mt-3">
            <VSwitch
              v-model="form.share_transfer.enabled"
              label="启用分享链转存"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.share_transfer.listen_user_message"
              label="监听 MP 消息通道自动转存 115 分享链接"
              color="primary"
              hide-details
              density="compact"
            />
          </div>
          <VRow dense class="mt-3">
            <VCol cols="12" md="8">
              <VTextField
                v-model="form.share_transfer.default_target_path"
                label="默认转存网盘目录（留空使用 MediaVault 默认路径）"
                placeholder="/media/Inbox"
                variant="outlined"
                density="compact"
                hide-details="auto"
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="选择 115 网盘目录"
                    @click.stop="
                      openPicker(
                        'cloud',
                        form.share_transfer.default_target_path || '/',
                        form.default_storage,
                        '选择默认转存 115 目录',
                        res => {
                          form.share_transfer.default_target_path = res.path
                        },
                      )
                    "
                  />
                </template>
              </VTextField>
            </VCol>
          </VRow>
        </div>
      </div>

      <div class="mv-cfg__footer">
        <VBtn v-if="!embedded" size="small" variant="text" @click="emit('close')">取消</VBtn>
        <VBtn size="small" color="primary" variant="flat" prepend-icon="mdi-check" class="px-4" @click="submit">
          保存配置
        </VBtn>
      </div>
    </div>

    <MvDirPickerDialog
      v-model="picker.open"
      :api="props.api"
      :plugin-id="props.pluginId"
      :mode="picker.mode"
      :initial-path="picker.path"
      :initial-storage="picker.storage"
      :drives="props.drives"
      :title="picker.title"
      @select="handlePicked"
    />
  </div>
</template>

<style scoped>
.mv-cfg {
  display: flex;
  flex-direction: column;
}

.mv-cfg__inner {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.mv-cfg--standalone .mv-cfg__inner {
  padding: 16px 20px calc(18px + env(safe-area-inset-bottom, 0px));
}

.mv-cfg__standalone-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-cfg__icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: rgba(var(--v-theme-primary), 0.11);
  color: rgb(var(--v-theme-primary));
}

.mv-cfg__tabs {
  display: inline-flex;
  flex-wrap: nowrap;
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background: var(--mp-tab-groove-bg, rgba(var(--v-theme-on-surface), 0.04));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  align-self: flex-start;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}

.mv-cfg__tabs::-webkit-scrollbar {
  display: none;
}

.mv-cfg__tab {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.66);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.mv-cfg__tab:hover:not(.is-active) {
  color: rgba(var(--v-theme-on-surface), 0.92);
}

.mv-cfg__tab.is-active {
  border-color: var(--mp-tab-active-border, rgba(var(--v-theme-on-surface), 0.08));
  background: var(--mp-tab-active-bg, rgb(var(--v-theme-surface)));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: var(--mp-tab-active-shadow, 0 1px 2px rgba(0, 0, 0, 0.08));
  font-weight: 600;
}

.mv-cfg__panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mv-cfg__section {
  padding: 14px 16px;
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-cfg__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}

.mv-cfg__section-title {
  font-size: 13.5px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.mv-cfg__section-desc {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.mv-switch-grid {
  display: grid;
  align-items: center;
  gap: 6px 14px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
}

.mv-cfg__test-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.mv-cfg__test-msg {
  font-size: 12.5px;
}

.mv-cfg__map-row {
  padding: 10px;
  border-radius: 8px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
  margin-top: 8px;
}

.mv-cfg__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 6px;
}

@media (max-width: 640px) {
  .mv-cfg__tabs {
    width: 100%;
  }

  .mv-cfg--standalone .mv-cfg__inner {
    padding: 12px 14px calc(16px + env(safe-area-inset-bottom, 0px));
  }
}
</style>
