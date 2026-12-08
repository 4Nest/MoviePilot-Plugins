<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  type DriveInstance,
  type OfflineQuota,
  type OfflineRouteDrive,
  type OfflineTaskItem,
  type QuickPathPair,
  type ShareBrowseItem,
  formatBytes,
  formatNumber,
  formatSpeed,
  formatTimeShort,
} from '../types'

const props = defineProps<{
  api: Record<string, any>
  pluginId: string
  config: Record<string, any>
  drives: DriveInstance[]
  pathPairs: QuickPathPair[]
  guardAtRisk: boolean
}>()

const emit = defineEmits<{
  (e: 'notify', text: string, color?: 'success' | 'error' | 'warning' | 'info'): void
  (
    e: 'pick-dir',
    payload: {
      mode: 'cloud' | 'local'
      path: string
      storage: string
      title: string
      onPicked: (res: { path: string; storage?: string }) => void
    },
  ): void
  (e: 'trigger-strm', payload: { source_dir: string; storage: string }): void
  (e: 'updated'): void
}>()

type InboxMode = 'offline' | 'share'
type TaskFilter = 'all' | 'active' | 'finished' | 'failed'

const subMode = ref<InboxMode>('offline')

// ── 离线下载状态 ─────────────────────────────────────────────────────────────
const offlineLoading = ref(false)
const offlineSubmitting = ref(false)
const offlineBusy = ref('')
const offlineStorage = ref('')
const offlineRoute = ref('native')
const offlineDriveType = ref('115')
const routeDrives = ref<OfflineRouteDrive[]>([])
const shareDrives = ref<OfflineRouteDrive[]>([])
const btDownloader = ref<Record<string, any>>({})
const quota = ref<OfflineQuota>({})
const tasks = ref<OfflineTaskItem[]>([])
const taskTotal = ref(0)
const taskPage = ref(1)
const taskPageCount = ref(1)
const taskFilter = ref<TaskFilter>('all')
const offlineErrors = ref<string[]>([])

const offlineForm = reactive({
  urls: '',
  wp_path: '',
  delete_after_upload: false,
})

const deleteDialog = reactive({
  open: false,
  task: null as OfflineTaskItem | null,
  delSource: false,
  loading: false,
})

const clearDialog = reactive({
  open: false,
  flag: 0,
  loading: false,
})

// ── 分享转存状态 ─────────────────────────────────────────────────────────────
const shareRecords = ref<any[]>([])
const shareLoading = ref(false)
const shareForm = reactive({
  share_url: '',
  receive_code: '',
  storage: '',
  target_path: '',
  trigger_strm_after: false,
  parsing: false,
  browsing: false,
  receiving: false,
  parsed: null as Record<string, any> | null,
  browseItems: [] as ShareBrowseItem[],
  selectedFileIds: [] as string[],
})

// ── 派生计算 ─────────────────────────────────────────────────────────────────

const isBtRoute = computed(() => offlineRoute.value === 'bt')
const isPan123 = computed(() => offlineDriveType.value === '123pan' && !isBtRoute.value)
const neoTransferTargetPath = computed(() => String(props.config?.offline_download?.neo_transfer_target_path || '').trim())
const neoTransferEngine = computed(() => String(props.config?.offline_download?.neo_transfer_engine || 'auto'))
const neoTransferAutoEnabled = computed(() => Boolean(props.config?.offline_download?.trigger_neo_transfer))
const neoTransferTargetLabel = computed(() => neoTransferTargetPath.value || '/media (按 MP 分类自动映射)')
const transferringHash = ref('')

const storageOptions = computed(() => {
  if (routeDrives.value.length) {
    return routeDrives.value.map(d => ({
      title: `${d.name || d.slug}${d.route === 'bt' ? ' (BT)' : ''}`,
      value: d.slug,
    }))
  }
  if (props.drives.length) {
    return props.drives.map(d => ({ title: d.name || d.slug, value: d.slug }))
  }
  const fallback = props.config?.default_storage || '115-default'
  return [{ title: fallback, value: fallback }]
})

const shareStorageOptions = computed(() => {
  const list = shareDrives.value.filter(d => d.share_receive !== false)
  if (list.length) {
    return list.map(d => ({ title: d.name || d.slug, value: d.slug }))
  }
  return storageOptions.value
})

