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
  share_transfer: {
    enabled: boolean
    listen_user_message: boolean
    default_target_path: string
    trigger_strm_after: boolean
  }
  offline_download: {
    enabled: boolean
    listen_user_message: boolean
    default_storage: string
    default_target_path: string
    delete_after_upload: boolean
    watch_completion: boolean
    watch_external_tasks: boolean
    notify_on_complete: boolean
    trigger_strm_after: boolean
    trigger_scrape_after: boolean
    trigger_neo_transfer: boolean
    neo_transfer_engine: 'auto' | 'mv_cloud' | 'neo_storage'
    neo_transfer_storage: string
    neo_transfer_target_path: string
    neo_transfer_type: 'move' | 'copy'
    neo_transfer_scrape: boolean
    neo_transfer_type_folder: boolean
    neo_transfer_category_folder: boolean
    neo_transfer_cleanup_empty_dir: boolean
    neo_transfer_strm_after: boolean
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
    share_transfer: {
      enabled: true,
      listen_user_message: true,
      default_target_path: '',
      trigger_strm_after: false,
    },
    offline_download: {
      enabled: true,
      listen_user_message: true,
      default_storage: '',
      default_target_path: '',
      delete_after_upload: false,
      watch_completion: true,
      watch_external_tasks: false,
      notify_on_complete: true,
      trigger_strm_after: false,
      trigger_scrape_after: false,
      trigger_neo_transfer: false,
      neo_transfer_engine: 'auto',
      neo_transfer_storage: 'u115',
      neo_transfer_target_path: '',
      neo_transfer_type: 'move',
      neo_transfer_scrape: false,
      neo_transfer_type_folder: true,
      neo_transfer_category_folder: true,
      neo_transfer_cleanup_empty_dir: true,
      neo_transfer_strm_after: true,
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
    share_transfer: { ...base.share_transfer, ...(raw.share_transfer || {}) },
    offline_download: { ...base.offline_download, ...(raw.offline_download || {}) },
  }
}