// 实时统计用户输入中识别出的链接类型
const detectedLinks = computed(() => {
  const raw = offlineForm.urls || ''
  const magnets = raw.match(/magnet:\?xt=urn:btih:[A-Za-z0-9]{32,40}[^\s"'<>，。；]*/gi) || []
  const ed2ks = raw.match(/ed2k:\/\/\|file\|[^\s"'<>]+/gi) || []
  const shares = raw.match(/https?:\/\/(?:115\.com|115cdn\.com|anxia\.com)\/s\/[A-Za-z0-9]+(?:\?[^\s，。,;；]*)?/gi) || []
  const allHttp = raw.match(/(?:https?|ftp|thunder):\/\/[^\s"'<>，。；]+/gi) || []
  const direct = allHttp.filter(
    u => !/^https?:\/\/(?:115\.com|115cdn\.com|anxia\.com)\/s\//i.test(u),
  )
  const total = new Set([...magnets.map(s => s.toLowerCase()), ...ed2ks, ...direct]).size
  return {
    total,
    magnet: new Set(magnets.map(s => s.toLowerCase())).size,
    ed2k: new Set(ed2ks).size,
    direct: new Set(direct).size,
    shareUrl: shares[0] || '',
  }
})

const clearFlagOptions = computed(() => {
  if (isPan123.value || isBtRoute.value) {
    return [
      { title: '已完成 / 已失败', value: 0 },
      { title: '全部任务', value: 1 },
    ]
  }
  return [
    { title: '已完成', value: 0 },
    { title: '已失败', value: 2 },
    { title: '进行中', value: 3 },
    { title: '全部任务', value: 1 },
    { title: '已完成 + 删源文件', value: 4 },
    { title: '全部任务 + 删源文件', value: 5 },
  ]
})

const taskCounts = computed(() => {
  let active = 0
  let finished = 0
  let failed = 0
  for (const t of tasks.value) {
    if (isTaskFinished(t)) finished += 1
    else if (isTaskFailed(t)) failed += 1
    else active += 1
  }
  return { total: tasks.value.length, active, finished, failed }
})

const filteredTasks = computed(() => {
  if (taskFilter.value === 'all') return tasks.value
  return tasks.value.filter(t => {
    if (taskFilter.value === 'finished') return isTaskFinished(t)
    if (taskFilter.value === 'failed') return isTaskFailed(t)
    return !isTaskFinished(t) && !isTaskFailed(t)
  })
})

const quotaRemainPercent = computed(() => {
  const total = Number(quota.value?.count || 0)
  const surplus = Number(quota.value?.surplus ?? 0)
  if (total <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((surplus / total) * 100)))
})

const quotaBarColor = computed(() => {
  if (quotaRemainPercent.value <= 10) return 'error'
  if (quotaRemainPercent.value <= 25) return 'warning'
  return 'primary'
})

const quickCloudDirs = computed(() => {
  const dirs: Array<{ name: string; path: string; storage?: string }> = []
  const seen = new Set<string>()
  const odPath = String(props.config?.offline_download?.default_target_path || '').trim()
  if (odPath) {
    seen.add(odPath)
    dirs.push({ name: '默认离线', path: odPath, storage: offlineStorage.value })
  }
  for (const p of props.pathPairs) {
    const dir = String(p.source_dir || '').trim()
    if (!dir || seen.has(dir)) continue
    seen.add(dir)
    dirs.push({ name: p.name, path: dir, storage: p.storage })
  }
  return dirs.slice(0, 6)
})

function isTaskFinished(task: OfflineTaskItem): boolean {
  const ds = String(task.display_status || '').toLowerCase()
  return task.status === 2 || ds === 'finished' || ds === 'completed' || ds === 'done'
}

function isTaskFailed(task: OfflineTaskItem): boolean {
  const ds = String(task.display_status || '').toLowerCase()
  return task.status === -1 || ds === 'failed' || ds === 'error'
}

function taskStatusMeta(task: OfflineTaskItem): { label: string; color: string } {
  if (isTaskFinished(task)) return { label: task.status_text || '已完成', color: 'success' }
  if (isTaskFailed(task)) return { label: task.status_text || '失败', color: 'error' }
  if (task.status === 1) return { label: task.status_text || '下载中', color: 'info' }
  return { label: task.status_text || '分配中', color: 'warning' }
}

function taskPercent(task: OfflineTaskItem): number {
  const raw = Number(task.display_percent ?? task.percentDone ?? 0)
  if (!Number.isFinite(raw)) return 0
  return Math.max(0, Math.min(100, Math.round(raw * 10) / 10))
}

function browseItemId(item: ShareBrowseItem): string {
  return String(item.fid || item.cid || item.id || '')
}

function browseItemName(item: ShareBrowseItem): string {
  return String(item.n || item.name || item.file_name || '-')
}

// ── 实时轮询（仅存在进行中离线任务时开启） ────────────────────────────────────
let pollTimer: ReturnType<typeof setInterval> | null = null

function syncOfflinePolling() {
  const hasActive = taskCounts.value.active > 0 && subMode.value === 'offline'
  if (hasActive && !pollTimer) {
    pollTimer = setInterval(() => {
      loadOfflineOverview(true)
    }, 5000)
  } else if (!hasActive && pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

watch(
  () => [taskCounts.value.active, subMode.value],
  () => syncOfflinePolling(),
)

// ── 数据加载 ─────────────────────────────────────────────────────────────────

async function loadOfflineOverview(silent = false) {
  if (!props.api?.get) return
  if (!silent) offlineLoading.value = true
  try {
    const query = new URLSearchParams({ page: String(taskPage.value) })
    if (offlineStorage.value) query.set('storage', offlineStorage.value)
    const res: any = await props.api.get(`plugin/${props.pluginId}/offline/overview?${query.toString()}`)
    if (res?.success && res.data) {
      const d = res.data
      if (!offlineStorage.value && d.storage) offlineStorage.value = d.storage
      offlineRoute.value = d.route || 'native'
      offlineDriveType.value = d.drive_type || '115'
      routeDrives.value = Array.isArray(d.routes) ? d.routes : []
      shareDrives.value = Array.isArray(d.share_drives) ? d.share_drives : []
      btDownloader.value = d.bt_downloader || {}
      quota.value = d.quota || {}
      tasks.value = Array.isArray(d.tasks) ? d.tasks : []
      taskTotal.value = Number(d.total || tasks.value.length || 0)
      taskPage.value = Number(d.page || 1)
      taskPageCount.value = Math.max(1, Number(d.page_count || 1))
      offlineErrors.value = Array.isArray(d.errors) ? d.errors : []
      if (!offlineForm.wp_path && d.default_path) {
        offlineForm.wp_path = d.default_path
      }
      if (!shareForm.storage) {
        shareForm.storage = props.config?.default_storage || d.storage || '115-default'
      }
      syncOfflinePolling()
    } else if (!silent && res?.message) {
      emit('notify', res.message, 'warning')
    }
  } catch (err: any) {
    if (!silent) emit('notify', err?.message || '加载离线下载数据失败', 'error')
  } finally {
    if (!silent) offlineLoading.value = false
  }
}

async function loadShareRecords(silent = false) {
  if (!props.api?.get) return
  if (!silent) shareLoading.value = true
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/share/records`)
    if (res?.success && res.data) {
      shareRecords.value = res.data.items || res.data.records || []
    }
  } catch {
    // 忽略次要记录加载失败
  } finally {
    if (!silent) shareLoading.value = false
  }
}

function handleStorageSwitch(slug: string) {
  offlineStorage.value = slug
  taskPage.value = 1
  loadOfflineOverview(false)
}

function changePage(next: number) {
  if (next < 1 || next > taskPageCount.value || next === taskPage.value) return
  taskPage.value = next
  loadOfflineOverview(false)
}

// ── 离线下载操作 ─────────────────────────────────────────────────────────────

async function submitOffline() {
  if (!offlineForm.urls.trim()) {
    emit('notify', '请先粘贴磁力、电驴或直链下载地址', 'warning')
    return
  }
  offlineSubmitting.value = true
  try {
    const payload: Record<string, any> = {
      urls: offlineForm.urls.trim(),
      wp_path: offlineForm.wp_path.trim(),
      storage: offlineStorage.value,
    }
    if (isBtRoute.value) {
      payload.delete_after_upload = offlineForm.delete_after_upload
    }
    const res: any = await props.api.post(`plugin/${props.pluginId}/offline/add`, payload)
    if (res?.success) {
      emit('notify', res.message || '离线下载任务已提交', 'success')
      offlineForm.urls = ''
      taskPage.value = 1
      await loadOfflineOverview(true)
      emit('updated')
    } else {
      emit('notify', res?.message || '提交离线下载失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '提交离线下载异常', 'error')
  } finally {
    offlineSubmitting.value = false
  }
}

function switchToShareWithLink() {
  if (detectedLinks.value.shareUrl) {
    shareForm.share_url = detectedLinks.value.shareUrl
    offlineForm.urls = ''
  }
  subMode.value = 'share'
}

function openDeleteTask(task: OfflineTaskItem) {
  deleteDialog.task = task
  deleteDialog.delSource = String(task.info_hash || '').startsWith('bt:')
  deleteDialog.open = true
}

async function triggerNeoTransfer(task: OfflineTaskItem) {
  if (!props.api?.post) return
  if (neoTransferEngine.value === 'neo_storage' && !neoTransferTargetPath.value) {
    emit('notify', 'NEO 原生存储模式需先在插件配置中填写整理输出目录', 'warning')
    return
  }
  const key = task.info_hash || task.name || ''
  transferringHash.value = key
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/offline/transfer`, {
      info_hash: task.info_hash,
      name: task.name || '',
      file_id: task.file_id || '',
      pick_code: task.pick_code || '',
      del_path: task.del_path || '',
      wp_path: offlineForm.wp_path.trim(),
      storage: offlineStorage.value,
      target_path: neoTransferTargetPath.value,
    })
    if (res?.success) {
      emit('notify', res.message || `已触发 NEO 云端整理至 ${neoTransferTargetLabel.value}`, 'success')
      emit('updated')
    } else {
      emit('notify', res?.message || 'NEO 云端整理失败', 'warning')
    }
  } catch (err: any) {
    emit('notify', err?.message || '触发 NEO 云端整理异常', 'error')
  } finally {
    transferringHash.value = ''
  }
}

async function confirmDeleteTask() {
  if (!deleteDialog.task) return
  deleteDialog.loading = true
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/offline/delete`, {
      info_hash: deleteDialog.task.info_hash,
      del_source_file: deleteDialog.delSource,
      storage: offlineStorage.value,
    })
    if (res?.success) {
      emit('notify', res.message || '已删除离线任务', 'success')
      deleteDialog.open = false
      await loadOfflineOverview(true)
      emit('updated')
    } else {
      emit('notify', res?.message || '删除失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '删除请求异常', 'error')
  } finally {
    deleteDialog.loading = false
  }
}

async function confirmClearTasks() {
  clearDialog.loading = true
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/offline/clear`, {
      flag: clearDialog.flag,
      storage: offlineStorage.value,
    })
    if (res?.success) {
      emit('notify', res.message || '离线任务已清理', 'success')
      clearDialog.open = false
      taskPage.value = 1
      await loadOfflineOverview(true)
      emit('updated')
    } else {
      emit('notify', res?.message || '清理失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '清理请求异常', 'error')
  } finally {
    clearDialog.loading = false
  }
}

async function copyText(text?: string) {
  const val = String(text || '').trim()
  if (!val) return
  try {
    await navigator.clipboard.writeText(val)
    emit('notify', '链接已复制', 'success')
  } catch {
    emit('notify', '复制失败，请手动复制', 'warning')
  }
}

function triggerStrmForPath(cloudPath?: string, storage?: string) {
  const dir = String(cloudPath || offlineForm.wp_path || '').trim()
  if (!dir) {
    emit('notify', '请先指定目标云盘目录后再生成 STRM', 'warning')
    return
  }
  emit('trigger-strm', {
    source_dir: dir,
    storage: storage || offlineStorage.value || props.config?.default_storage || '115-default',
  })
}

// ── 分享转存操作 ─────────────────────────────────────────────────────────────

async function parseAndBrowseShare() {
  if (!shareForm.share_url.trim()) {
    emit('notify', '请输入 115 分享链接', 'warning')
    return
  }
  shareForm.parsing = true
  shareForm.parsed = null
  shareForm.browseItems = []
  shareForm.selectedFileIds = []
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/share/parse`, {
      share_url: shareForm.share_url.trim(),
    })
    if (res?.success && res.data) {
      shareForm.parsed = res.data
      if (res.data.receive_code && !shareForm.receive_code) {
        shareForm.receive_code = String(res.data.receive_code)
      }
      emit('notify', '分享链接解析成功', 'success')
      // 若返回了 share_code，自动尝试拉取文件预览列表
      const shareCode = String(res.data.share_code || '').trim()
      if (shareCode) {
        shareForm.browsing = true
        try {
          const bRes: any = await props.api.post(`plugin/${props.pluginId}/share/browse`, {
            share_code: shareCode,
            receive_code: shareForm.receive_code.trim(),
            storage: shareForm.storage || props.config?.default_storage || '115-default',
          })
          if (bRes?.success && Array.isArray(bRes.data?.items)) {
            shareForm.browseItems = bRes.data.items
          }
        } catch {
          // 忽略浏览预览失败，不影响整链直接转存
        } finally {
          shareForm.browsing = false
        }
      }
    } else {
      emit('notify', res?.message || '解析失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '解析请求异常', 'error')
  } finally {
    shareForm.parsing = false
  }
}

function toggleBrowseSelect(fid: string) {
  if (!fid) return
  if (shareForm.selectedFileIds.includes(fid)) {
    shareForm.selectedFileIds = shareForm.selectedFileIds.filter(x => x !== fid)
  } else {
    shareForm.selectedFileIds = [...shareForm.selectedFileIds, fid]
  }
}

async function receiveShare() {
  if (!shareForm.share_url.trim() && !shareForm.parsed?.share_code) {
    emit('notify', '请输入 115 分享链接', 'warning')
    return
  }
  shareForm.receiving = true
  try {
    const payload: Record<string, any> = {
      share_url: shareForm.share_url.trim(),
      share_code: String(shareForm.parsed?.share_code || '').trim(),
      receive_code: shareForm.receive_code.trim(),
      target_path: shareForm.target_path.trim(),
      storage: shareForm.storage || props.config?.default_storage || '115-default',
      trigger_strm_after: shareForm.trigger_strm_after,
    }
    if (shareForm.selectedFileIds.length > 0) {
      payload.file_ids = shareForm.selectedFileIds
    }
    const res: any = await props.api.post(`plugin/${props.pluginId}/share/receive`, payload)
    if (res?.success) {
      emit('notify', res.message || '已提交转存', 'success')
      shareForm.share_url = ''
      shareForm.receive_code = ''
      shareForm.parsed = null
      shareForm.browseItems = []
      shareForm.selectedFileIds = []
      await loadShareRecords(true)
      emit('updated')
    } else {
      emit('notify', res?.message || '转存失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '转存请求异常', 'error')
  } finally {
    shareForm.receiving = false
  }
}

async function deleteShareRecord(rec: any) {
  if (!rec?.id) return
  offlineBusy.value = `share_del_${rec.id}`
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/share/record/delete`, { id: rec.id })
    if (res?.success) {
      emit('notify', '已删除转存记录', 'success')
      await loadShareRecords(true)
    } else {
      emit('notify', res?.message || '删除失败', 'error')
    }
  } catch (err: any) {
    emit('notify', err?.message || '删除请求异常', 'error')
  } finally {
    offlineBusy.value = ''
  }
}

watch(
  () => props.config,
  cfg => {
    if (!offlineStorage.value) {
      offlineStorage.value = cfg?.offline_download?.default_storage || cfg?.default_storage || '115-default'
    }
    if (!offlineForm.wp_path && cfg?.offline_download?.default_target_path) {
      offlineForm.wp_path = cfg.offline_download.default_target_path
    }
    offlineForm.delete_after_upload = Boolean(cfg?.offline_download?.delete_after_upload)
    if (!shareForm.target_path && cfg?.share_transfer?.default_target_path) {
      shareForm.target_path = cfg.share_transfer.default_target_path
    }
    if (!shareForm.storage) {
      shareForm.storage = cfg?.default_storage || '115-default'
    }
    shareForm.trigger_strm_after = Boolean(cfg?.share_transfer?.trigger_strm_after)
  },
  { immediate: true, deep: true },
)

watch(subMode, mode => {
  if (mode === 'share') {
    loadShareRecords(true)
  } else {
    loadOfflineOverview(true)
  }
})

defineExpose({
  refresh: () => Promise.all([loadOfflineOverview(true), loadShareRecords(true)]),
  setMode: (mode: InboxMode) => {
    subMode.value = mode
  },
})

onMounted(() => {
  loadOfflineOverview(false)
  loadShareRecords(true)
})

onBeforeUnmount(() => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})
</script>

<template>
  <div class="inbox-wrap">
    <!-- 顶部无框二级切换 + 配额条 -->
    <div class="inbox-topbar mb-3">
      <div class="inbox-seg" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="subMode === 'offline'"
          class="inbox-seg__btn"
          :class="{ 'is-active': subMode === 'offline' }"
          @click="subMode = 'offline'"
        >
          <VIcon icon="mdi-cloud-download-outline" size="15" />
          离线下载
          <span v-if="taskCounts.active" class="inbox-seg__badge">{{ taskCounts.active }}</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="subMode === 'share'"
          class="inbox-seg__btn"
          :class="{ 'is-active': subMode === 'share' }"
          @click="subMode = 'share'"
        >
          <VIcon icon="mdi-share-variant" size="15" />
          分享转存
        </button>
      </div>

      <div class="inbox-quota-strip">
        <template v-if="subMode === 'offline' && !isBtRoute && quota.count">
          <span class="inbox-quota-label">115 离线余量</span>
          <strong class="mv-tabular">{{ formatNumber(quota.surplus) }} / {{ formatNumber(quota.count) }}</strong>
          <VProgressLinear
            :model-value="quotaRemainPercent"
            :color="quotaBarColor"
            height="4"
            rounded
            style="width: 72px"
          />
          <span v-if="quota.max_size" class="text-caption text-medium-emphasis mv-tabular">
            单任务 ≤ {{ quota.max_size }} GB
          </span>
        </template>
        <template v-else-if="subMode === 'offline' && isBtRoute">
          <VChip size="x-small" variant="tonal" :color="btDownloader.ready ? 'info' : 'warning'">
            BT 桥接：{{ btDownloader.ready ? '就绪' : '未就绪' }}
          </VChip>
        </template>
        <VChip v-if="guardAtRisk" size="x-small" variant="tonal" color="error">
          <VIcon icon="mdi-shield-alert-outline" size="12" class="mr-1" />
          CloudGuard 风控中
        </VChip>
      </div>
    </div>

    <!-- ══════════════ 子视图 A：离线下载 ══════════════ -->
    <template v-if="subMode === 'offline'">
      <!-- L1 卡片 1：提交离线任务 -->
      <div class="mv-card mb-3">
        <div class="inbox-head">
          <div>
            <div class="mv-section-title">提交离线下载任务</div>
            <div class="mv-subtitle">
              {{ isBtRoute ? '支持磁力链接，由 MediaVault BT 下载后自动上传云盘' : '支持磁力、电驴、HTTP/FTP，可直接粘贴整段资源帖' }}
            </div>
          </div>
          <div class="d-flex align-center ga-2">
            <VSelect
              v-if="storageOptions.length > 1"
              :model-value="offlineStorage"
              :items="storageOptions"
              item-title="title"
              item-value="value"
              density="compact"
              variant="outlined"
              hide-details
              style="min-width: 150px"
              @update:model-value="handleStorageSwitch"
            />
            <VChip v-else size="x-small" variant="tonal" color="primary">
              {{ storageOptions[0]?.title || offlineStorage }}
            </VChip>
          </div>
        </div>

        <VTextarea
          v-model="offlineForm.urls"
          class="mt-3 inbox-textarea"
          rows="3"
          variant="outlined"
          density="compact"
          hide-details
          :placeholder="
            isBtRoute
              ? '粘贴磁力链接，每行一条：magnet:?xt=urn:btih:...'
              : '粘贴 magnet:? / ed2k:// / http(s):// 链接（每行一条或直接粘贴整段介绍文本）'
          "
        />

        <div v-if="neoTransferAutoEnabled" class="inbox-detect-bar mt-2">
          <span class="text-caption text-medium-emphasis d-flex align-center ga-1">
            <VIcon icon="mdi-folder-move-outline" size="14" color="primary" />
            自动联动：离线完成 → NEO 115 识别整理至
            <strong class="text-primary mv-mono">{{ neoTransferTargetLabel }}</strong>
            → 自动生成 STRM
          </span>
        </div>

        <!-- 实时识别提示条（无框） -->
        <div v-if="detectedLinks.total > 0 || detectedLinks.shareUrl" class="inbox-detect-bar mt-2">
          <span v-if="detectedLinks.total > 0" class="text-caption text-medium-emphasis mv-tabular">
            已识别 <strong class="text-primary">{{ detectedLinks.total }}</strong> 条离线链接
            <template v-if="detectedLinks.magnet"> · 磁力 {{ detectedLinks.magnet }}</template>
            <template v-if="detectedLinks.ed2k"> · 电驴 {{ detectedLinks.ed2k }}</template>
            <template v-if="detectedLinks.direct"> · 直链 {{ detectedLinks.direct }}</template>
          </span>
          <div v-if="detectedLinks.shareUrl" class="d-flex align-center ga-2">
            <span class="text-caption text-warning">检测到 115 分享链接，应使用分享转存</span>
            <VBtn size="x-small" variant="tonal" color="warning" @click="switchToShareWithLink">
              转到分享转存
            </VBtn>
          </div>
        </div>

        <!-- 保存目录 + 快捷目录 + 操作按钮 -->
        <VRow dense class="mt-3 align-center">
          <VCol cols="12" md="7">
            <VTextField
              v-model="offlineForm.wp_path"
              label="保存到云盘目录（留空使用 MediaVault 默认离线路径）"
              placeholder="/media/Inbox"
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
                    emit('pick-dir', {
                      mode: 'cloud',
                      path: offlineForm.wp_path || '/',
                      storage: offlineStorage || config.default_storage || '115-default',
                      title: '选择离线下载保存目录',
                      onPicked: res => {
                        offlineForm.wp_path = res.path
                        if (res.storage && res.storage !== offlineStorage) {
                          offlineStorage = res.storage
                        }
                      },
                    })
                  "
                />
              </template>
            </VTextField>
            <div v-if="quickCloudDirs.length" class="inbox-dir-pills mt-2">
              <span class="text-caption text-medium-emphasis mr-1">快捷目录:</span>
              <button
                v-for="dir in quickCloudDirs"
                :key="dir.path"
                type="button"
                class="inbox-dir-pill"
                :class="{ 'is-active': offlineForm.wp_path === dir.path }"
                @click="offlineForm.wp_path = dir.path"
              >
                <VIcon icon="mdi-folder-outline" size="13" />
                <span>{{ dir.name }}</span>
              </button>
            </div>
          </VCol>
          <VCol cols="12" md="5" class="d-flex align-center justify-end flex-wrap ga-2 align-self-start">
            <VSwitch
              v-if="isBtRoute"
              v-model="offlineForm.delete_after_upload"
              label="上传后删本地"
              color="primary"
              density="compact"
              hide-details
              class="mr-2"
            />
            <VBtn
              v-if="offlineForm.urls"
              size="small"
              variant="text"
              @click="offlineForm.urls = ''"
            >
              清空
            </VBtn>
            <VBtn
              size="small"
              variant="flat"
              color="primary"
              prepend-icon="mdi-download"
              :loading="offlineSubmitting"
              :disabled="!offlineForm.urls.trim()"
              @click="submitOffline"
            >
              提交离线下载
            </VBtn>
          </VCol>
        </VRow>
      </div>

      <!-- L1 卡片 2：离线任务列表 -->
      <div class="mv-table-card">
        <div class="mv-table-head">
          <div class="d-flex align-center flex-wrap ga-2">
            <div class="mv-section-title">
              离线任务列表
              <span class="text-caption text-medium-emphasis ml-1 mv-tabular">({{ taskTotal }})</span>
            </div>
            <div class="inbox-filter-strip">
              <button
                v-for="opt in [
                  { key: 'all', label: `全部 ${taskCounts.total}` },
                  { key: 'active', label: `进行中 ${taskCounts.active}` },
                  { key: 'finished', label: `已完成 ${taskCounts.finished}` },
                  { key: 'failed', label: `失败 ${taskCounts.failed}` },
                ]"
                :key="opt.key"
                type="button"
                class="inbox-filter-pill mv-tabular"
                :class="{ 'is-active': taskFilter === opt.key }"
                @click="taskFilter = opt.key as TaskFilter"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <div class="d-flex align-center ga-2">
            <VChip v-if="taskCounts.active > 0" size="x-small" variant="tonal" color="info">
              <VProgressCircular indeterminate size="10" width="1.5" color="info" class="mr-1" />
              自动刷新
            </VChip>
            <VBtn
              size="small"
              variant="text"
              prepend-icon="mdi-refresh"
              :loading="offlineLoading"
              @click="loadOfflineOverview(false)"
            >
              刷新
            </VBtn>
            <VBtn
              size="small"
              variant="tonal"
              prepend-icon="mdi-delete-sweep-outline"
              :disabled="!tasks.length"
              @click="clearDialog.open = true"
            >
              批量清理
            </VBtn>
          </div>
        </div>

        <div v-if="offlineErrors.length && !tasks.length" class="px-4 py-3 text-caption text-warning">
          {{ offlineErrors.join('；') }}
        </div>

        <div v-if="!filteredTasks.length" class="mv-empty-box">
          <VIcon icon="mdi-cloud-download-outline" size="26" />
          <div>{{ tasks.length ? '当前筛选条件下无匹配任务' : '暂无离线下载任务' }}</div>
        </div>

        <template v-else>
          <!-- 桌面端表格 -->
          <div class="mv-desktop-only">
            <VTable density="comfortable">
              <thead>
                <tr>
                  <th>任务名称</th>
                  <th style="width: 110px">大小</th>
                  <th style="width: 180px">进度与状态</th>
                  <th style="width: 110px">提交时间</th>
                  <th class="text-right" style="width: 100px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="task in filteredTasks" :key="task.info_hash">
                  <td style="max-width: 460px">
                    <div class="font-weight-medium text-truncate" :title="task.name || task.info_hash">
                      {{ task.name || task.info_hash }}
                    </div>
                    <div class="text-caption text-medium-emphasis mv-mono text-truncate">
                      {{ task.info_hash }}
                    </div>
                  </td>
                  <td class="text-no-wrap mv-tabular">{{ task.size ? formatBytes(task.size) : '-' }}</td>
                  <td>
                    <div class="d-flex align-center justify-space-between ga-2 mb-1">
                      <VChip size="x-small" variant="tonal" :color="taskStatusMeta(task).color">
                        {{ taskStatusMeta(task).label }}
                      </VChip>
                      <span class="text-caption text-medium-emphasis mv-tabular">
                        {{ taskPercent(task) }}%
                        <template v-if="formatSpeed(task.rateDownload)"> · {{ formatSpeed(task.rateDownload) }}</template>
                      </span>
                    </div>
                    <VProgressLinear
                      :model-value="taskPercent(task)"
                      :color="taskStatusMeta(task).color"
                      height="4"
                      rounded
                    />
                  </td>
                  <td class="text-no-wrap text-caption text-medium-emphasis mv-tabular">
                    {{ formatTimeShort(task.add_time) }}
                  </td>
                  <td class="text-right text-no-wrap">
                    <VBtn
                      v-if="isTaskFinished(task)"
                      icon="mdi-folder-move-outline"
                      size="x-small"
                      variant="text"
                      color="primary"
                      :loading="transferringHash === (task.info_hash || task.name || '')"
                      :title="`使用 NEO 识别整理至 ${neoTransferTargetLabel}`"
                      @click="triggerNeoTransfer(task)"
                    />
                    <VBtn
                      v-if="task.url"
                      icon="mdi-content-copy"
                      size="x-small"
                      variant="text"
                      title="复制离线链接"
                      @click="copyText(task.url)"
                    />
                    <VBtn
                      icon="mdi-delete-outline"
                      size="x-small"
                      variant="text"
                      color="error"
                      title="删除任务"
                      @click="openDeleteTask(task)"
                    />
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>

          <!-- 移动端无框分组行 -->
          <div class="mv-mobile-only pa-3">
            <div class="mv-list-group">
              <div v-for="task in filteredTasks" :key="task.info_hash" class="mv-list-row">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="font-weight-medium text-body-2 text-truncate min-w-0">{{ task.name || task.info_hash }}</span>
                  <VChip size="x-small" variant="tonal" class="flex-shrink-0" :color="taskStatusMeta(task).color">
                    {{ taskStatusMeta(task).label }}
                  </VChip>
                </div>
                <VProgressLinear
                  :model-value="taskPercent(task)"
                  :color="taskStatusMeta(task).color"
                  height="4"
                  rounded
                  class="my-2"
                />
                <div class="d-flex align-center justify-space-between ga-2">
                  <span class="text-caption text-medium-emphasis mv-tabular">
                    {{ task.size ? formatBytes(task.size) : '-' }} · {{ taskPercent(task) }}% · {{ formatTimeShort(task.add_time) }}
                  </span>
                  <div class="d-flex align-center ga-1">
                    <VBtn
                      v-if="isTaskFinished(task)"
                      icon="mdi-folder-move-outline"
                      size="x-small"
                      variant="text"
                      color="primary"
                      :loading="transferringHash === (task.info_hash || task.name || '')"
                      @click="triggerNeoTransfer(task)"
                    />
                    <VBtn
                      v-if="task.url"
                      icon="mdi-content-copy"
                      size="x-small"
                      variant="text"
                      @click="copyText(task.url)"
                    />
                    <VBtn
                      icon="mdi-delete-outline"
                      size="x-small"
                      variant="text"
                      color="error"
                      @click="openDeleteTask(task)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 分页控制 -->
          <div v-if="taskPageCount > 1" class="inbox-pager">
            <span class="text-caption text-medium-emphasis mv-tabular">
              第 {{ taskPage }} / {{ taskPageCount }} 页 · 共 {{ taskTotal }} 条
            </span>
            <div class="d-flex ga-1">
              <VBtn
                icon="mdi-chevron-left"
                size="x-small"
                variant="tonal"
                :disabled="taskPage <= 1 || offlineLoading"
                @click="changePage(taskPage - 1)"
              />
              <VBtn
                icon="mdi-chevron-right"
                size="x-small"
                variant="tonal"
                :disabled="taskPage >= taskPageCount || offlineLoading"
                @click="changePage(taskPage + 1)"
              />
            </div>
          </div>
        </template>
      </div>
    </template>

    <!-- ══════════════ 子视图 B：115 分享转存 ══════════════ -->
    <template v-else>
      <div class="mv-card mb-3">
        <div class="inbox-head">
          <div>
            <div class="mv-section-title">115 分享链接转存</div>
            <div class="mv-subtitle">解析预览后可勾选部分文件或整链转存，也支持消息通道自动转存</div>
          </div>
          <VSelect
            v-if="shareStorageOptions.length > 1"
            v-model="shareForm.storage"
            :items="shareStorageOptions"
            item-title="title"
            item-value="value"
            density="compact"
            variant="outlined"
            hide-details
            style="min-width: 150px"
          />
        </div>

        <VRow dense class="mt-3">
          <VCol cols="12" md="6">
            <VTextField
              v-model="shareForm.share_url"
              label="115 分享链接"
              placeholder="https://115cdn.com/s/..."
              variant="outlined"
              density="compact"
              hide-details
            />
          </VCol>
          <VCol cols="12" sm="4" md="2">
            <VTextField
              v-model="shareForm.receive_code"
              label="访问码"
              placeholder="4 位访问码"
              variant="outlined"
              density="compact"
              hide-details
            />
          </VCol>
          <VCol cols="12" sm="8" md="4">
            <VTextField
              v-model="shareForm.target_path"
              label="目标网盘目录（可选）"
              placeholder="/media/Inbox"
              variant="outlined"
              density="compact"
              hide-details
            >
              <template #append-inner>
                <VBtn
                  icon="mdi-cloud-outline"
                  size="x-small"
                  variant="text"
                  title="浏览选择云盘目录"
                  @click.stop="
                    emit('pick-dir', {
                      mode: 'cloud',
                      path: shareForm.target_path || '/',
                      storage: shareForm.storage || config.default_storage || '115-default',
                      title: '选择分享转存目标目录',
                      onPicked: res => {
                        shareForm.target_path = res.path
                      },
                    })
                  "
                />
              </template>
            </VTextField>
          </VCol>
        </VRow>

        <!-- 快捷目录胶囊 -->
        <div v-if="quickCloudDirs.length" class="inbox-dir-pills mt-2">
          <span class="text-caption text-medium-emphasis mr-1">快捷目录:</span>
          <button
            v-for="dir in quickCloudDirs"
            :key="dir.path"
            type="button"
            class="inbox-dir-pill"
            :class="{ 'is-active': shareForm.target_path === dir.path }"
            @click="shareForm.target_path = dir.path"
          >
            <VIcon icon="mdi-folder-outline" size="13" />
            <span>{{ dir.name }}</span>
          </button>
        </div>

        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mt-3">
          <VSwitch
            v-model="shareForm.trigger_strm_after"
            label="转存后自动增量生成 STRM"
            color="primary"
            density="compact"
            hide-details
          />
          <div class="d-flex flex-wrap ga-2">
            <VBtn
              size="small"
              variant="tonal"
              prepend-icon="mdi-magnify"
              :loading="shareForm.parsing || shareForm.browsing"
              @click="parseAndBrowseShare"
            >
              解析预览
            </VBtn>
            <VBtn
              size="small"
              variant="flat"
              color="primary"
              prepend-icon="mdi-send"
              :loading="shareForm.receiving"
              @click="receiveShare"
            >
              {{ shareForm.selectedFileIds.length ? `转存所选 (${shareForm.selectedFileIds.length})` : '立即转存到 115' }}
            </VBtn>
          </div>
        </div>

        <!-- 解析结果与文件勾选预览（L2 无框凹槽） -->
        <div v-if="shareForm.parsed" class="inbox-well mt-3">
          <div class="d-flex align-center justify-space-between flex-wrap ga-2">
            <div class="font-weight-medium text-body-2">
              {{ shareForm.parsed.title || shareForm.parsed.share_title || shareForm.parsed.share_code || '已解析' }}
            </div>
            <span class="text-caption text-medium-emphasis mv-tabular">
              文件数 {{ shareForm.parsed.count ?? shareForm.parsed.file_count ?? shareForm.browseItems.length }}
              <template v-if="shareForm.selectedFileIds.length">
                · 已勾选 {{ shareForm.selectedFileIds.length }} 项
              </template>
            </span>
          </div>

          <div v-if="shareForm.browseItems.length" class="inbox-browse-list mt-2">
            <div
              v-for="(item, idx) in shareForm.browseItems.slice(0, 50)"
              :key="browseItemId(item) || idx"
              class="inbox-browse-row"
              @click="toggleBrowseSelect(browseItemId(item))"
            >
              <VCheckboxBtn
                :model-value="shareForm.selectedFileIds.includes(browseItemId(item))"
                density="compact"
                color="primary"
                @click.stop
                @update:model-value="toggleBrowseSelect(browseItemId(item))"
              />
              <VIcon
                :icon="item.is_dir || (!item.s && !item.size) ? 'mdi-folder-outline' : 'mdi-file-outline'"
                size="16"
                class="flex-shrink-0 text-medium-emphasis"
              />
              <span class="text-body-2 text-truncate flex-grow-1">{{ browseItemName(item) }}</span>
              <span v-if="item.s || item.size" class="text-caption text-medium-emphasis mv-tabular flex-shrink-0">
                {{ formatBytes(item.s || item.size) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 最近转存记录 -->
      <div class="mv-table-card">
        <div class="mv-table-head">
          <div class="mv-section-title">最近转存记录</div>
          <VBtn
            size="small"
            variant="text"
            prepend-icon="mdi-refresh"
            :loading="shareLoading"
            @click="loadShareRecords(false)"
          >
            刷新
          </VBtn>
        </div>

        <div v-if="!shareRecords.length" class="mv-empty-box">
          <VIcon icon="mdi-link-variant" size="26" />
          <div>暂无分享转存记录</div>
        </div>

        <template v-else>
          <div class="mv-desktop-only">
            <VTable density="comfortable">
              <thead>
                <tr>
                  <th style="width: 120px">时间</th>
                  <th>标题 / 分享码</th>
                  <th>目标目录</th>
                  <th style="width: 90px">状态</th>
                  <th class="text-right" style="width: 130px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(rec, idx) in shareRecords" :key="rec.id || idx">
                  <td class="text-no-wrap text-caption text-medium-emphasis mv-tabular">
                    {{ formatTimeShort(rec.created_at) }}
                  </td>
                  <td>{{ rec.title || rec.share_title || rec.share_code || rec.share_url || '-' }}</td>
                  <td class="mv-mono text-caption">{{ rec.target_path || '-' }}</td>
                  <td>
                    <VChip size="x-small" variant="tonal" :color="rec.status === 'failed' ? 'error' : 'success'">
                      {{ rec.status === 'failed' ? '失败' : '成功' }}
                    </VChip>
                  </td>
                  <td class="text-right text-no-wrap">
                    <VBtn
                      v-if="rec.target_path"
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      class="mr-1"
                      @click="triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)"
                    >
                      出 STRM
                    </VBtn>
                    <VBtn
                      v-if="rec.id"
                      icon="mdi-delete-outline"
                      size="x-small"
                      variant="text"
                      color="error"
                      :loading="offlineBusy === `share_del_${rec.id}`"
                      @click="deleteShareRecord(rec)"
                    />
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
          <div class="mv-mobile-only pa-3">
            <div class="mv-list-group">
              <div v-for="(rec, idx) in shareRecords" :key="rec.id || idx" class="mv-list-row">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="font-weight-medium text-body-2 text-truncate min-w-0">
                    {{ rec.title || rec.share_title || rec.share_code || rec.share_url }}
                  </span>
                  <VChip size="x-small" variant="tonal" class="flex-shrink-0" :color="rec.status === 'failed' ? 'error' : 'success'">
                    {{ rec.status === 'failed' ? '失败' : '成功' }}
                  </VChip>
                </div>
                <div class="text-caption text-medium-emphasis mv-mono">{{ rec.target_path || '-' }}</div>
                <div class="d-flex align-center justify-space-between mt-1">
                  <span class="text-caption text-medium-emphasis mv-tabular">{{ formatTimeShort(rec.created_at) }}</span>
                  <div class="d-flex ga-1">
                    <VBtn
                      v-if="rec.target_path"
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      @click="triggerStrmForPath(rec.target_path, rec.storage || shareForm.storage)"
                    >
                      出 STRM
                    </VBtn>
                    <VBtn
                      v-if="rec.id"
                      icon="mdi-delete-outline"
                      size="x-small"
                      variant="text"
                      color="error"
                      @click="deleteShareRecord(rec)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </template>

    <!-- 删除单条离线任务确认弹窗 -->
    <VDialog v-model="deleteDialog.open" max-width="430">
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-delete-outline" size="18" color="error" />
            <span class="font-weight-semibold">删除离线任务</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="deleteDialog.open = false" />
        </div>
        <VCardText class="pa-4">
          <div class="text-body-2 mb-2">
            确定删除离线任务 <strong>{{ deleteDialog.task?.name || deleteDialog.task?.info_hash }}</strong> 吗？
          </div>
          <VSwitch
            v-if="!isPan123"
            v-model="deleteDialog.delSource"
            label="同时删除已下载的云盘/本地源文件"
            color="error"
            density="compact"
            hide-details
          />
          <div class="d-flex justify-end ga-2 mt-4">
            <VBtn size="small" variant="text" @click="deleteDialog.open = false">取消</VBtn>
            <VBtn
              size="small"
              color="error"
              variant="flat"
              :loading="deleteDialog.loading"
              @click="confirmDeleteTask"
            >
              确认删除
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- 批量清理离线任务弹窗 -->
    <VDialog v-model="clearDialog.open" max-width="430">
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-delete-sweep-outline" size="18" color="warning" />
            <span class="font-weight-semibold">批量清理离线任务</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="clearDialog.open = false" />
        </div>
        <VCardText class="pa-4">
          <VSelect
            v-model="clearDialog.flag"
            :items="clearFlagOptions"
            item-title="title"
            item-value="value"
            label="选择清理范围"
            variant="outlined"
            density="compact"
            hide-details
          />
          <div
            v-if="clearDialog.flag === 4 || clearDialog.flag === 5"
            class="text-caption text-error mt-2"
          >
            注意：该选项会同步删除对应已下载的源文件，请谨慎确认。
          </div>
          <div class="d-flex justify-end ga-2 mt-4">
            <VBtn size="small" variant="text" @click="clearDialog.open = false">取消</VBtn>
            <VBtn
              size="small"
              :color="clearDialog.flag >= 4 ? 'error' : 'primary'"
              variant="flat"
              :loading="clearDialog.loading"
              @click="confirmClearTasks"
            >
              执行清理
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.inbox-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.inbox-seg {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 9px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.04));
}

.inbox-seg__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.66);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.inbox-seg__btn:hover:not(.is-active) {
  color: rgb(var(--v-theme-on-surface));
}