const form = ref<PluginConfigForm>(mergeInitial(props.initialConfig))
const activeTab = ref<'base' | 'inbox' | 'retry'>('base')
const showInboxAdv = ref(false)
const showRetryAdv = ref(false)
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
      importMsg.msg = added > 0 ? `已导入 ${added} 条 Muvyo 规则` : '当前规则已与 Muvyo 同步'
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
        <span class="font-weight-semibold">Muvyo 联动管家配置</span>
      </div>
      <VBtn icon="mdi-close" size="small" variant="text" @click="emit('close')" />
    </div>

    <div class="mv-cfg__inner">
      <!-- 3 组高内聚分段切换 -->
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
          :aria-selected="activeTab === 'inbox'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'inbox' }"
          @click="activeTab = 'inbox'"
        >
          <VIcon icon="mdi-cloud-download-outline" size="15" />
          离线与转存
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'retry'"
          class="mv-cfg__tab"
          :class="{ 'is-active': activeTab === 'retry' }"
          @click="activeTab = 'retry'"
        >
          <VIcon icon="mdi-shield-check-outline" size="15" />
          上传与风控
        </button>
      </div>

      <!-- Tab 1: 连接与路径 -->
      <div v-if="activeTab === 'base'" class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-switch-grid">
            <VSwitch
              v-model="form.enabled"
              label="启用插件"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.notify"
              label="消息通知"
              color="primary"
              hide-details
              density="compact"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="6">
              <VTextField
                v-model="form.mv_url"
                label="服务地址"
                placeholder="http://192.168.2.110:7811"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="12" md="6">
              <VTextField
                v-model="form.mv_api_key"
                label="API Key"
                type="password"
                placeholder="Muvyo 系统设置的 X-API-Key"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="8" md="8">
              <VTextField
                v-model="form.default_storage"
                label="默认存储"
                placeholder="115-default"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="4" md="4">
              <VTextField
                v-model.number="form.timeout"
                label="超时(秒)"
                type="number"
                variant="outlined"
                density="compact"
                hide-details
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

        <div class="mv-cfg__section mv-cfg__section--divided">
          <div class="mv-cfg__section-title">整理历史路径</div>
          <div class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.history_bridge.enabled"
              label="展示 STRM / 云盘路径"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.history_bridge.query_mv_fallback"
              label="未命中时查索引兜底"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.history_bridge.enabled"
            />
          </div>
        </div>

        <div class="mv-cfg__section mv-cfg__section--divided">
          <div class="mv-cfg__section-head">
            <div class="mv-cfg__section-title">路径映射</div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="mdi-import"
                :loading="importingMappings"
                @click="importMappingsFromMv"
              >
                导入规则
              </VBtn>
              <VBtn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="addMapping">
                新增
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
                  label="MP 前缀"
                  placeholder="/media/link"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </VCol>
              <VCol cols="12" md="3">
                <VTextField
                  v-model="item.mv_cloud_prefix"
                  label="云盘前缀"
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
                      title="选择云盘目录"
                      @click.stop="
                        openPicker('cloud', item.mv_cloud_prefix || '/', item.storage, '选择云盘前缀', res => {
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
                  label="STRM 前缀"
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
                      title="选择本地目录"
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

      <!-- Tab 2: 离线与转存 -->
      <div v-else-if="activeTab === 'inbox'" class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">115 离线下载</div>

          <div class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.offline_download.enabled"
              label="启用离线联动"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.offline_download.listen_user_message"
              label="消息自动离线"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled"
            />
            <VSwitch
              v-model="form.offline_download.watch_completion"
              label="追踪任务完成"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled"
            />
            <VSwitch
              v-model="form.offline_download.watch_external_tasks"
              label="监听外部任务"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled || !form.offline_download.watch_completion"
            />
            <VSwitch
              v-model="form.offline_download.notify_on_complete"
              label="完成 / 失败通知"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled || !form.offline_download.watch_completion"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="8">
              <VTextField
                v-model="form.offline_download.default_target_path"
                label="离线目录"
                placeholder="/BT"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="选择云盘目录"
                    @click.stop="
                      openPicker(
                        'cloud',
                        form.offline_download.default_target_path || '/',
                        form.offline_download.default_storage || form.default_storage,
                        '选择默认离线保存目录',
                        res => {
                          form.offline_download.default_target_path = res.path
                        },
                      )
                    "
                  />
                </template>
              </VTextField>
            </VCol>
            <VCol cols="12" md="4">
              <VTextField
                v-model="form.offline_download.default_storage"
                label="离线存储"
                placeholder="默认跟随全局"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
          </VRow>
        </div>

        <div class="mv-cfg__section mv-cfg__section--divided">
          <div class="mv-cfg__section-title">自动识别整理</div>

          <div class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.offline_download.trigger_neo_transfer"
              label="完成后 NEO 整理"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled || !form.offline_download.watch_completion"
            />
            <VSwitch
              v-model="form.offline_download.neo_transfer_strm_after"
              label="入库后生成 STRM"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.trigger_neo_transfer"
            />
            <VSwitch
              v-model="form.offline_download.neo_transfer_cleanup_empty_dir"
              label="清理空任务目录"
              color="primary"
              hide-details
              density="compact"
              :disabled="
                !form.offline_download.trigger_neo_transfer || form.offline_download.neo_transfer_type !== 'move'
              "
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="5">
              <VTextField
                v-model="form.offline_download.neo_transfer_target_path"
                label="目标库目录"
                placeholder="/media（留空按 MP 自动分类）"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="选择云盘目标目录"
                    @click.stop="
                      openPicker(
                        'cloud',
                        form.offline_download.neo_transfer_target_path || '/',
                        form.offline_download.default_storage || form.default_storage,
                        '选择整理目标目录',
                        res => {
                          form.offline_download.neo_transfer_target_path = res.path
                        },
                      )
                    "
                  />
                </template>
              </VTextField>
            </VCol>
            <VCol cols="7" md="4">
              <VSelect
                v-model="form.offline_download.neo_transfer_engine"
                label="执行通道"
                :items="[
                  { title: '自动（Muvyo 代理）', value: 'auto' },
                  { title: '仅 Muvyo 代理', value: 'mv_cloud' },
                  { title: 'NEO 原生 115', value: 'neo_storage' },
                ]"
                item-title="title"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="5" md="3">
              <VSelect
                v-model="form.offline_download.neo_transfer_type"
                label="整理方式"
                :items="[
                  { title: '云端移动', value: 'move' },
                  { title: '云端复制', value: 'copy' },
                ]"
                item-title="title"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
          </VRow>

          <button type="button" class="mv-cfg__adv-toggle mt-3" @click="showInboxAdv = !showInboxAdv">
            <VIcon :icon="showInboxAdv ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="15" />
            <span>高级整理选项</span>
          </button>

          <div v-if="showInboxAdv" class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.offline_download.neo_transfer_type_folder"
              label="兜底按类型分目录"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.trigger_neo_transfer"
            />
            <VSwitch
              v-model="form.offline_download.neo_transfer_category_folder"
              label="兜底按二级分类"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.offline_download.trigger_neo_transfer"
            />
            <VSwitch
              v-model="form.offline_download.neo_transfer_scrape"
              label="中转刮削（仅原生）"
              color="warning"
              hide-details
              density="compact"
              :disabled="
                !form.offline_download.trigger_neo_transfer || form.offline_download.neo_transfer_engine !== 'neo_storage'
              "
            />
            <VSwitch
              v-model="form.offline_download.trigger_strm_after"
              label="直出 STRM（未整理时）"
              color="primary"
              hide-details
              density="compact"
              :disabled="
                !form.offline_download.enabled ||
                !form.offline_download.watch_completion ||
                form.offline_download.trigger_neo_transfer
              "
            />
            <VSwitch
              v-model="form.offline_download.trigger_scrape_after"
              label="直出刮削（未整理时）"
              color="primary"
              hide-details
              density="compact"
              :disabled="
                !form.offline_download.enabled ||
                !form.offline_download.watch_completion ||
                form.offline_download.trigger_neo_transfer
              "
            />
            <VSwitch
              v-model="form.offline_download.delete_after_upload"
              label="BT 上传后删本地"
              color="warning"
              hide-details
              density="compact"
              :disabled="!form.offline_download.enabled"
            />
          </div>
        </div>

        <div class="mv-cfg__section mv-cfg__section--divided">
          <div class="mv-cfg__section-title">115 分享转存</div>

          <div class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.share_transfer.enabled"
              label="启用分享转存"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.share_transfer.listen_user_message"
              label="消息自动转存"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.share_transfer.enabled"
            />
            <VSwitch
              v-model="form.share_transfer.trigger_strm_after"
              label="转存后出 STRM"
              color="primary"
              hide-details
              density="compact"
              :disabled="!form.share_transfer.enabled"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="8">
              <VTextField
                v-model="form.share_transfer.default_target_path"
                label="默认转存目录"
                placeholder="/Share"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="选择云盘目录"
                    @click.stop="
                      openPicker(
                        'cloud',
                        form.share_transfer.default_target_path || '/',
                        form.default_storage,
                        '选择默认转存目录',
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

      <!-- Tab 3: 上传与风控 -->
      <div v-else class="mv-cfg__panel">
        <div class="mv-cfg__section">
          <div class="mv-cfg__section-title">上传重试与护盾</div>

          <div class="mv-switch-grid mt-2">
            <VSwitch
              v-model="form.upload_retry.enabled"
              label="定时巡检重试"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.pause_on_cloud_guard"
              label="风控熔断暂停"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.clear_attempts_before_retry"
              label="自动清尝试锁"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.notify_on_retry"
              label="重试成功通知"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.notify_on_manual_required"
              label="人工核对告警"
              color="primary"
              hide-details
              density="compact"
            />
            <VSwitch
              v-model="form.upload_retry.force_retry"
              label="常规强制重传"
              color="warning"
              hide-details
              density="compact"
            />
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="4">
              <VTextField
                v-model="form.upload_retry.cron"
                label="巡检 Cron"
                placeholder="*/15 * * * *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="6" md="4">
              <VTextField
                v-model.number="form.upload_retry.max_retries"
                label="最大重试次数"
                type="number"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="6" md="4">
              <VTextField
                v-model.number="form.upload_retry.cooldown_minutes"
                label="冷却间隔(分)"
                type="number"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
          </VRow>

          <button type="button" class="mv-cfg__adv-toggle mt-3" @click="showRetryAdv = !showRetryAdv">
            <VIcon :icon="showRetryAdv ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="15" />
            <span>高级重试规则</span>
          </button>

          <VRow v-if="showRetryAdv" dense class="mt-2">
            <VCol cols="12">
              <VTextField
                v-model="form.upload_retry.attempts_dir"
                label="尝试锁目录"
                placeholder="/opt/config/offline115-attempts"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="12" class="mt-2">
              <VTextarea
                v-model="form.upload_retry.skip_keywords_regex"
                label="跳过重试正则"
                placeholder="风控|空间不足|capacity|quota"
                rows="2"
                variant="outlined"
                density="compact"
                hide-details
              />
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
  gap: 18px;
}

/* 弹窗内部脱套娃：采用留白 + 1px 发丝线分区，不套实线卡片框 */
.mv-cfg__section {
  padding: 2px 0;
}

.mv-cfg__section--divided {
  padding-top: 16px;
  border-top: 1px solid var(--mp-hairline, rgba(var(--v-theme-on-surface), 0.08));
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

/* L2 无框凹槽浅底 */
.mv-switch-grid {
  display: grid;
  align-items: center;
  gap: 4px 12px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.032));
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
}

.mv-cfg__adv-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px 4px 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.14s ease, background-color 0.14s ease;
}

.mv-cfg__adv-toggle:hover {
  color: rgb(var(--v-theme-on-surface));
  background: rgba(var(--v-theme-on-surface), 0.05);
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
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.032));
  margin-top: 8px;
}

.mv-cfg__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--mp-hairline, rgba(var(--v-theme-on-surface), 0.08));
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