.inbox-seg__btn.is-active {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  font-weight: 600;
}

.inbox-seg__badge {
  padding: 0 5px;
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  background: rgba(var(--v-theme-primary), 0.14);
  color: rgb(var(--v-theme-primary));
}

.inbox-quota-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
}

.inbox-quota-label {
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.inbox-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.inbox-textarea :deep(textarea) {
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.5;
}

.inbox-detect-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.035));
}

.inbox-dir-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.inbox-dir-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: var(--mp-tile-bg, rgba(var(--v-theme-on-surface), 0.04));
  color: rgba(var(--v-theme-on-surface), 0.72);
  font-size: 11.5px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.inbox-dir-pill:hover {
  background: rgba(var(--v-theme-on-surface), 0.08);
  color: rgb(var(--v-theme-on-surface));
}

.inbox-dir-pill.is-active {
  background: rgba(var(--v-theme-primary), 0.1);
  border-color: rgba(var(--v-theme-primary), 0.35);
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}

.inbox-filter-strip {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
}

.inbox-filter-pill {
  height: 24px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: var(--mp-tile-bg, rgba(var(--v-theme-on-surface), 0.04));
  color: rgba(var(--v-theme-on-surface), 0.68);
  font-size: 11.5px;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.inbox-filter-pill:hover {
  color: rgb(var(--v-theme-on-surface));
}

.inbox-filter-pill.is-active {
  background: rgba(var(--v-theme-primary), 0.12);
  border-color: rgba(var(--v-theme-primary), 0.32);
  color: rgb(var(--v-theme-primary));
  font-weight: 600;
}

.inbox-well {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.035));
}

.inbox-browse-list {
  max-height: 220px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.inbox-browse-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.inbox-browse-row:hover {
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.inbox-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-top: 1px solid var(--mp-hairline, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-tabular {
  font-variant-numeric: tabular-nums;
}

.mv-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  word-break: break-all;
}

.min-w-0 {
  min-width: 0;
}

.mv-card {
  padding: 14px 16px;
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-table-card {
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
  overflow: hidden;
}

.mv-table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 13px 16px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-section-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.mv-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.mv-empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 28px 16px;
  border-radius: 12px;
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  color: rgba(var(--v-theme-on-surface), 0.58);
  margin: 14px;
}

.mv-table-card > .mv-empty-box {
  border: none;
  margin: 0;
  padding: 32px 16px;
}

.mv-list-group {
  border-radius: 10px;
  background: var(--mp-surface-recessed, rgba(var(--v-theme-on-surface), 0.032));
  overflow: hidden;
}

.mv-list-row {
  padding: 10px 12px;
}

.mv-list-row + .mv-list-row {
  border-top: 1px solid var(--mp-hairline, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-dialog {
  border-radius: 14px !important;
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-mobile-only {
  display: none;
}

@media (max-width: 768px) {
  .mv-desktop-only {
    display: none;
  }

  .mv-mobile-only {
    display: block;
  }
}
</style>
